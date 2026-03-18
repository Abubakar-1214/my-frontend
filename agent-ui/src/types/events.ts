/* ── Streaming Event types — ALL 50+ events ──────────────────────── */

import type { RunMetrics } from './run';
import type { RunRequirement, ToolExecution } from './hitl';

/* ── Agent Run Events (26) ──────────────────────────────────────── */

export const AgentRunEventNames = [
  'RunStarted',
  'RunContent',
  'RunContentCompleted',
  'RunIntermediateContent',
  'RunCompleted',
  'RunPaused',
  'RunContinued',
  'RunError',
  'RunCancelled',
  'ToolCallStarted',
  'ToolCallCompleted',
  'ToolCallError',
  'ReasoningStarted',
  'ReasoningStep',
  'ReasoningContentDelta',
  'ReasoningCompleted',
  'PreHookStarted',
  'PreHookCompleted',
  'PostHookStarted',
  'PostHookCompleted',
  'MemoryUpdateStarted',
  'MemoryUpdateCompleted',
  'SessionSummaryStarted',
  'SessionSummaryCompleted',
  'ModelRequestStarted',
  'ModelRequestCompleted',
  'CompressionStarted',
  'CompressionCompleted',
  'ParserModelResponseStarted',
  'ParserModelResponseCompleted',
  'OutputModelResponseStarted',
  'OutputModelResponseCompleted',
  'CustomEvent',
] as const;

export type AgentRunEventName = (typeof AgentRunEventNames)[number];

/* ── Team Run Events (33+) ──────────────────────────────────────── */

export const TeamRunEventNames = [
  'TeamRunStarted',
  'TeamRunContent',
  'TeamRunContentCompleted',
  'TeamRunIntermediateContent',
  'TeamRunCompleted',
  'TeamRunPaused',
  'TeamRunContinued',
  'TeamRunError',
  'TeamRunCancelled',
  'TeamToolCallStarted',
  'TeamToolCallCompleted',
  'TeamToolCallError',
  'TeamReasoningStarted',
  'TeamReasoningStep',
  'TeamReasoningContentDelta',
  'TeamReasoningCompleted',
  'TeamPreHookStarted',
  'TeamPreHookCompleted',
  'TeamPostHookStarted',
  'TeamPostHookCompleted',
  'TeamMemoryUpdateStarted',
  'TeamMemoryUpdateCompleted',
  'TeamSessionSummaryStarted',
  'TeamSessionSummaryCompleted',
  'TeamModelRequestStarted',
  'TeamModelRequestCompleted',
  'TeamCompressionStarted',
  'TeamCompressionCompleted',
  'TeamParserModelResponseStarted',
  'TeamParserModelResponseCompleted',
  'TeamOutputModelResponseStarted',
  'TeamOutputModelResponseCompleted',
  'TeamTaskIterationStarted',
  'TeamTaskIterationCompleted',
  'TeamTaskStateUpdated',
  'CustomEvent',
] as const;

export type TeamRunEventName = (typeof TeamRunEventNames)[number];

export type RunEventName = AgentRunEventName | TeamRunEventName;

/* ── Base event shape (all events share these) ──────────────────── */

export interface BaseRunEvent {
  event: RunEventName;
  created_at?: number;
  run_id?: string;
  parent_run_id?: string;
  session_id?: string;
  agent_id?: string;
  agent_name?: string;
  team_id?: string;
  team_name?: string;
  workflow_id?: string;
  workflow_run_id?: string;
  step_id?: string;
  step_name?: string;
  step_index?: number;
  content?: unknown;
}

/* ── Specific event data shapes ─────────────────────────────────── */

export interface RunStartedEventData extends BaseRunEvent {
  event: 'RunStarted' | 'TeamRunStarted';
  model?: string;
  model_provider?: string;
}

export interface RunContentEventData extends BaseRunEvent {
  event: 'RunContent' | 'TeamRunContent';
  content?: string;
  content_type?: string;
  reasoning_content?: string;
  citations?: Record<string, unknown>;
  references?: Array<Record<string, unknown>>;
  reasoning_steps?: Array<Record<string, unknown>>;
  reasoning_messages?: Array<Record<string, unknown>>;
}

export interface RunContentCompletedEventData extends BaseRunEvent {
  event: 'RunContentCompleted' | 'TeamRunContentCompleted';
}

export interface RunIntermediateContentEventData extends BaseRunEvent {
  event: 'RunIntermediateContent' | 'TeamRunIntermediateContent';
  content?: string;
  content_type?: string;
}

export interface RunCompletedEventData extends BaseRunEvent {
  event: 'RunCompleted' | 'TeamRunCompleted';
  content?: string;
  content_type?: string;
  reasoning_content?: string;
  citations?: Record<string, unknown>;
  images?: Array<Record<string, unknown>>;
  videos?: Array<Record<string, unknown>>;
  audio?: Array<Record<string, unknown>>;
  references?: Array<Record<string, unknown>>;
  reasoning_steps?: Array<Record<string, unknown>>;
  reasoning_messages?: Array<Record<string, unknown>>;
  metrics?: RunMetrics;
  session_state?: Record<string, unknown>;
  member_responses?: Array<Record<string, unknown>>;
}

export interface RunPausedEventData extends BaseRunEvent {
  event: 'RunPaused' | 'TeamRunPaused';
  tools?: ToolExecution[];
  requirements?: RunRequirement[];
}

export interface RunContinuedEventData extends BaseRunEvent {
  event: 'RunContinued' | 'TeamRunContinued';
}

export interface RunErrorEventData extends BaseRunEvent {
  event: 'RunError' | 'TeamRunError';
  content?: string;
  error_type?: string;
  error_id?: string;
  additional_data?: Record<string, unknown>;
}

