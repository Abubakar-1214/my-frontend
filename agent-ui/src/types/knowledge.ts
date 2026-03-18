/* ── Knowledge types ──────────────────────────────────────────────── */

export type ContentStatus = 'processing' | 'completed' | 'failed';

export interface ContentResponse {
  id: string;
  name?: string;
  description?: string;
  type?: string;
  size?: string;
  linked_to?: string;
  metadata?: Record<string, unknown>;
  access_count?: number;
  status?: ContentStatus;
  status_message?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ContentUpdatePayload {
  name?: string;
  description?: string;
  metadata?: Record<string, unknown>;
  reader_id?: string;
}

export interface VectorSearchRequest {
  query: string;
  search_type?: string;
  limit?: number;
  score_threshold?: number;
  filters?: Record<string, unknown>;
  rerank?: boolean;
}

export interface VectorSearchResult {
  id: string;
  content: string;
  name?: string;
  meta_data?: Record<string, unknown>;
  usage?: Record<string, unknown>;
  reranking_score?: number;
  content_id?: string;
  content_origin?: string;
  size?: number;
}

export interface KnowledgeConfigResponse {
  readers?: Array<Record<string, unknown>>;
  chunkers?: Array<Record<string, unknown>>;
  vector_dbs?: Array<Record<string, unknown>>;
  content_type_mappings?: Record<string, string[]>;
}

export interface SourceFolder {
  name: string;
  path: string;
  files?: SourceFile[];
}

export interface SourceFile {
  name: string;
  path: string;
  size?: number;
  type?: string;
}
