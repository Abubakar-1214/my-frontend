/* ── Approval types ───────────────────────────────────────────────── */

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'expired' | 'cancelled';
export type ApprovalType = 'required' | 'audit';

export interface ApprovalResponse {
  id: string;
  run_id: string;
  session_id: string;
  status: ApprovalStatus;
  source_type: string;
  approval_type?: ApprovalType;
  pause_type?: string;
  tool_name?: string;
  tool_args?: Record<string, unknown>;
  expires_at?: number;
  agent_id?: string;
  team_id?: string;
  workflow_id?: string;
  user_id?: string;
  schedule_id?: string;
  schedule_run_id?: string;
  source_name?: string;
  requirements?: Array<Record<string, unknown>>;
  context?: Record<string, unknown>;
  resolution_data?: Record<string, unknown>;
  resolved_by?: string;
  resolved_at?: number;
  created_at?: number;
  updated_at?: number;
}

export interface ApprovalResolvePayload {
  status: 'approved' | 'rejected';
  resolved_by?: string;
  resolution_data?: Record<string, unknown>;
}

export interface ApprovalCountResponse {
  count: number;
}
