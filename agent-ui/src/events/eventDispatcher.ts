/**
 * Central event dispatcher.
 * Routes ALL streaming events (agent + team) to the appropriate store actions.
 */

import type { RunEventData } from '../types/events';
import { useRunStore } from '../stores/useRunStore';

/**
 * Dispatch a single SSE event to the run store.
 * The run store handles ALL event types and updates its state accordingly.
 */
export function dispatchRunEvent(event: RunEventData): void {
  const store = useRunStore.getState();
  store.handleEvent(event);
}

/**
 * Normalize an event name from either agent or team prefix.
 * E.g., "TeamRunStarted" → "RunStarted", "RunStarted" → "RunStarted"
 */
export function normalizeEventName(eventName: string): string {
  if (eventName.startsWith('Team')) {
    return eventName.replace(/^Team/, '');
  }
  return eventName;
}

/**
 * Check if this is a terminal event (run is done).
 */
export function isTerminalEvent(eventName: string): boolean {
  const normalized = normalizeEventName(eventName);
  return ['RunCompleted', 'RunError', 'RunCancelled'].includes(normalized);
}

/**
 * Check if this is a pause event (HITL required).
 */
export function isPauseEvent(eventName: string): boolean {
  const normalized = normalizeEventName(eventName);
  return normalized === 'RunPaused';
}
