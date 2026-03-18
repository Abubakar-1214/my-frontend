/* ── Component Builder types ──────────────────────────────────────── */

export type ComponentType = 'agent' | 'team' | 'workflow';

export interface ComponentCreate {
  name: string;
  component_id?: string;
  component_type: ComponentType;
  description?: string;
  metadata?: Record<string, unknown>;
  config?: Record<string, unknown>;
  label?: string;
  stage?: string;
  notes?: string;
  set_current?: boolean;
}

export interface ComponentResponse {
  component_id: string;
  component_type: ComponentType;
  name?: string;
  description?: string;
  current_version?: number;
  metadata?: Record<string, unknown>;
  created_at: number;
  updated_at?: number;
}

export interface ComponentConfigResponse {
  component_id: string;
  version: number;
  label?: string;
  stage: string;
  config: Record<string, unknown>;
  notes?: string;
  created_at: number;
  updated_at?: number;
}

export interface ConfigCreate {
  config: Record<string, unknown>;
  version?: number;
  label?: string;
  stage?: string;
  notes?: string;
  links?: Array<Record<string, unknown>>;
  set_current?: boolean;
}

export interface ComponentUpdate {
  name?: string;
  description?: string;
  component_type?: string;
  metadata?: Record<string, unknown>;
  current_version?: number;
}

export interface ConfigUpdate {
  config?: Record<string, unknown>;
  label?: string;
  stage?: string;
  notes?: string;
  links?: Array<Record<string, unknown>>;
}
