import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OlxClient } from "../olx/client.js";
import { idSchema } from "../util/schema.js";
import { jsonResult, safeHandler } from "../util/format.js";

const sponsorParams = {
  type: z.number().int().min(0).max(2).describe("Sponsorship type: 0, 1 or 2"),
  days: z
    .number()
    .int()
    .refine((d) => [1, 2, 3, 5, 7, 14, 21, 30].includes(d), "days must be one of 1,2,3,5,7,14,21,30")
    .describe("Duration in days"),
  refresh_every: z
    .number()
    .int()
    .refine((r) => [0, 3, 6, 8, 24].includes(r), "refresh_every must be one of 0,3,6,8,24")
    .describe("Auto-refresh interval in hours (0 = none)"),
  locations: z
    .array(z.string())
    .optional()
    .describe('Promotion locations, e.g. ["homepage"]'),
};

export function registerSponsoredTools(server: McpServer, client: OlxClient) {
  server.registerTool(
    "get_sponsor_price",
    {
      title: "Get sponsorship price quote",
      description:
        "Get a price quote for sponsoring a listing (GET /listings/:id/sponsore/price). " +
        "Read-only — ALWAYS call this and show the quote to the user before sponsor_listing.",
      inputSchema: { id: idSchema.describe("Listing id"), ...sponsorParams },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    safeHandler(async ({ id, type, days, refresh_every, locations }) =>
      jsonResult(
        await client.get(`/listings/${id}/sponsore/price`, {
          query: { type, days, refresh_every },
          // locations passed as body-style query is not supported; include in query if scalar
        })
      )
    )
  );

  server.registerTool(
    "sponsor_listing",
    {
      title: "Sponsor listing (PAID)",
      description:
        "Purchase sponsorship/promotion for a listing (POST /listings/:id/sponsore). " +
        "THIS SPENDS OLX CREDITS. Call get_sponsor_price first, present the total to the " +
        "user, and only proceed after explicit confirmation.",
      inputSchema: { id: idSchema.describe("Listing id"), ...sponsorParams },
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
    },
    safeHandler(async ({ id, type, days, refresh_every, locations }) =>
      jsonResult(
        await client.post(`/listings/${id}/sponsore`, {
          body: { type, days, refresh_every, locations: locations ?? [] },
        })
      )
    )
  );

  server.registerTool(
    "set_listing_discount",
    {
      title: "Set listing discount (PAID/impactful)",
      description:
        "Set a temporary discounted price on a listing (POST /listings/:id/discount). This " +
        "changes the live price shown to buyers for the given period. Confirm with the user first.",
      inputSchema: {
        id: idSchema.describe("Listing id"),
        price: z.number().nonnegative().describe("New discounted price"),
        days: z
          .number()
          .int()
          .refine((d) => [3, 7, 30].includes(d), "days must be 3, 7 or 30")
          .describe("Discount duration in days"),
      },
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
    },
    safeHandler(async ({ id, price, days }) =>
      jsonResult(await client.post(`/listings/${id}/discount`, { body: { price, days } }))
    )
  );

  server.registerTool(
    "finish_listing_discount",
    {
      title: "Finish listing discount",
      description:
        "End an active discount early and restore the original price " +
        "(POST /listings/:id/discount/finish).",
      inputSchema: { id: idSchema.describe("Listing id") },
      annotations: { readOnlyHint: false, openWorldHint: true },
    },
    safeHandler(async ({ id }) =>
      jsonResult(await client.post(`/listings/${id}/discount/finish`))
    )
  );
}
