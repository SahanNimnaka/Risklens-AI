import { apiRequest } from "./client";
import type {
  ControlCategory,
  ControlEffectiveness,
  ControlListResponse,
  Department,
} from "./types";

/** Optional filters supported by `GET /controls`. Empty strings are omitted. */
export interface ControlListFilters {
  department?: Department | "";
  category?: ControlCategory | "";
  effectiveness?: ControlEffectiveness | "";
  search?: string;
}

/** Control library, weakest first, with findings linked by the API. */
export function fetchControls(
  asOf: string,
  signal?: AbortSignal,
  filters: ControlListFilters = {},
): Promise<ControlListResponse> {
  return apiRequest<ControlListResponse>("/controls", {
    signal,
    query: {
      as_of: asOf,
      department: filters.department || undefined,
      category: filters.category || undefined,
      effectiveness: filters.effectiveness || undefined,
      search: filters.search?.trim() || undefined,
    },
  });
}
