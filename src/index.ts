#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.js";

async function main() {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Never write to stdout — it's the MCP transport. Log to stderr only.
  console.error("pik-mcp server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error starting pik-mcp:", err);
  process.exit(1);
});
