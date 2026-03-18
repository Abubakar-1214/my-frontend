/**
 * useWorkflowRun — orchestrates workflow execution via WebSocket.
 * connect → authenticate → start-workflow → receive events → dispatch
 */

import { useCallback, useRef, useState } from 'react';
import { WorkflowWebSocket } from '../events/websocket';
import type { WSConnectionStatus } from '../events/websocket';
import { dispatchRunEvent } from '../events/eventDispatcher';
import { useRunStore } from '../stores/useRunStore';
import type { RunEventData } from '../types/events';

interface UseWorkflowRunReturn {
  startRun: (params: {
    workflowId: string;
    message?: string;
    sessionId?: string;
    userId?: string;
  }) => void;
  reconnect: (params: {
    workflowId: string;
    runId: string;
    sessionId?: string;
  }) => void;
  disconnect: () => void;
  connectionStatus: WSConnectionStatus;
  isRunning: boolean;
  error: string | null;
}

export function useWorkflowRun(): UseWorkflowRunReturn {
  const [connectionStatus, setConnectionStatus] = useState<WSConnectionStatus>('disconnected');
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WorkflowWebSocket | null>(null);

  const handleEvent = useCallback((data: Record<string, unknown>) => {
    const event = data as RunEventData;
    dispatchRunEvent(event);

    const eventName = event.event;
    if (['RunCompleted', 'TeamRunCompleted', 'RunError', 'TeamRunError', 'RunCancelled', 'TeamRunCancelled'].includes(eventName)) {
      setIsRunning(false);
    }
  }, []);

  const handleStatusChange = useCallback((status: WSConnectionStatus) => {
    setConnectionStatus(status);
    if (status === 'error') {
      setError('WebSocket connection error');
      setIsRunning(false);
    }
    if (status === 'disconnected') {
      setIsRunning(false);
    }
  }, []);

  const ensureConnection = useCallback(() => {
    if (!wsRef.current) {
      wsRef.current = new WorkflowWebSocket(handleEvent, handleStatusChange);
    }
    if (connectionStatus === 'disconnected' || connectionStatus === 'error') {
      wsRef.current.connect();
    }
  }, [connectionStatus, handleEvent, handleStatusChange]);

  const startRun = useCallback((params: {
    workflowId: string;
    message?: string;
    sessionId?: string;
    userId?: string;
  }) => {
    setError(null);
    setIsRunning(true);
    ensureConnection();

    const sessionId = params.sessionId ?? crypto.randomUUID();
    const runId = crypto.randomUUID();

    useRunStore.getState().startRun({
      runId,
      sessionId,
    });

    // Wait for authentication before starting the workflow
    const checkAuth = setInterval(() => {
      if (connectionStatus === 'authenticated' || wsRef.current) {
        clearInterval(checkAuth);
        wsRef.current?.startWorkflow({
          workflowId: params.workflowId,
          message: params.message,
          sessionId,
          userId: params.userId,
        });
      }
    }, 100);

    // Timeout after 10 seconds
    setTimeout(() => {
      clearInterval(checkAuth);
    }, 10000);
  }, [ensureConnection, connectionStatus]);

  const reconnect = useCallback((params: {
    workflowId: string;
    runId: string;
    sessionId?: string;
  }) => {
    setError(null);
    setIsRunning(true);
    ensureConnection();

    wsRef.current?.reconnect({
      workflowId: params.workflowId,
      runId: params.runId,
      sessionId: params.sessionId,
    });
  }, [ensureConnection]);

  const disconnect = useCallback(() => {
    wsRef.current?.disconnect();
    wsRef.current = null;
    setIsRunning(false);
    setConnectionStatus('disconnected');
  }, []);

  return { startRun, reconnect, disconnect, connectionStatus, isRunning, error };
}
