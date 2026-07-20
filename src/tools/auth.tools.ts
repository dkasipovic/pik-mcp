import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OlxClient } from "../olx/client.js";
import { jsonResult, safeHandler } from "../util/format.js";

export function registerAuthTools(server: McpServer, client: OlxClient) {
  server.registerTool(
    "whoami",
    {
      title: "Who am I",
      description:
        "Return the currently authenticated OLX user (GET /me). Also confirms that " +
        "login and token caching are working.",
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    safeHandler(async () => {
      const user = await client.me();
      return jsonResult(user);
    })
  );

  server.registerTool(
    "login_status",
    {
      title: "Login status",
      description:
        "Force a fresh login with the configured credentials and report success. " +
        "Useful for diagnosing authentication problems.",
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    safeHandler(async () => {
      const login = await client.login();
      return jsonResult({
        ok: true,
        user: login.user,
        token_preview: `${login.token.slice(0, 8)}…`,
      });
    })
  );
}
