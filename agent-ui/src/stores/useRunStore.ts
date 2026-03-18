/**
 * Run store — active run state, streaming content, events buffer.
 * This is the CORE store that handles ALL 50+ streaming events.
 */

import { create } from 'zustand';
import type { RunStatus, RunMetrics } from '../types/run';
import type { RunEventData } from '../types/events';
import type { ToolExecution, RunRequirement } from '../types/hitl';
import { normalizeEventName } from '../events/eventDispatcher';

interface ActiveToolCall {
  tool: ToolExecution;
  status: 'started' | 'completed' | 'error';
  result?: string;
  error?: string;
}

interface RunState {
  /* Run identity */
  runId: string | null;
  sessionId: string | null;
  agentId: string | null;
  teamId: string | null;

  /* Run lifecycle */
  status: RunStatus | null;
  isStreaming: boolean;

  /* Streamed content (accumulated) */
  content: string;
  reasoningContent: string;
  intermediateContent: string;

  /* Structured data from events */
  toolCalls: ActiveToolCall[];
  reasoningSteps: Array<Record<string, unknown>>;
  references: Array<Record<string, unknown>>;
  citations: Record<string, unknown> | null;
  images: Array<Record<string, unknown>>;
  videos: Array<Record<string, unknown>>;
  audio: Array<Record<string, unknown>>;
  metrics: RunMetrics | null;
  sessionState: Record<string, unknown> | null;

  /* HITL state */
  isPaused: boolean;
  requirements: RunRequirement[];
  pausedTools: ToolExecution[];

  /* Hook events */
  activeHooks: Array<{ name: string; type: 'pre' | 'post'; status: 'started' | 'completed' }>;

  /* Memory + session summary events */
  memoryUpdateStatus: 'idle' | 'started' | 'completed';
  updatedMemories: Array<Record<string, unknown>>;
  sessionSummaryStatus: 'idle' | 'started' | 'completed';
  sessionSummary: Record<string, unknown> | null;

  /* Model request tracking */
  modelRequests: Array<{
    model?: string;
    provider?: string;
    status: 'started' | 'completed';
    tokens?: RunMetrics;
  }>;

  /* Compression events */
  compressionStatus: 'idle' | 'started' | 'completed';
  compressionData: { tool_results_compressed?: number; original_size?: number; compressed_size?: number } | null;

  /* Task mode (team tasks) */
  taskIteration: { current: number; max: number } | null;
  taskSummary: string | null;
  taskGoalComplete: boolean;

  /* Raw event log */
  events: RunEventData[];

  /* Error */
  error: string | null;
  errorType: string | null;

  /* Actions */
  startRun: (params: { runId: string; sessionId: string; agentId?: string; teamId?: string }) => void;
  handleEvent: (event: RunEventData) => void;
  reset: () => void;
}

const initialState = {
  runId: null,
  sessionId: null,
  agentId: null,
  teamId: null,
  status: null,
  isStreaming: false,
  content: '',
  reasoningContent: '',
  intermediateContent: '',
  toolCalls: [],
  reasoningSteps: [],
  references: [],
  citations: null,
  images: [],
  videos: [],
  audio: [],
  metrics: null,
  sessionState: null,
  isPaused: false,
  requirements: [],
  pausedTools: [],
  activeHooks: [],
  memoryUpdateStatus: 'idle' as const,
  updatedMemories: [],
  sessionSummaryStatus: 'idle' as const,
  sessionSummary: null,
  modelRequests: [],
  compressionStatus: 'idle' as const,
  compressionData: null,
  taskIteration: null,
  taskSummary: null,
  taskGoalComplete: false,
  events: [],
  error: null,
  errorType: null,
};

