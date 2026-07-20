import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { OlxClient } from "../olx/client.js";
import { idSchema } from "../util/schema.js";
import { jsonResult, safeHandler } from "../util/format.js";

const readOnly = { readOnlyHint: true, openWorldHint: true } as const;

export function registerCategoryTools(server: McpServer, client: OlxClient) {
  server.registerTool(
    "list_categories",
    {
      title: "List top-level categories",
      description: "Return all top-level categories (GET /categories).",
      inputSchema: {},
      annotations: readOnly,
    },
    safeHandler(async () => jsonResult(await client.get("/categories")))
  );

  server.registerTool(
    "get_category_children",
    {
      title: "Get child categories",
      description:
        "Return the child categories of a category (GET /categories/:id). Use this to " +
        "walk the category tree down to a leaf before creating a listing.",
      inputSchema: { id: idSchema.describe("Parent category id") },
      annotations: readOnly,
    },
    safeHandler(async ({ id }) =>
      jsonResult(await client.get(`/categories/${id}`))
    )
  );

  server.registerTool(
    "get_category",
    {
      title: "Get category detail",
      description:
        "Return a single category with detailed properties such as base_listing_price " +
        "and top_category status (GET /category/:id).",
      inputSchema: { id: idSchema.describe("Category id") },
      annotations: readOnly,
    },
    safeHandler(async ({ id }) => jsonResult(await client.get(`/category/${id}`)))
  );

  server.registerTool(
    "get_category_attributes",
    {
      title: "Get category attributes",
      description:
        "Return the attributes for a category (GET /categories/:id/attributes), including " +
        "input_type, options and whether each is required. These define the `attributes` " +
        "you can set when creating a listing in this category.",
      inputSchema: { id: idSchema.describe("Category id") },
      annotations: readOnly,
    },
    safeHandler(async ({ id }) =>
      jsonResult(await client.get(`/categories/${id}/attributes`))
    )
  );

  server.registerTool(
    "get_category_brands",
    {
      title: "Get category brands",
      description: "Return the brands available for a category (GET /categories/:id/brands).",
      inputSchema: { id: idSchema.describe("Category id") },
      annotations: readOnly,
    },
    safeHandler(async ({ id }) =>
      jsonResult(await client.get(`/categories/${id}/brands`))
    )
  );

  server.registerTool(
    "get_category_models",
    {
      title: "Get brand models",
      description:
        "Return the models for a brand within a category " +
        "(GET /categories/:id/brands/:brand_id/models).",
      inputSchema: {
        id: idSchema.describe("Category id"),
        brand_id: idSchema.describe("Brand id"),
      },
      annotations: readOnly,
    },
    safeHandler(async ({ id, brand_id }) =>
      jsonResult(await client.get(`/categories/${id}/brands/${brand_id}/models`))
    )
  );

  server.registerTool(
    "suggest_category",
    {
      title: "Suggest category from title",
      description:
        "Suggest categories for a listing title/keyword (GET /categories/suggest?keyword=). " +
        "Handy for auto-selecting a category when creating a listing.",
      inputSchema: { keyword: z.string().min(1).describe("Listing title or keyword") },
      annotations: readOnly,
    },
    safeHandler(async ({ keyword }) =>
      jsonResult(await client.get("/categories/suggest", { query: { keyword } }))
    )
  );

  server.registerTool(
    "find_category",
    {
      title: "Find category by name",
      description:
        "Find categories matching a name, with their hierarchical path " +
        "(GET /categories/find?name=).",
      inputSchema: { name: z.string().min(1).describe("Category name to search for") },
      annotations: readOnly,
    },
    safeHandler(async ({ name }) =>
      jsonResult(await client.get("/categories/find", { query: { name } }))
    )
  );
}
