import { OlxApiError } from "../olx/client.js";

/** MCP tool result shape (subset we use). The index signature matches the
 * SDK's CallToolResult, which carries an open `[x: string]: unknown`. */
export interface ToolResult {
  content: { type: "text"; text: string }[];
  isError?: boolean;
  [key: string]: unknown;
}

/** Render any value as a pretty JSON text result. */
export function jsonResult(value: unknown): ToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(value, null, 2) }],
  };
}

/** Render a plain text result. */
export function textResult(text: string): ToolResult {
  return { content: [{ type: "text", text }] };
}

/**
 * Wrap a tool handler so thrown errors become structured MCP error results
 * (surfacing the OLX status + message) instead of crashing the server.
 */
export function safeHandler<A>(
  fn: (args: A) => Promise<ToolResult>
): (args: A) => Promise<ToolResult> {
  return async (args: A) => {
    try {
      return await fn(args);
    } catch (err) {
      let text: string;
      if (err instanceof OlxApiError) {
        text = `OLX API error (${err.status}): ${err.message}`;
      } else if (err instanceof Error) {
        text = `Error: ${err.message}`;
      } else {
        text = `Error: ${String(err)}`;
      }
      return { content: [{ type: "text", text }], isError: true };
    }
  };
}
