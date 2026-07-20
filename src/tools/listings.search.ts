import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OlxClient } from "../olx/client.js";
import type { Listing, SearchResponse } from "../olx/types.js";
import { idSchema } from "../util/schema.js";
import { jsonResult, safeHandler } from "../util/format.js";

/** Reduce a full search listing to a compact, token-efficient summary. */
function compactListing(item: Listing) {
  return {
    id: item.id,
    title: item.title,
    price: item.price,
    display_price: (item as Record<string, unknown>).display_price,
    has_discount: (item as Record<string, unknown>).has_discount,
    discounted_price: (item as Record<string, unknown>).discounted_price,
    category_id: item.category_id,
    brand_id: (item as Record<string, unknown>).brand_id,
    city_id: (item as Record<string, unknown>).city_id,
    state: (item as Record<string, unknown>).state,
    listing_type: (item as Record<string, unknown>).listing_type,
    date: (item as Record<string, unknown>).date,
    image: (item as Record<string, unknown>).image,
    images_count: Array.isArray(item.images) ? item.images.length : 0,
    url: `https://olx.ba/artikal/${item.id}`,
  };
}

export function registerListingSearchTools(server: McpServer, client: OlxClient) {
  server.registerTool(
    "search_listings",
    {
      title: "Search listings",
      description:
        "Full-text search across OLX listings (GET /search). Public — works without " +
        "credentials. Combine a text query with filters (category, brand, city, price " +
        "range, condition, recency). Returns a compact summary per listing plus pagination " +
        "meta and category aggregations. Set `raw: true` for the full untrimmed payload. " +
        "Use `extra_params` for advanced/rare query keys such as attribute filters " +
        "(`attr`, `attr_encoded`) or custom sorting.",
      inputSchema: {
        q: z.string().optional().describe("Free-text query, e.g. 'iphone 17'"),
        category_id: idSchema.optional().describe("Top-level or sub category id"),
        brand_id: idSchema.optional(),
        city_id: idSchema.optional(),
        price_from: z.number().nonnegative().optional(),
        price_to: z.number().nonnegative().optional(),
        state: z
          .number()
          .int()
          .optional()
          .describe("Condition filter id (e.g. 2 = used), per OLX search"),
        created_gte: z
          .string()
          .optional()
          .describe("Recency filter, e.g. '-24 hours', '-7 days'"),
        per_page: z
          .number()
          .int()
          .positive()
          .max(100)
          .optional()
          .describe("Results per page (default 40)"),
        page: z.number().int().positive().optional(),
        sort_by: z.string().optional().describe("Sort field, e.g. 'price', 'date'"),
        sort_order: z.enum(["asc", "desc"]).optional(),
        raw: z
          .boolean()
          .optional()
          .describe("Return the full untrimmed API payload instead of the compact summary"),
        extra_params: z
          .record(z.union([z.string(), z.number()]))
          .optional()
          .describe(
            "Additional query params passed through verbatim, e.g. { attr: '...', attr_encoded: 1 }"
          ),
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    safeHandler(async (args) => {
      const { raw, extra_params, ...filters } = args;

      const query: Record<string, string | number | boolean | undefined> = {
        ...filters,
      };
      if (extra_params) {
        for (const [key, value] of Object.entries(extra_params)) {
          query[key] = value;
        }
      }

      const result = await client.search<SearchResponse>(query);

      if (raw) return jsonResult(result);

      const results = Array.isArray(result?.data)
        ? result.data.map(compactListing)
        : [];
      return jsonResult({
        results,
        meta: result?.meta,
        aggregations: result?.aggregations,
      });
    })
  );
}
