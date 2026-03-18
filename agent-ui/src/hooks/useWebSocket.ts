/**
 * useWebSocket — low-level WebSocket lifecycle hook.
 * Provides connect/disconnect for the workflow WebSocket.
 * For most use cases, prefer useWorkflowRun which wraps this.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { WorkflowWebSocket } from '../events/websocket';
import type { WSConnectionStatus, WSEventHandler, WSStatusHandler } from '../events/websocket';

interface UseWebSocketReturn {
  connect: () => void;
  disconnect: () => void;
  send: (params: { action: string; [key: string]: unknown }) => void;
  connectionStatus: WSConnectionStatus;
}

export function useWebSocket(
  onEvent: WSEventHandler,
  options?: { autoConnect?: boolean },
): UseWebSocketReturn {
  const [connectionStatus, setConnectionStatus] = useState<WSConnectionStatus>('disconnected');
  const wsRef = useRef<WorkflowWebSocket | null>(null);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  const statusHandler: WSStatusHandler = useCallback((status) => {
    setConnectionStatus(status);
  }, []);

  const connect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.disconnect();
    }
    wsRef.current = new WorkflowWebSocket(
      (data) => onEventRef.current(data),
      statusHandler,
    );
    wsRef.current.connect();
  }, [statusHandler]);

  const disconnect = useCallback(() => {
    wsRef.current?.disconnect();
    wsRef.current = null;
  }, []);

  const send = useCallback((params: { action: string; [key: string]: unknown }) => {
    // Access internal ws — for advanced usage
    if (wsRef.current) {
      (wsRef.current as unknown as { send: (data: Record<string, unknown>) => void }).send(params);
    }
  }, []);

  useEffect(() => {
    if (options?.autoConnect) {
      connect();
    }
    return () => {
      disconnect();
    };
  }, [options?.autoConnect, connect, disconnect]);

  return { connect, disconnect, send, connectionStatus };
}
