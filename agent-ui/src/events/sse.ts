/**
 * SSE (Server-Sent Events) parser.
 * Reads a ReadableStream from fetch and yields parsed event objects.
 */

import type { RunEventData } from '../types/events';

/**
 * Parse an SSE text/event-stream Response into individual event objects.
 * Yields one RunEventData per SSE "event: ...\ndata: ...\n\n" block.
 */
export async function* parseSSEStream(response: Response): AsyncGenerator<RunEventData> {
  const reader = response.body?.getReader();
  if (!reader) return;

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');

      // Keep the last incomplete line in the buffer
      buffer = lines.pop() ?? '';

      let currentEvent = '';
      let currentData = '';

      for (const line of lines) {
        if (line.startsWith('event:')) {
          currentEvent = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          currentData += line.slice(5).trim();
        } else if (line === '') {
          // End of SSE message block
          if (currentData) {
            try {
              const parsed = JSON.parse(currentData) as RunEventData;
              // If the event name wasn't in the data, set it from the SSE event field
              if (!parsed.event && currentEvent) {
                (parsed as Record<string, unknown>).event = currentEvent;
              }
              yield parsed;
            } catch {
              // Skip malformed JSON
              console.warn('[SSE] Failed to parse event data:', currentData.substring(0, 200));
            }
          }
          currentEvent = '';
          currentData = '';
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Create an AbortController-backed SSE connection.
 * Returns both the async generator and the abort function.
 */
export function createSSEConnection(response: Response): {
  events: AsyncGenerator<RunEventData>;
  abort: () => void;
} {
  const controller = new AbortController();
  const events = parseSSEStream(response);

  return {
    events,
    abort: () => {
      controller.abort();
    },
  };
}
