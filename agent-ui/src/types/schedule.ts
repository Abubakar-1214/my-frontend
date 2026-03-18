/* ── Schedule types ───────────────────────────────────────────────── */

export interface ScheduleCreate {
  name: string;
  cron_expr: string;
  endpoint: string;
  method?: string;
  description?: string;
  payload?: Record<string, unknown>;
  timezone?: string;
  timeout_seconds?: number;
  max_retries?: number;
  retry_delay_seconds?: number;
}

export interface ScheduleUpdate {
  name?: string;
  cron_expr?: string;
  endpoint?: string;
  method?: string;
  description?: string;
  payload?: Record<string, unknown>;
  timezone?: string;
  timeout_seconds?: number;
  max_retries?: number;
  retry_delay_seconds?: number;
}

export interface ScheduleResponse {
  id: string;
  name: string;
  description?: string;
  method: string;
  endpoint: string;
  payload?: Record<string, unknown>;
  cron_expr: string;
  timezone: string;
  timeout_seconds: number;
  max_retries: number;
  retry_delay_seconds: number;
  enabled: boolean;
  next_run_at?: number;
  created_at?: number;
  updated_at?: number;
}

export interface ScheduleStateResponse {
  id: string;
  name: string;
  enabled: boolean;
  next_run_at?: number;
  updated_at?: number;
}

export interface ScheduleRunResponse {
  id: string;
  schedule_id: string;
  attempt: number;
  triggered_at?: number;
  completed_at?: number;
  status: string;
  status_code?: number;
  run_id?: string;
  session_id?: string;
  error?: string;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  requirements?: Array<Record<string, unknown>>;
  created_at?: number;
}
