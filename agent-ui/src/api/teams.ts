/**
 * Team API — CRUD + run + continue + cancel
 */

import type { TeamResponse } from '../types/team';
import type { TeamRunSchema } from '../types/run';
import type { PaginatedResponse } from '../types/common';
import { get, post, postStream } from './client';

export function fetchTeams(): Promise<TeamResponse[]> {
  return get<TeamResponse[]>('/teams');
}

export function fetchTeam(teamId: string): Promise<TeamResponse> {
  return get<TeamResponse>(`/teams/${teamId}`);
}

/** Start a team run (streaming). Returns raw Response for SSE parsing. */
export function createTeamRun(params: {
  teamId: string;
  message: string;
  sessionId?: string;
  userId?: string;
  stream?: boolean;
  monitor?: boolean;
  files?: File[];
}): Promise<Response> {
  const fd = new FormData();
  fd.append('message', params.message);
  fd.append('stream', String(params.stream ?? true));
  if (params.monitor != null) fd.append('monitor', String(params.monitor));
  if (params.sessionId) fd.append('session_id', params.sessionId);
  if (params.userId) fd.append('user_id', params.userId);
  if (params.files) {
    for (const file of params.files) {
      fd.append('files', file);
    }
  }
  return postStream(`/teams/${params.teamId}/runs`, fd);
}

/** Cancel a running team run */
export function cancelTeamRun(teamId: string, runId: string): Promise<void> {
  return post<void>(`/teams/${teamId}/run/${runId}/cancel`);
}

/** Continue a paused team run */
export function continueTeamRun(params: {
  teamId: string;
  runId: string;
  tools: Array<Record<string, unknown>>;
  sessionId?: string;
}): Promise<Response> {
  const fd = new FormData();
  fd.append('tools', JSON.stringify(params.tools));
  if (params.sessionId) fd.append('session_id', params.sessionId);
  return postStream(`/teams/${params.teamId}/run/${params.runId}/continue`, fd);
}

/** Get a specific team run */
export function fetchTeamRun(teamId: string, runId: string, sessionId?: string): Promise<TeamRunSchema> {
  const qs = sessionId ? `?session_id=${sessionId}` : '';
  return get<TeamRunSchema>(`/teams/${teamId}/run/${runId}${qs}`);
}

/** List team runs */
export function fetchTeamRuns(teamId: string, sessionId?: string, status?: string): Promise<PaginatedResponse<TeamRunSchema>> {
  const params = new URLSearchParams();
  if (sessionId) params.set('session_id', sessionId);
  if (status) params.set('status', status);
  const qs = params.toString() ? `?${params.toString()}` : '';
  return get<PaginatedResponse<TeamRunSchema>>(`/teams/${teamId}/runs${qs}`);
}