export interface RunCancelledEventData extends BaseRunEvent {
  event: 'RunCancelled' | 'TeamRunCancelled';
  reason?: string;
}

export interface ToolCallStartedEventData extends BaseRunEvent {
  event: 'ToolCallStarted' | 'TeamToolCallStarted';
  tool?: ToolExecution;
}

export interface ToolCallCompletedEventData extends BaseRunEvent {
  event: 'ToolCallCompleted' | 'TeamToolCallCompleted';
  tool?: ToolExecution;
  content?: string;
  images?: Array<Record<string, unknown>>;
  videos?: Array<Record<string, unknown>>;
  audio?: Array<Record<string, unknown>>;
}

export interface ToolCallErrorEventData extends BaseRunEvent {
  event: 'ToolCallError' | 'TeamToolCallError';
  tool?: ToolExecution;
  error?: string;
}

export interface ReasoningStartedEventData extends BaseRunEvent {
  event: 'ReasoningStarted' | 'TeamReasoningStarted';
}

export interface ReasoningStepEventData extends BaseRunEvent {
  event: 'ReasoningStep' | 'TeamReasoningStep';
  content?: string;
  reasoning_content?: string;
}

export interface ReasoningContentDeltaEventData extends BaseRunEvent {
  event: 'ReasoningContentDelta' | 'TeamReasoningContentDelta';
  reasoning_content?: string;
}

export interface ReasoningCompletedEventData extends BaseRunEvent {
  event: 'ReasoningCompleted' | 'TeamReasoningCompleted';
  content?: string;
}

export interface HookStartedEventData extends BaseRunEvent {
  event: 'PreHookStarted' | 'PreHookCompleted' | 'PostHookStarted' | 'PostHookCompleted'
    | 'TeamPreHookStarted' | 'TeamPreHookCompleted' | 'TeamPostHookStarted' | 'TeamPostHookCompleted';
  pre_hook_name?: string;
  post_hook_name?: string;
}

export interface MemoryUpdateEventData extends BaseRunEvent {
  event: 'MemoryUpdateStarted' | 'MemoryUpdateCompleted'
    | 'TeamMemoryUpdateStarted' | 'TeamMemoryUpdateCompleted';
  memories?: Array<Record<string, unknown>>;
}

export interface SessionSummaryEventData extends BaseRunEvent {
  event: 'SessionSummaryStarted' | 'SessionSummaryCompleted'
    | 'TeamSessionSummaryStarted' | 'TeamSessionSummaryCompleted';
  session_summary?: Record<string, unknown>;
}

export interface ModelRequestStartedEventData extends BaseRunEvent {
  event: 'ModelRequestStarted' | 'TeamModelRequestStarted';
  model?: string;
  model_provider?: string;
}

export interface ModelRequestCompletedEventData extends BaseRunEvent {
  event: 'ModelRequestCompleted' | 'TeamModelRequestCompleted';
  model?: string;
  model_provider?: string;
  input_tokens?: number;
  output_tokens?: number;
  total_tokens?: number;
  time_to_first_token?: number;
  reasoning_tokens?: number;
  cache_read_tokens?: number;
  cache_write_tokens?: number;
}

export interface CompressionEventData extends BaseRunEvent {
  event: 'CompressionStarted' | 'CompressionCompleted'
    | 'TeamCompressionStarted' | 'TeamCompressionCompleted';
  tool_results_compressed?: number;
  original_size?: number;
  compressed_size?: number;
}

export interface TaskIterationStartedEventData extends BaseRunEvent {
  event: 'TeamTaskIterationStarted';
  iteration?: number;
  max_iterations?: number;
}

export interface TaskIterationCompletedEventData extends BaseRunEvent {
  event: 'TeamTaskIterationCompleted';
  iteration?: number;
  max_iterations?: number;
  task_summary?: string;
}

export interface TaskStateUpdatedEventData extends BaseRunEvent {
  event: 'TeamTaskStateUpdated';
  task_summary?: string;
  goal_complete?: boolean;
}

export interface CustomEventData extends BaseRunEvent {
  event: 'CustomEvent';
  [key: string]: unknown;
}

export interface ParserModelEventData extends BaseRunEvent {
  event: 'ParserModelResponseStarted' | 'ParserModelResponseCompleted'
    | 'TeamParserModelResponseStarted' | 'TeamParserModelResponseCompleted';
}

export interface OutputModelEventData extends BaseRunEvent {
  event: 'OutputModelResponseStarted' | 'OutputModelResponseCompleted'
    | 'TeamOutputModelResponseStarted' | 'TeamOutputModelResponseCompleted';
}

/** Union of ALL event types */
export type RunEventData =
  | RunStartedEventData
  | RunContentEventData
  | RunContentCompletedEventData
  | RunIntermediateContentEventData
  | RunCompletedEventData
  | RunPausedEventData
  | RunContinuedEventData
  | RunErrorEventData
  | RunCancelledEventData
  | ToolCallStartedEventData
  | ToolCallCompletedEventData
  | ToolCallErrorEventData
  | ReasoningStartedEventData
  | ReasoningStepEventData
  | ReasoningContentDeltaEventData
  | ReasoningCompletedEventData
  | HookStartedEventData
  | MemoryUpdateEventData
  | SessionSummaryEventData
  | ModelRequestStartedEventData
  | ModelRequestCompletedEventData
  | CompressionEventData
  | TaskIterationStartedEventData
  | TaskIterationCompletedEventData
  | TaskStateUpdatedEventData
  | CustomEventData
  | ParserModelEventData
  | OutputModelEventData;
