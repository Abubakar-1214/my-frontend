/* ── Eval types ───────────────────────────────────────────────────── */

export type EvalType = 'accuracy' | 'performance' | 'reliability' | 'agent_as_judge';

export interface EvalRunInput {
  agent_id?: string;
  team_id?: string;
  model_id?: string;
  model_provider?: string;
  eval_type: EvalType;
  input: string;
  additional_guidelines?: string;
  additional_context?: string;
  num_iterations?: number;
  name?: string;
  expected_output?: string;
  criteria?: string;
  scoring_strategy?: 'numeric' | 'binary';
  threshold?: number;
  warmup_runs?: number;
  expected_tool_calls?: string[];
}

export interface EvalSchema {
  id: string;
  agent_id?: string;
  model_id?: string;
  model_provider?: string;
  team_id?: string;
  workflow_id?: string;
  name?: string;
  evaluated_component_name?: string;
  eval_type: EvalType;
  eval_data: Record<string, unknown>;
  eval_input?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

export interface DeleteEvalRunsRequest {
  eval_run_ids: string[];
}

export interface UpdateEvalRunRequest {
  name?: string;
}
