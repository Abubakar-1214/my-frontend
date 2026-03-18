/**
 * useHITL — Human-in-the-Loop hook.
 * Provides actions to resolve HITL requirements (confirm/reject/user-input/feedback/external).
 * Works with both agent and team runs.
 */

import { useCallback, useMemo } from 'react';
import { useRunStore } from '../stores/useRunStore';
import type { ContinueRunToolPayload } from '../types/hitl';
import type { ToolExecution, RunRequirement } from '../types/hitl';

interface UseHITLReturn {
  /** Whether the current run is paused and waiting for human input */
  isPaused: boolean;
  /** Tools that need human interaction */
  pausedTools: ToolExecution[];
  /** Run requirements (wraps tool executions) */
  requirements: RunRequirement[];

  /** Confirm a tool call */
  confirm: (toolCallId: string, note?: string) => ContinueRunToolPayload;
  /** Reject a tool call */
  reject: (toolCallId: string, note?: string) => ContinueRunToolPayload;
  /** Provide user input for a tool call */
  provideInput: (toolCallId: string, values: Record<string, unknown>) => ContinueRunToolPayload;
  /** Provide user feedback selections */
  provideFeedback: (toolCallId: string, selections: Record<string, string[]>) => ContinueRunToolPayload;
  /** Provide external execution result */
  provideExternalResult: (toolCallId: string, result: string) => ContinueRunToolPayload;

  /** Build a complete tools payload from multiple resolved requirements */
  buildContinuePayload: (resolutions: ContinueRunToolPayload[]) => ContinueRunToolPayload[];
}

export function useHITL(): UseHITLReturn {
  const isPaused = useRunStore((s) => s.isPaused);
  const pausedTools = useRunStore((s) => s.pausedTools);
  const requirements = useRunStore((s) => s.requirements);

  const confirm = useCallback((toolCallId: string, note?: string): ContinueRunToolPayload => ({
    tool_call_id: toolCallId,
    confirmed: true,
    confirmation_note: note,
  }), []);

  const reject = useCallback((toolCallId: string, note?: string): ContinueRunToolPayload => ({
    tool_call_id: toolCallId,
    confirmed: false,
    confirmation_note: note,
  }), []);

  const provideInput = useCallback((toolCallId: string, values: Record<string, unknown>): ContinueRunToolPayload => ({
    tool_call_id: toolCallId,
    confirmed: true,
    user_input_values: values,
  }), []);

  const provideFeedback = useCallback((toolCallId: string, selections: Record<string, string[]>): ContinueRunToolPayload => ({
    tool_call_id: toolCallId,
    confirmed: true,
    user_feedback_selections: selections,
  }), []);

  const provideExternalResult = useCallback((toolCallId: string, result: string): ContinueRunToolPayload => ({
    tool_call_id: toolCallId,
    confirmed: true,
    external_execution_result: result,
  }), []);

  const buildContinuePayload = useCallback((resolutions: ContinueRunToolPayload[]): ContinueRunToolPayload[] => {
    return resolutions;
  }, []);

  return useMemo(() => ({
    isPaused,
    pausedTools,
    requirements,
    confirm,
    reject,
    provideInput,
    provideFeedback,
    provideExternalResult,
    buildContinuePayload,
  }), [isPaused, pausedTools, requirements, confirm, reject, provideInput, provideFeedback, provideExternalResult, buildContinuePayload]);
}
