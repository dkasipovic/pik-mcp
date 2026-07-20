import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OlxClient } from "../olx/client.js";
import { idSchema } from "../util/schema.js";
import { jsonResult, safeHandler } from "../util/format.js";

const write = { readOnlyHint: false, openWorldHint: true } as const;

export function registerListingImageTools(server: McpServer, client: OlxClient) {
  server.registerTool(
    "upload_listing_image",
    {
      title: "Upload listing image(s)",
      description:
        "Attach image(s) to a listing (POST /listings/:id/image-upload). Provide either " +
        "`image_url` (the API fetches it) and/or an `images` array of image URLs. Returns the " +
        "created image objects with their ids and sizes.",
      inputSchema: {
        id: idSchema.describe("Listing id"),
        image_url: z.string().url().optional().describe("A single image URL to import"),
        images: z
          .array(z.string().url())
          .optional()
          .describe("Array of image URLs to import"),
      },
      annotations: write,
    },
    safeHandler(async ({ id, image_url, images }) => {
      if (!image_url && (!images || images.length === 0)) {
        throw new Error("Provide image_url and/or a non-empty images array.");
      }
      const body: Record<string, unknown> = {};
      if (image_url) body.image_url = image_url;
      if (images && images.length) body.images = images;
      return jsonResult(await client.post(`/listings/${id}/image-upload`, { body }));
    })
  );

  server.registerTool(
    "delete_listing_image",
    {
      title: "Delete listing image",
      description: "Remove one image from a listing (POST /listings/:id/image-delete).",
      inputSchema: {
        id: idSchema.describe("Listing id"),
        imageId: idSchema.describe("Image id to delete"),
      },
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
    },
    safeHandler(async ({ id, imageId }) =>
      jsonResult(await client.post(`/listings/${id}/image-delete`, { body: { imageId } }))
    )
  );

  server.registerTool(
    "set_main_listing_image",
    {
      title: "Set main listing image",
      description:
        "Set a listing's primary/cover image (POST /listings/:id/image-main).",
      inputSchema: {
        id: idSchema.describe("Listing id"),
        imageId: idSchema.describe("Image id to make primary"),
      },
      annotations: write,
    },
    safeHandler(async ({ id, imageId }) =>
      jsonResult(await client.post(`/listings/${id}/image-main`, { body: { imageId } }))
    )
  );
}
