/* ── Registry types ───────────────────────────────────────────────── */

export type RegistryResourceType = 'tool' | 'model' | 'db' | 'vector_db' | 'schema' | 'function' | 'agent' | 'team';

export interface RegistryContentResponse {
  name: string;
  type: RegistryResourceType;
  id?: string;
  description?: string;
  metadata?: Record<string, unknown>;
}
