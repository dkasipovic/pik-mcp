/**
 * Lightweight TypeScript shapes for OLX.ba API responses.
 *
 * The API is only partially documented, so these interfaces are intentionally
 * permissive (index signatures / optional fields). They exist for readability
 * and light editor support — responses are passed through to the client as-is.
 */

export interface OlxUser {
  id: number;
  type?: string;
  email?: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  [key: string]: unknown;
}

export interface LoginResponse {
  token: string;
  user: OlxUser;
  [key: string]: unknown;
}

export interface ListingImage {
  id: number;
  [key: string]: unknown;
}

export interface Listing {
  id: number;
  title?: string;
  price?: number;
  status?: string;
  category_id?: number;
  images?: ListingImage[];
  [key: string]: unknown;
}

/** Laravel-style paginated envelope used by the user-listing endpoints. */
export interface Paginated<T> {
  data?: T[];
  total?: number;
  last_page?: number;
  current_page?: number;
  per_page?: number;
  [key: string]: unknown;
}

export interface Category {
  id: number;
  name?: string;
  slug?: string;
  parent_id?: number | null;
  [key: string]: unknown;
}

export interface CategoryAttribute {
  id: number;
  name?: string;
  input_type?: string;
  options?: unknown[];
  required?: boolean;
  [key: string]: unknown;
}

/** One attribute value chosen for a listing on create/update. */
export interface ListingAttributeInput {
  attribute_id: number;
  value: string | number | (string | number)[];
}

/** Response shape of GET /search. */
export interface SearchResponse {
  data: Listing[];
  meta?: {
    total?: number;
    last_page?: number;
    current_page?: number;
    per_page?: number;
    selected_category?: number;
    [key: string]: unknown;
  };
  filters?: unknown[];
  aggregations?: unknown;
  [key: string]: unknown;
}