export const useRunStore = create<RunState>((set, _get) => ({
  ...initialState,

  startRun: (params) => {
    set({
      ...initialState,
      runId: params.runId,
      sessionId: params.sessionId,
      agentId: params.agentId ?? null,
      teamId: params.teamId ?? null,
      status: 'RUNNING',
      isStreaming: true,
    });
  },

  handleEvent: (event: RunEventData) => {
    const normalized = normalizeEventName(event.event);

    set((state) => {
      const newEvents = [...state.events, event];
      const base = { events: newEvents };

      switch (normalized) {
        case 'RunStarted':
          return { ...base, status: 'RUNNING', isStreaming: true, runId: event.run_id ?? state.runId };

        case 'RunContent':
          return {
            ...base,
            content: state.content + (typeof event.content === 'string' ? event.content : ''),
            reasoningContent: state.reasoningContent + ((event as Record<string, unknown>).reasoning_content as string ?? ''),
          };

        case 'RunContentCompleted':
          return base;

        case 'RunIntermediateContent':
          return { ...base, intermediateContent: state.intermediateContent + (typeof event.content === 'string' ? event.content : '') };

        case 'RunCompleted': {
          const evt = event as Record<string, unknown>;
          return {
            ...base,
            status: 'COMPLETED' as RunStatus,
            isStreaming: false,
            content: typeof evt.content === 'string' ? evt.content : state.content,
            metrics: (evt.metrics as RunMetrics) ?? state.metrics,
            sessionState: (evt.session_state as Record<string, unknown>) ?? state.sessionState,
            images: [...state.images, ...((evt.images as Array<Record<string, unknown>>) ?? [])],
            videos: [...state.videos, ...((evt.videos as Array<Record<string, unknown>>) ?? [])],
            audio: [...state.audio, ...((evt.audio as Array<Record<string, unknown>>) ?? [])],
            references: [...state.references, ...((evt.references as Array<Record<string, unknown>>) ?? [])],
            citations: (evt.citations as Record<string, unknown>) ?? state.citations,
            reasoningSteps: [...state.reasoningSteps, ...((evt.reasoning_steps as Array<Record<string, unknown>>) ?? [])],
          };
        }

        case 'RunPaused': {
          const evt = event as Record<string, unknown>;
          return {
            ...base,
            status: 'PAUSED' as RunStatus,
            isPaused: true,
            isStreaming: false,
            pausedTools: (evt.tools as ToolExecution[]) ?? [],
            requirements: (evt.requirements as RunRequirement[]) ?? [],
          };
        }

        case 'RunContinued':
          return { ...base, status: 'RUNNING' as RunStatus, isPaused: false, isStreaming: true, pausedTools: [], requirements: [] };

        case 'RunError': {
          const evt = event as Record<string, unknown>;
          return {
            ...base,
            status: 'ERROR' as RunStatus,
            isStreaming: false,
            error: (evt.content as string) ?? 'Unknown error',
            errorType: (evt.error_type as string) ?? null,
          };
        }

        case 'RunCancelled':
          return { ...base, status: 'CANCELLED' as RunStatus, isStreaming: false };

        case 'ToolCallStarted': {
          const tool = (event as Record<string, unknown>).tool as ToolExecution | undefined;
          if (!tool) return base;
          return { ...base, toolCalls: [...state.toolCalls, { tool, status: 'started' as const }] };
        }

        case 'ToolCallCompleted': {
          const evt = event as Record<string, unknown>;
          const tool = evt.tool as ToolExecution | undefined;
          if (!tool) return base;
          return {
            ...base,
            toolCalls: state.toolCalls.map((tc) =>
              tc.tool.tool_call_id === tool.tool_call_id
                ? { ...tc, status: 'completed' as const, result: evt.content as string }
                : tc,
            ),
            images: [...state.images, ...((evt.images as Array<Record<string, unknown>>) ?? [])],
            videos: [...state.videos, ...((evt.videos as Array<Record<string, unknown>>) ?? [])],
            audio: [...state.audio, ...((evt.audio as Array<Record<string, unknown>>) ?? [])],
          };
        }

        case 'ToolCallError': {
          const evt = event as Record<string, unknown>;
          const tool = evt.tool as ToolExecution | undefined;
          if (!tool) return base;
          return {
            ...base,
            toolCalls: state.toolCalls.map((tc) =>
              tc.tool.tool_call_id === tool.tool_call_id
                ? { ...tc, status: 'error' as const, error: evt.error as string }
                : tc,
            ),
          };
        }

        case 'ReasoningStarted':
          return base;

        case 'ReasoningStep': {
          const evt = event as Record<string, unknown>;
          return {
            ...base,
            reasoningContent: state.reasoningContent + ((evt.reasoning_content as string) ?? ''),
            reasoningSteps: [...state.reasoningSteps, evt],
          };
        }

        case 'ReasoningContentDelta': {
          const evt = event as Record<string, unknown>;
          return { ...base, reasoningContent: state.reasoningContent + ((evt.reasoning_content as string) ?? '') };
        }

        case 'ReasoningCompleted':
          return base;

        case 'PreHookStarted': {
          const name = (event as Record<string, unknown>).pre_hook_name as string ?? 'unknown';
          return { ...base, activeHooks: [...state.activeHooks, { name, type: 'pre', status: 'started' }] };
        }
        case 'PreHookCompleted': {
          const name = (event as Record<string, unknown>).pre_hook_name as string ?? 'unknown';
          return { ...base, activeHooks: state.activeHooks.map((h) => h.name === name && h.type === 'pre' ? { ...h, status: 'completed' as const } : h) };
        }
        case 'PostHookStarted': {
          const name = (event as Record<string, unknown>).post_hook_name as string ?? 'unknown';
          return { ...base, activeHooks: [...state.activeHooks, { name, type: 'post', status: 'started' }] };
        }
        case 'PostHookCompleted': {
          const name = (event as Record<string, unknown>).post_hook_name as string ?? 'unknown';
          return { ...base, activeHooks: state.activeHooks.map((h) => h.name === name && h.type === 'post' ? { ...h, status: 'completed' as const } : h) };
        }

        case 'MemoryUpdateStarted':
          return { ...base, memoryUpdateStatus: 'started' as const };
        case 'MemoryUpdateCompleted':
          return { ...base, memoryUpdateStatus: 'completed' as const, updatedMemories: (event as Record<string, unknown>).memories as Array<Record<string, unknown>> ?? [] };

        case 'SessionSummaryStarted':
          return { ...base, sessionSummaryStatus: 'started' as const };
        case 'SessionSummaryCompleted':
          return { ...base, sessionSummaryStatus: 'completed' as const, sessionSummary: (event as Record<string, unknown>).session_summary as Record<string, unknown> ?? null };

        case 'ModelRequestStarted': {
          const evt = event as Record<string, unknown>;
          return { ...base, modelRequests: [...state.modelRequests, { model: evt.model as string, provider: evt.model_provider as string, status: 'started' }] };
        }
        case 'ModelRequestCompleted': {
          const evt = event as Record<string, unknown>;
          const tokens: RunMetrics = {
            input_tokens: evt.input_tokens as number,
            output_tokens: evt.output_tokens as number,
            total_tokens: evt.total_tokens as number,
            time_to_first_token: evt.time_to_first_token as number,
            reasoning_tokens: evt.reasoning_tokens as number,
            cache_read_tokens: evt.cache_read_tokens as number,
            cache_write_tokens: evt.cache_write_tokens as number,
          };
          const updated = [...state.modelRequests];
          const lastStarted = updated.findLastIndex((r) => r.status === 'started');
          if (lastStarted >= 0) {
            updated[lastStarted] = { ...updated[lastStarted], status: 'completed', tokens };
          }
          return { ...base, modelRequests: updated };
        }

        case 'CompressionStarted':
          return { ...base, compressionStatus: 'started' as const };
        case 'CompressionCompleted': {
          const evt = event as Record<string, unknown>;
          return {
            ...base,
            compressionStatus: 'completed' as const,
            compressionData: {
              tool_results_compressed: evt.tool_results_compressed as number,
              original_size: evt.original_size as number,
              compressed_size: evt.compressed_size as number,
            },
          };
        }

        /* Team task-mode events */
        case 'TaskIterationStarted': {
          const evt = event as Record<string, unknown>;
          return { ...base, taskIteration: { current: evt.iteration as number, max: evt.max_iterations as number } };
        }
        case 'TaskIterationCompleted': {
          const evt = event as Record<string, unknown>;
          return { ...base, taskIteration: { current: evt.iteration as number, max: evt.max_iterations as number }, taskSummary: (evt.task_summary as string) ?? state.taskSummary };
        }
        case 'TaskStateUpdated': {
          const evt = event as Record<string, unknown>;
          return { ...base, taskSummary: (evt.task_summary as string) ?? state.taskSummary, taskGoalComplete: (evt.goal_complete as boolean) ?? false };
        }

        /* Parser/Output model events — track but minimal state */
        case 'ParserModelResponseStarted':
        case 'ParserModelResponseCompleted':
        case 'OutputModelResponseStarted':
        case 'OutputModelResponseCompleted':
          return base;

        /* Custom event — store in event log */
        case 'CustomEvent':
          return base;

        default:
          return base;
      }
    });
  },

  reset: () => set(initialState),
}));
