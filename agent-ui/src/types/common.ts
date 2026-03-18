/* ── Common / shared types ────────────────────────────────────────── */

export interface PaginationInfo {
  page: number;
  limit: number;
  total_pages: number;
  total_count: number;
  search_time_ms?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationInfo;
}

export interface ModelInfo {
  name?: string;
  model?: string;
  provider?: string;
}

export interface ErrorResponse {
  detail: string;
  error_code?: string;
}

export interface HealthResponse {
  status: string;
  instantiated_at: string;
}

export interface HomeResponse {
  name: string;
  id: string;
  version: string;
}

export type SortOrder = 'asc' | 'desc';
