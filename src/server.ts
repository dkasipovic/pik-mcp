import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { OlxClient } from "./olx/client.js";
import { registerAuthTools } from "./tools/auth.tools.js";
import { registerListingReadTools } from "./tools/listings.read.js";
import { registerListingSearchTools } from "./tools/listings.search.js";
import { registerCategoryTools } from "./tools/categories.tools.js";
import { registerLocationTools } from "./tools/locations.tools.js";
import { registerListingWriteTools } from "./tools/listings.write.js";
import { registerListingImageTools } from "./tools/listings.images.js";
import { registerSponsoredTools } from "./tools/sponsored.tools.js";

/**
 * Build the MCP server and register every OLX tool group.
 * The OlxClient is created lazily-authenticated: no network call happens until
 * the first tool runs.
 */
export function createServer(client: OlxClient = new OlxClient()): McpServer {
  const server = new McpServer({
    name: "pik-mcp",
    version: "0.1.0",
  });

  registerAuthTools(server, client);
  registerListingReadTools(server, client);
  registerListingSearchTools(server, client);
  registerCategoryTools(server, client);
  registerLocationTools(server, client);
  registerListingWriteTools(server, client);
  registerListingImageTools(server, client);
  registerSponsoredTools(server, client);

  return server;
}
