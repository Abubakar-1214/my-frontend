/**
 * WebSocket manager for real-time workflow events.
 * Handles connect, authenticate, ping/pong, and event dispatch.
 */

import { WS_BASE_URL } from '../config';
import { useAuthStore } from '../stores/useAuthStore';

export type WSEventHandler = (data: Record<string, unknown>) => void;
export type WSStatusHandler = (status: WSConnectionStatus) => void;

export type WSConnectionStatus = 'connecting' | 'connected' | 'authenticated' | 'disconnected' | 'error';

export class WorkflowWebSocket {
  private ws: WebSocket | null = null;
  private pingInterval: ReturnType<typeof setInterval> | null = null;
  private onEvent: WSEventHandler;
  private onStatusChange: WSStatusHandler;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  constructor(onEvent: WSEventHandler, onStatusChange: WSStatusHandler) {
    this.onEvent = onEvent;
    this.onStatusChange = onStatusChange;
  }

  /** Connect to the workflow WebSocket endpoint */
  connect(): void {
    const url = `${WS_BASE_URL}/workflows/ws`;
    this.onStatusChange('connecting');

    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      this.onStatusChange('connected');
      this.reconnectAttempts = 0;
      this.authenticate();
      this.startPing();
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as Record<string, unknown>;
        const eventType = data.event as string;

        if (eventType === 'auth_success') {
          this.onStatusChange('authenticated');
        } else if (eventType === 'auth_error' || eventType === 'auth_required') {
          this.onStatusChange('error');
        } else if (eventType === 'pong') {
          // Ping/pong acknowledged
        } else {
          this.onEvent(data);
        }
      } catch {
        console.warn('[WebSocket] Failed to parse message:', event.data);
      }
    };

    this.ws.onclose = () => {
      this.onStatusChange('disconnected');
      this.stopPing();
      this.attemptReconnect();
    };

    this.ws.onerror = () => {
      this.onStatusChange('error');
    };
  }

  /** Send authentication message */
  private authenticate(): void {
    const { bearerToken, apiKey } = useAuthStore.getState();
    const token = bearerToken ?? apiKey ?? '';
    this.send({ action: 'authenticate', token });
  }

  /** Start a workflow via WebSocket */
  startWorkflow(params: {
    workflowId: string;
    message?: string;
    sessionId?: string;
    userId?: string;
  }): void {
    this.send({
      action: 'start-workflow',
      workflow_id: params.workflowId,
      message: params.message ?? '',
      session_id: params.sessionId,
      user_id: params.userId,
    });
  }

  /** Reconnect to an existing workflow run */
  reconnect(params: {
    workflowId: string;
    runId: string;
    sessionId?: string;
  }): void {
    this.send({
      action: 'reconnect',
      workflow_id: params.workflowId,
      run_id: params.runId,
      session_id: params.sessionId,
    });
  }

  /** Send a message to the WebSocket */
  private send(data: Record<string, unknown>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  /** Start ping interval */
  private startPing(): void {
    this.pingInterval = setInterval(() => {
      this.send({ action: 'ping' });
    }, 30000);
  }

  /** Stop ping interval */
  private stopPing(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  /** Attempt to reconnect on disconnect */
  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      setTimeout(() => this.connect(), delay);
    }
  }

  /** Disconnect and clean up */
  disconnect(): void {
    this.stopPing();
    this.maxReconnectAttempts = 0; // Prevent auto-reconnect
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
