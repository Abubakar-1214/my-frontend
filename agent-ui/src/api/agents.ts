/**
 * Agent API — CRUD + run + continue + cancel
 */

import type { AgentResponse } from '../types/agent';
import type { RunSchema } from '../types/run';
import type { PaginatedResponse } from '../types/common';
import { get, post, postStream } from './client';

export function fetchAgents(): Promise<AgentResponse[]> {
  return get<AgentResponse[]>('/agents');
}

export function fetchAgent(agentId: string): Promise<AgentResponse> {
  return get<AgentResponse>(`/agents/${agentId}`);
}

/** Start an agent run (streaming). Returns raw Response for SSE parsing. */
export function createAgentRun(params: {
  agentId: string;
  message: string;
  sessionId?: string;
  userId?: string;
  stream?: boolean;
  files?: File[];
  version?: string;
}): Promise<Response> {
  const fd = new FormData();
  fd.append('message', params.message);
  fd.append('stream', String(params.stream ?? true));
  if (params.sessionId) fd.append('session_id', params.sessionId);
  if (params.userId) fd.append('user_id', params.userId);
  if (params.version) fd.append('version', params.version);
  if (params.files) {
    for (const file of params.files) {
      fd.append('files', file);
    }
  }
  return postStream(`/agents/${params.agentId}/runs`, fd);
}

/** Cancel a running agent run */
export function cancelAgentRun(agentId: string, runId: string): Promise<void> {
  return post<void>(`/agents/${agentId}/run/${runId}/cancel`);
}

/** Continue a paused agent run (after HITL) */
export function continueAgentRun(params: {
  agentId: string;
  runId: string;
  tools: Array<Record<string, unknown>>;
  sessionId?: string;
}): Promise<Response> {
  const fd = new FormData();
  fd.append('tools', JSON.stringify(params.tools));
  if (params.sessionId) fd.append('session_id', params.sessionId);
  return postStream(`/agents/${params.agentId}/run/${params.runId}/continue`, fd);
}

/** Get a specific agent run */
export function fetchAgentRun(agentId: string, runId: string, sessionId?: string): Promise<RunSchema> {
  const qs = sessionId ? `?session_id=${sessionId}` : '';
  return get<RunSchema>(`/agents/${agentId}/run/${runId}${qs}`);
}

/** List agent runs */
export function fetchAgentRuns(agentId: string, sessionId?: string, status?: string): Promise<PaginatedResponse<RunSchema>> {
  const params = new URLSearchParams();
  if (sessionId) params.set('session_id', sessionId);
  if (status) params.set('status', status);
  const qs = params.toString() ? `?${params.toString()}` : '';
  return get<PaginatedResponse<RunSchema>>(`/agents/${agentId}/runs${qs}`);
}
