import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OlxClient } from "../olx/client.js";
import { idSchema, pageSchema } from "../util/schema.js";
import { jsonResult, safeHandler } from "../util/format.js";

const listingStateSchema = z
  .enum(["active", "finished", "inactive", "expired", "hidden"])
  .describe("Which set of the user's listings to return");

export function registerListingReadTools(server: McpServer, client: OlxClient) {
  server.registerTool(
    "get_listing",
    {
      title: "Get listing",
      description:
        "Retrieve a single listing by its id (GET /listings/:id). Returns the full " +
        "listing object: title, price, location, status, images and owner details.",
      inputSchema: { id: idSchema.describe("Listing id") },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    safeHandler(async ({ id }) => {
      const listing = await client.get(`/listings/${id}`);
      return jsonResult(listing);
    })
  );

  server.registerTool(
    "get_user_listings",
    {
      title: "Get a user's listings",
      description:
        "List a user's listings, filtered by state (GET /users/:user/listings and its " +
        "finished/inactive/expired/hidden variants). Paginated. Use `state: active` for " +
        "the public/visible listings. The `user` is a username for active listings and a " +
        "user id for the other states, matching the OLX API.",
      inputSchema: {
        user: z
          .string()
          .describe("Username (for active) or user id (for other states)"),
        state: listingStateSchema.default("active"),
        page: pageSchema,
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    safeHandler(async ({ user, state, page }) => {
      const path =
        state === "active"
          ? `/users/${encodeURIComponent(user)}/listings`
          : `/users/${encodeURIComponent(user)}/listings/${state}`;
      const result = await client.get(path, { query: { page } });
      return jsonResult(result);
    })
  );
}
