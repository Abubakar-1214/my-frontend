/* ── Run types ────────────────────────────────────────────────────── */

export type RunStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'PAUSED' | 'CANCELLED' | 'ERROR';

export interface RunSchema {
  run_id: string;
  parent_run_id?: string;
  agent_id?: string;
  user_id?: string;
  status?: RunStatus;
  run_input?: string;
  content?: string | Record<string, unknown>;
  run_response_format?: string;
  reasoning_content?: string;
  reasoning_steps?: Array<Record<string, unknown>>;
  metrics?: RunMetrics;
  messages?: Array<Record<string, unknown>>;
  tools?: Array<Record<string, unknown>>;
  events?: Array<Record<string, unknown>>;
  created_at?: string;
  references?: Array<Record<string, unknown>>;
  citations?: Record<string, unknown>;
  reasoning_messages?: Array<Record<string, unknown>>;
  session_state?: Record<string, unknown>;
  images?: Array<Record<string, unknown>>;
  videos?: Array<Record<string, unknown>>;
  audio?: Array<Record<string, unknown>>;
  files?: Array<Record<string, unknown>>;
  response_audio?: Record<string, unknown>;
  input_media?: Record<string, unknown>;
}

export interface TeamRunSchema {
  run_id: string;
  parent_run_id?: string;
  team_id?: string;
  status?: RunStatus;
  content?: string | Record<string, unknown>;
  reasoning_content?: string;
  reasoning_steps?: Array<Record<string, unknown>>;
  run_input?: string;
  run_response_format?: string;
  metrics?: RunMetrics;
  tools?: Array<Record<string, unknown>>;
  messages?: Array<Record<string, unknown>>;
  events?: Array<Record<string, unknown>>;
  created_at?: string;
  references?: Array<Record<string, unknown>>;
  citations?: Record<string, unknown>;
  reasoning_messages?: Array<Record<string, unknown>>;
  session_state?: Record<string, unknown>;
  input_media?: Record<string, unknown>;
  images?: Array<Record<string, unknown>>;
  videos?: Array<Record<string, unknown>>;
  audio?: Array<Record<string, unknown>>;
  files?: Array<Record<string, unknown>>;
  response_audio?: Record<string, unknown>;
}

export interface WorkflowRunSchema {
  run_id: string;
  run_input?: string;
  events?: Array<Record<string, unknown>>;
  workflow_id?: string;
  user_id?: string;
  content?: string | Record<string, unknown>;
  content_type?: string;
  status?: RunStatus;
  step_results?: Array<Record<string, unknown>>;
  step_executor_runs?: Array<Record<string, unknown>>;
  metrics?: RunMetrics;
  created_at?: string;
  reasoning_content?: string;
  reasoning_steps?: Array<Record<string, unknown>>;
  references?: Array<Record<string, unknown>>;
  citations?: Record<string, unknown>;
  reasoning_messages?: Array<Record<string, unknown>>;
  images?: Array<Record<string, unknown>>;
  videos?: Array<Record<string, unknown>>;
  audio?: Array<Record<string, unknown>>;
  files?: Array<Record<string, unknown>>;
  response_audio?: Record<string, unknown>;
}

export interface RunMetrics {
  input_tokens?: number;
  output_tokens?: number;
  total_tokens?: number;
  time_to_first_token?: number;
  response_timer?: number;
  reasoning_tokens?: number;
  cache_read_tokens?: number;
  cache_write_tokens?: number;
  [key: string]: unknown;
}
