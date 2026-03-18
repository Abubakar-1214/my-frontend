/* ── Agent types ──────────────────────────────────────────────────── */

import type { ModelInfo } from './common';

export interface AgentResponse {
  id?: string;
  name?: string;
  db_id?: string;
  description?: string;
  role?: string;
  model?: ModelInfo;
  tools?: Record<string, unknown>;
  sessions?: Record<string, unknown>;
  knowledge?: Record<string, unknown>;
  memory?: Record<string, unknown>;
  reasoning?: Record<string, unknown>;
  default_tools?: Record<string, unknown>;
  system_message?: Record<string, unknown>;
  extra_messages?: Record<string, unknown>;
  response_settings?: Record<string, unknown>;
  introduction?: string;
  streaming?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  input_schema?: Record<string, unknown>;
  is_component?: boolean;
  current_version?: number;
  stage?: string;
}
