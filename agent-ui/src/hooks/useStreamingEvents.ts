/**
 * useStreamingEvents — selector hooks into the run store for
 * components that want to subscribe to specific streaming data.
 */

import { useRunStore } from '../stores/useRunStore';
import type { RunStatus } from '../types/run';

/** Current run status */
export function useRunStatus(): RunStatus | null {
  return useRunStore((s) => s.status);
}

/** Accumulated streaming content */
export function useStreamContent(): string {
  return useRunStore((s) => s.content);
}

/** Accumulated reasoning content */
export function useReasoningContent(): string {
  return useRunStore((s) => s.reasoningContent);
}

/** Whether the run is actively streaming */
export function useIsStreaming(): boolean {
  return useRunStore((s) => s.isStreaming);
}

/** Active tool calls with their statuses */
export function useToolCalls() {
  return useRunStore((s) => s.toolCalls);
}

/** Raw event log for the current run */
export function useRunEvents() {
  return useRunStore((s) => s.events);
}

/** Model request tracking (token counts) */
export function useModelRequests() {
  return useRunStore((s) => s.modelRequests);
}

/** Run error info */
export function useRunError() {
  return useRunStore((s) => ({ error: s.error, errorType: s.errorType }));
}

/** Run metrics */
export function useRunMetrics() {
  return useRunStore((s) => s.metrics);
}

/** Task iteration info (team tasks mode) */
export function useTaskIteration() {
  return useRunStore((s) => ({
    iteration: s.taskIteration,
    summary: s.taskSummary,
    goalComplete: s.taskGoalComplete,
  }));
}

/** Hook execution status */
export function useActiveHooks() {
  return useRunStore((s) => s.activeHooks);
}

/** Memory update status */
export function useMemoryUpdate() {
  return useRunStore((s) => ({
    status: s.memoryUpdateStatus,
    memories: s.updatedMemories,
  }));
}

/** Session summary status */
export function useSessionSummary() {
  return useRunStore((s) => ({
    status: s.sessionSummaryStatus,
    summary: s.sessionSummary,
  }));
}
