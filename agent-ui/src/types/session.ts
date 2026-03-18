/* ── Session types ────────────────────────────────────────────────── */

export type SessionType = 'agent' | 'team' | 'workflow';

export interface SessionSchema {
  session_id: string;
  session_name: string;
  session_state?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

export interface AgentSessionDetail {
  user_id?: string;
  agent_session_id: string;
  session_id: string;
  session_name: string;
  session_summary?: Record<string, unknown>;
  session_state?: Record<string, unknown>;
  agent_id?: string;
  total_tokens?: number;
  agent_data?: Record<string, unknown>;
  metrics?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  chat_history?: Array<Record<string, unknown>>;
  created_at?: string;
  updated_at?: string;
}

export interface TeamSessionDetail {
  session_id: string;
  session_name: string;
  user_id?: string;
  team_id?: string;
  session_summary?: Record<string, unknown>;
  session_state?: Record<string, unknown>;
  metrics?: Record<string, unknown>;
  team_data?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  chat_history?: Array<Record<string, unknown>>;
  created_at?: string;
  updated_at?: string;
  total_tokens?: number;
}

export interface WorkflowSessionDetail {
  user_id?: string;
  workflow_id?: string;
  workflow_name?: string;
  session_id: string;
  session_name: string;
  session_data?: Record<string, unknown>;
  session_state?: Record<string, unknown>;
  workflow_data?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

export interface CreateSessionRequest {
  session_id?: string;
  session_name?: string;
  session_state?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  user_id?: string;
  agent_id?: string;
  team_id?: string;
  workflow_id?: string;
}

export interface UpdateSessionRequest {
  session_name?: string;
  session_state?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  summary?: Record<string, unknown>;
}

export interface DeleteSessionRequest {
  session_ids: string[];
  session_types: SessionType[];
}
