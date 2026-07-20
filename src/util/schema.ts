import { z } from "zod";

/** A positive integer resource id. */
export const idSchema = z.number().int().positive();

/** Optional 1-based page number for paginated endpoints. */
export const pageSchema = z
  .number()
  .int()
  .positive()
  .optional()
  .describe("1-based page number for paginated results");
