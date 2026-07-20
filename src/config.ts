/**
 * Runtime configuration, sourced from environment variables.
 * See .env.example for the full list.
 */
export interface OlxConfig {
  baseUrl: string;
  username: string;
  password: string;
  deviceName: string;
}

export function loadConfig(): OlxConfig {
  const username = process.env.OLX_USERNAME;
  const password = process.env.OLX_PASSWORD;

  if (!username || !password) {
    throw new Error(
      "Missing OLX credentials. Set OLX_USERNAME and OLX_PASSWORD (see .env.example)."
    );
  }

  return {
    baseUrl: (process.env.OLX_BASE_URL ?? "https://api.olx.ba").replace(/\/+$/, ""),
    username,
    password,
    deviceName: process.env.OLX_DEVICE_NAME ?? "pik-mcp",
  };
}
