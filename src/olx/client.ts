import { loadConfig, type OlxConfig } from "../config.js";
import type { LoginResponse, OlxUser } from "./types.js";

/** Error carrying the HTTP status and the OLX-provided message (often Bosnian). */
export class OlxApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown
  ) {
    super(message);
    this.name = "OlxApiError";
  }
}

export interface RequestOptions {
  /** Query string params; undefined/null values are skipped. */
  query?: Record<string, string | number | boolean | undefined | null>;
  /** JSON body (for POST/PUT). Ignored for GET/DELETE unless provided. */
  body?: unknown;
}

type Method = "GET" | "POST" | "PUT" | "DELETE";

/**
 * Thin HTTP client for the OLX.ba API.
 *
 * Handles bearer-token authentication: it lazily logs in with the configured
 * credentials, caches the token in memory, and on a 401 clears the token,
 * re-logs-in once, and retries the request.
 */
export class OlxClient {
  private token: string | null = null;
  private loginInFlight: Promise<string> | null = null;
  private cachedConfig: OlxConfig | null;

  constructor(config?: OlxConfig) {
    // Config (and thus credential validation) is loaded lazily on first use,
    // so the server can boot and answer tools/list without credentials present.
    this.cachedConfig = config ?? null;
  }

  private get config(): OlxConfig {
    if (!this.cachedConfig) this.cachedConfig = loadConfig();
    return this.cachedConfig;
  }

  /**
   * Base URL, resolved WITHOUT requiring credentials. This lets the public
   * `search()` path build a URL even when no OLX_USERNAME/OLX_PASSWORD is set.
   */
  private get baseUrl(): string {
    if (this.cachedConfig) return this.cachedConfig.baseUrl;
    return (process.env.OLX_BASE_URL ?? "https://api.olx.ba").replace(/\/+$/, "");
  }

  /** Force a fresh login and return the authenticated user. */
  async login(): Promise<LoginResponse> {
    const res = await fetch(`${this.config.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        username: this.config.username,
        password: this.config.password,
        device_name: this.config.deviceName,
      }),
    });

    const data = await this.parseBody(res);
    if (!res.ok) {
      throw new OlxApiError(res.status, this.messageFrom(data, "Login failed"), data);
    }
    const login = data as LoginResponse;
    if (!login?.token) {
      throw new OlxApiError(res.status, "Login response did not include a token", data);
    }
    this.token = login.token;
    return login;
  }

  /** Return the currently authenticated user (GET /me). */
  async me(): Promise<OlxUser> {
    return this.request<OlxUser>("GET", "/me");
  }

  get<T = unknown>(path: string, opts: RequestOptions = {}) {
    return this.request<T>("GET", path, opts);
  }
  post<T = unknown>(path: string, opts: RequestOptions = {}) {
    return this.request<T>("POST", path, opts);
  }
  put<T = unknown>(path: string, opts: RequestOptions = {}) {
    return this.request<T>("PUT", path, opts);
  }
  delete<T = unknown>(path: string, opts: RequestOptions = {}) {
    return this.request<T>("DELETE", path, opts);
  }

  /**
   * Public listing search (GET /search). This endpoint is public and does NOT
   * require authentication, so it deliberately bypasses the token flow: no login
   * is triggered. If a token happens to be cached already it is sent, but its
   * absence is fine.
   */
  async search<T = unknown>(
    query: RequestOptions["query"] = {}
  ): Promise<T> {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;

    const res = await fetch(this.buildUrl("/search", query), {
      method: "GET",
      headers,
    });
    const data = await this.parseBody(res);
    if (!res.ok) {
      throw new OlxApiError(
        res.status,
        this.messageFrom(data, `Search failed (${res.status})`),
        data
      );
    }
    return data as T;
  }

  private async ensureToken(): Promise<string> {
    if (this.token) return this.token;
    // Collapse concurrent logins into a single in-flight request.
    if (!this.loginInFlight) {
      this.loginInFlight = this.login()
        .then((r) => r.token)
        .finally(() => {
          this.loginInFlight = null;
        });
    }
    return this.loginInFlight;
  }

  private async request<T>(
    method: Method,
    path: string,
    opts: RequestOptions = {},
    isRetry = false
  ): Promise<T> {
    const token = await this.ensureToken();
    const url = this.buildUrl(path, opts.query);

    const headers: Record<string, string> = {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    };
    let body: string | undefined;
    if (opts.body !== undefined && method !== "GET") {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(opts.body);
    }

    const res = await fetch(url, { method, headers, body });

    // Token expired/invalid: clear and retry once with a fresh login.
    if (res.status === 401 && !isRetry) {
      this.token = null;
      return this.request<T>(method, path, opts, true);
    }

    const data = await this.parseBody(res);
    if (!res.ok) {
      throw new OlxApiError(
        res.status,
        this.messageFrom(data, `${method} ${path} failed (${res.status})`),
        data
      );
    }
    return data as T;
  }

  private buildUrl(
    path: string,
    query?: RequestOptions["query"]
  ): string {
    const url = new URL(`${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      }
    }
    return url.toString();
  }

  private async parseBody(res: Response): Promise<unknown> {
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  private messageFrom(data: unknown, fallback: string): string {
    if (data && typeof data === "object") {
      const obj = data as Record<string, unknown>;
      if (typeof obj.message === "string") return obj.message;
      if (typeof obj.error === "string") return obj.error;
    }
    if (typeof data === "string" && data.trim()) return data;
    return fallback;
  }
}
