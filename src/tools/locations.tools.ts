import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OlxClient } from "../olx/client.js";
import { idSchema } from "../util/schema.js";
import { jsonResult, safeHandler } from "../util/format.js";

const readOnly = { readOnlyHint: true, openWorldHint: true } as const;

export function registerLocationTools(server: McpServer, client: OlxClient) {
  server.registerTool(
    "list_countries",
    {
      title: "List countries",
      description: "Return all countries with id, name and code (GET /countries).",
      inputSchema: {},
      annotations: readOnly,
    },
    safeHandler(async () => jsonResult(await client.get("/countries")))
  );

  server.registerTool(
    "list_cities",
    {
      title: "List cities",
      description: "Return all cities with their cantons (GET /cities).",
      inputSchema: {},
      annotations: readOnly,
    },
    safeHandler(async () => jsonResult(await client.get("/cities")))
  );

  server.registerTool(
    "get_city",
    {
      title: "Get city detail",
      description:
        "Return a single city with coordinates, zip_code, country_id and canton_id " +
        "(GET /cities/:id). Use the id as city_id when creating a listing.",
      inputSchema: { id: idSchema.describe("City id") },
      annotations: readOnly,
    },
    safeHandler(async ({ id }) => jsonResult(await client.get(`/cities/${id}`)))
  );

  server.registerTool(
    "list_country_states",
    {
      title: "List country states / cantons",
      description: "Return country states with their cantons (GET /country-states).",
      inputSchema: {},
      annotations: readOnly,
    },
    safeHandler(async () => jsonResult(await client.get("/country-states")))
  );

  server.registerTool(
    "get_canton_cities",
    {
      title: "Get cities in a canton",
      description: "Return the cities within a canton (GET /cantons/:id/cities).",
      inputSchema: { id: idSchema.describe("Canton id") },
      annotations: readOnly,
    },
    safeHandler(async ({ id }) =>
      jsonResult(await client.get(`/cantons/${id}/cities`))
    )
  );
}
