/**
 * useTeamRun — orchestrates team run lifecycle:
 * start → SSE stream → dispatch events → handle pause/complete/error
 */

import { useCallback, useRef, useState } from 'react';
import { createTeamRun, cancelTeamRun, continueTeamRun } from '../api/teams';
import { parseSSEStream } from '../events/sse';
import { dispatchRunEvent, isTerminalEvent, isPauseEvent } from '../events/eventDispatcher';
import { useRunStore } from '../stores/useRunStore';
import type { ContinueRunToolPayload } from '../types/hitl';

interface UseTeamRunReturn {
  startRun: (params: {
    teamId: string;
    message: string;
    sessionId?: string;
    userId?: string;
    monitor?: boolean;
    files?: File[];
  }) => Promise<void>;
  cancelRun: () => Promise<void>;
  continueRun: (tools: ContinueRunToolPayload[]) => Promise<void>;
  isRunning: boolean;
  error: string | null;
}

export function useTeamRun(): UseTeamRunReturn {
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const runParamsRef = useRef<{ teamId: string; runId: string; sessionId?: string } | null>(null);

  const processStream = useCallback(async (response: Response) => {
    for await (const event of parseSSEStream(response)) {
      dispatchRunEvent(event);

      if (event.run_id && runParamsRef.current) {
        runParamsRef.current.runId = event.run_id;
      }

      if (isTerminalEvent(event.event) || isPauseEvent(event.event)) {
        setIsRunning(false);
        break;
      }
    }
    setIsRunning(false);
  }, []);

  const startRun = useCallback(async (params: {
    teamId: string;
    message: string;
    sessionId?: string;
    userId?: string;
    monitor?: boolean;
    files?: File[];
  }) => {
    setError(null);
    setIsRunning(true);
    abortRef.current = new AbortController();

    const sessionId = params.sessionId ?? crypto.randomUUID();
    const runId = crypto.randomUUID();

    runParamsRef.current = { teamId: params.teamId, runId, sessionId };

    useRunStore.getState().startRun({
      runId,
      sessionId,
      teamId: params.teamId,
    });

    try {
      const response = await createTeamRun({
        teamId: params.teamId,
        message: params.message,
        sessionId,
        userId: params.userId,
        stream: true,
        monitor: params.monitor,
        files: params.files,
      });

      await processStream(response);
    } catch (e) {
      const msg = (e as Error).message;
      setError(msg);
      setIsRunning(false);
      useRunStore.getState().handleEvent({
        event: 'RunError',
        content: msg,
        error_type: 'ClientError',
        run_id: runId,
      });
    }
  }, [processStream]);

  const cancelRun = useCallback(async () => {
    if (!runParamsRef.current) return;
    const { teamId, runId } = runParamsRef.current;
    try {
      await cancelTeamRun(teamId, runId);
      abortRef.current?.abort();
      setIsRunning(false);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  const continueRun = useCallback(async (tools: ContinueRunToolPayload[]) => {
    if (!runParamsRef.current) return;
    const { teamId, runId, sessionId } = runParamsRef.current;

    setError(null);
    setIsRunning(true);

    try {
      const response = await continueTeamRun({
        teamId,
        runId,
        tools: tools as unknown as Array<Record<string, unknown>>,
        sessionId,
      });

      await processStream(response);
    } catch (e) {
      setError((e as Error).message);
      setIsRunning(false);
    }
  }, [processStream]);

  return { startRun, cancelRun, continueRun, isRunning, error };
}
