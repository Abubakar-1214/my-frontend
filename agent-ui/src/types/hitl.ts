/* ── Human-in-the-Loop (HITL) types ──────────────────────────────── */

/** A single input field requested from the user */
export interface UserInputField {
  name: string;
  description?: string;
  field_type?: string;
  required?: boolean;
  default_value?: unknown;
  options?: string[];
  value?: unknown;
}

/** A single feedback option */
export interface UserFeedbackOption {
  label: string;
  value?: string;
  description?: string;
  selected?: boolean;
}

/** A feedback question with multiple-choice options */
export interface UserFeedbackQuestion {
  question: string;
  options?: UserFeedbackOption[];
  allow_multiple?: boolean;
  selected_options?: string[];
}

/** Represents a tool execution that may require human interaction */
export interface ToolExecution {
  tool_call_id?: string;
  tool_name?: string;
  tool_args?: Record<string, unknown>;
  tool_call_error?: boolean;
  result?: string;
  metrics?: Record<string, unknown>;
  child_run_id?: string;
  stop_after_tool_call?: boolean;
  created_at?: number;

  /* HITL fields */
  requires_confirmation?: boolean;
  confirmed?: boolean;
  confirmation_note?: string;

  requires_user_input?: boolean;
  user_input_schema?: UserInputField[];
  user_feedback_schema?: UserFeedbackQuestion[];
  answered?: boolean;

  external_execution_required?: boolean;
  external_execution_silent?: boolean;

  approval_type?: 'required' | 'audit';
}

/** A run requirement — wraps a ToolExecution with resolution state */
export interface RunRequirement {
  id: string;
  tool_execution?: ToolExecution;
  created_at?: string;

  confirmation?: boolean;
  confirmation_note?: string;

  user_input_schema?: UserInputField[];
  user_feedback_schema?: UserFeedbackQuestion[];

  external_execution_result?: string;

  member_agent_id?: string;
  member_agent_name?: string;
  member_run_id?: string;
}

/** What the frontend sends to continue a paused run */
export interface ContinueRunToolPayload {
  tool_call_id: string;
  confirmed?: boolean;
  confirmation_note?: string;
  user_input_values?: Record<string, unknown>;
  user_feedback_selections?: Record<string, string[]>;
  external_execution_result?: string;
}
