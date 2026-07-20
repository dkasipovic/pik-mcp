import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OlxClient } from "../olx/client.js";
import { idSchema } from "../util/schema.js";
import { jsonResult, safeHandler } from "../util/format.js";

const attributeInput = z
  .object({
    attribute_id: idSchema.describe("Attribute id from get_category_attributes"),
    value: z
      .union([z.string(), z.number(), z.array(z.union([z.string(), z.number()]))])
      .describe("Selected value(s) for the attribute"),
  })
  .describe("A single listing attribute value");

const write = { readOnlyHint: false, openWorldHint: true } as const;
const destructive = {
  readOnlyHint: false,
  destructiveHint: true,
  openWorldHint: true,
} as const;

export function registerListingWriteTools(server: McpServer, client: OlxClient) {
  server.registerTool(
    "create_listing",
    {
      title: "Create listing (draft)",
      description:
        "Create a new listing in DRAFT status (POST /listings). Only `title` is required. " +
        "The listing is NOT visible until you call publish_listing. Resolve category_id via " +
        "the category tools and city_id via the location tools first.",
      inputSchema: {
        title: z.string().min(1).describe("Listing title (required)"),
        short_description: z.string().optional(),
        description: z.string().optional(),
        category_id: idSchema.optional(),
        country_id: idSchema.optional(),
        city_id: idSchema.optional(),
        price: z.number().nonnegative().optional(),
        available: z.number().int().optional().describe("Available quantity"),
        listing_type: z.enum(["sell", "buy", "rent"]).optional(),
        state: z.enum(["new", "used"]).optional().describe("Item condition"),
        brand_id: idSchema.optional(),
        model_id: idSchema.optional(),
        sku_number: z.string().optional(),
        attributes: z.array(attributeInput).optional(),
      },
      annotations: write,
    },
    safeHandler(async (args) => jsonResult(await client.post("/listings", { body: args })))
  );

  server.registerTool(
    "update_listing",
    {
      title: "Update listing",
      description:
        "Update fields on an existing listing (PUT /listings/:id). Provide only the fields " +
        "you want to change alongside the listing id.",
      inputSchema: {
        id: idSchema.describe("Listing id"),
        title: z.string().min(1).optional(),
        short_description: z.string().optional(),
        description: z.string().optional(),
        category_id: idSchema.optional(),
        country_id: idSchema.optional(),
        city_id: idSchema.optional(),
        price: z.number().nonnegative().optional(),
        available: z.number().int().optional(),
        listing_type: z.enum(["sell", "buy", "rent"]).optional(),
        state: z.enum(["new", "used"]).optional(),
        brand_id: idSchema.optional(),
        model_id: idSchema.optional(),
        sku_number: z.string().optional(),
        attributes: z.array(attributeInput).optional(),
      },
      annotations: write,
    },
    safeHandler(async ({ id, ...body }) =>
      jsonResult(await client.put(`/listings/${id}`, { body }))
    )
  );

  server.registerTool(
    "publish_listing",
    {
      title: "Publish listing",
      description:
        "Activate a DRAFT listing so it becomes visible in search (POST /listings/:id/publish).",
      inputSchema: { id: idSchema.describe("Listing id") },
      annotations: write,
    },
    safeHandler(async ({ id }) =>
      jsonResult(await client.post(`/listings/${id}/publish`))
    )
  );

  server.registerTool(
    "refresh_listing",
    {
      title: "Refresh listing",
      description:
        "Bump a listing's rank by refreshing its timestamp (PUT /listings/:id/refresh). " +
        "Subject to quota — check get_refresh_limits. May consume a paid refresh once the " +
        "free quota is exhausted.",
      inputSchema: { id: idSchema.describe("Listing id") },
      annotations: write,
    },
    safeHandler(async ({ id }) =>
      jsonResult(await client.put(`/listings/${id}/refresh`))
    )
  );

  server.registerTool(
    "get_refresh_limits",
    {
      title: "Get refresh limits",
      description:
        "Return refresh quota: free_limit, free_count, paid_count, listing_count " +
        "(GET /listing/refresh/limits).",
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    safeHandler(async () => jsonResult(await client.get("/listing/refresh/limits")))
  );

  server.registerTool(
    "get_listing_limits",
    {
      title: "Get listing limits",
      description:
        "Return per-category listing limits (cars, real-estate, other) with current counts " +
        "(GET /listing-limits).",
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    safeHandler(async () => jsonResult(await client.get("/listing-limits")))
  );

  server.registerTool(
    "finish_listing",
    {
      title: "Finish listing (mark sold)",
      description:
        "Mark a listing as completed/sold (POST /listings/:id/finish). This ends the active " +
        "listing; it moves to the user's finished listings.",
      inputSchema: { id: idSchema.describe("Listing id") },
      annotations: destructive,
    },
    safeHandler(async ({ id }) =>
      jsonResult(await client.post(`/listings/${id}/finish`))
    )
  );

  server.registerTool(
    "hide_listing",
    {
      title: "Hide listing",
      description:
        "Hide a listing from search; it stays visible on the user profile " +
        "(POST /listings/:id/hide).",
      inputSchema: { id: idSchema.describe("Listing id") },
      annotations: write,
    },
    safeHandler(async ({ id }) => jsonResult(await client.post(`/listings/${id}/hide`)))
  );

  server.registerTool(
    "unhide_listing",
    {
      title: "Unhide listing",
      description: "Restore a hidden listing's visibility (POST /listings/:id/unhide).",
      inputSchema: { id: idSchema.describe("Listing id") },
      annotations: write,
    },
    safeHandler(async ({ id }) =>
      jsonResult(await client.post(`/listings/${id}/unhide`))
    )
  );

  server.registerTool(
    "delete_listing",
    {
      title: "Delete listing (permanent)",
      description:
        "PERMANENTLY delete a listing (DELETE /listings/:id). This is irreversible — confirm " +
        "with the user before calling.",
      inputSchema: { id: idSchema.describe("Listing id") },
      annotations: destructive,
    },
    safeHandler(async ({ id }) => jsonResult(await client.delete(`/listings/${id}`)))
  );
}
