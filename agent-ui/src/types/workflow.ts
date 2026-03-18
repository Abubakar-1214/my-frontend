/* ── Workflow types ───────────────────────────────────────────────── */

import type { AgentResponse } from './agent';
import type { TeamResponse } from './team';

export interface WorkflowResponse {
  id?: string;
  name?: string;
  db_id?: string;
  description?: string;
  input_schema?: Record<string, unknown>;
  steps?: Array<Record<string, unknown>>;
  agent?: AgentResponse;
  team?: TeamResponse;
  metadata?: Record<string, unknown>;
  workflow_agent?: boolean;
  is_component?: boolean;
  current_version?: number;
  stage?: string;
}

export interface WorkflowRunRequest {
  input: Record<string, unknown>;
  user_id?: string;
  session_id?: string;
}
