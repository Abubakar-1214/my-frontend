/**
 * Session API — full CRUD + runs / history
 */

import type { SessionSchema, CreateSessionRequest, UpdateSessionRequest, DeleteSessionRequest, SessionType, AgentSessionDetail, TeamSessionDetail, WorkflowSessionDetail } from '../types/session';
import type { RunSchema, TeamRunSchema, WorkflowRunSchema } from '../types/run';
import type { PaginatedResponse, SortOrder } from '../types/common';
import { get, post, put, del } from './client';

/** List sessions (paginated) */
export function fetchSessions(params: {
  session_type: SessionType;
  db_id?: string;
  page?: number;
  limit?: number;
  sort?: SortOrder;
  user_id?: string;
  component_id?: string;
  name?: string;
}): Promise<PaginatedResponse<SessionSchema>> {
  const qs = new URLSearchParams();
  qs.set('session_type', params.session_type);
  if (params.db_id) qs.set('db_id', params.db_id);
  if (params.page != null) qs.set('page', String(params.page));
  if (params.limit != null) qs.set('limit', String(params.limit));
  if (params.sort) qs.set('sort', params.sort);
  if (params.user_id) qs.set('user_id', params.user_id);
  if (params.component_id) qs.set('component_id', params.component_id);
  if (params.name) qs.set('name', params.name);
  return get<PaginatedResponse<SessionSchema>>(`/sessions?${qs.toString()}`);
}

/** Create a new session */
export function createSession(body: CreateSessionRequest): Promise<SessionSchema> {
  return post<SessionSchema>('/sessions', body);
}

/** Get session detail */
export function fetchSession(sessionId: string, params?: {
  session_type?: SessionType;
  db_id?: string;
}): Promise<AgentSessionDetail | TeamSessionDetail | WorkflowSessionDetail> {
  const qs = new URLSearchParams();
  if (params?.session_type) qs.set('session_type', params.session_type);
  if (params?.db_id) qs.set('db_id', params.db_id);
  const qsStr = qs.toString() ? `?${qs.toString()}` : '';
  return get(`/sessions/${sessionId}${qsStr}`);
}

/** Get runs within a session (chat history) */
export function fetchSessionRuns(sessionId: string, params?: {
  session_type?: SessionType;
  db_id?: string;
  page?: number;
  limit?: number;
  sort?: SortOrder;
}): Promise<PaginatedResponse<RunSchema | TeamRunSchema | WorkflowRunSchema>> {
  const qs = new URLSearchParams();
  if (params?.session_type) qs.set('session_type', params.session_type);
  if (params?.db_id) qs.set('db_id', params.db_id);
  if (params?.page != null) qs.set('page', String(params.page));
  if (params?.limit != null) qs.set('limit', String(params.limit));
  if (params?.sort) qs.set('sort', params.sort);
  return get(`/sessions/${sessionId}/runs?${qs.toString()}`);
}

/** Get a specific run within a session */
export function fetchSessionRun(sessionId: string, runId: string, params?: {
  session_type?: SessionType;
  db_id?: string;
}): Promise<RunSchema | TeamRunSchema | WorkflowRunSchema> {
  const qs = new URLSearchParams();
  if (params?.session_type) qs.set('session_type', params.session_type);
  if (params?.db_id) qs.set('db_id', params.db_id);
  const qsStr = qs.toString() ? `?${qs.toString()}` : '';
  return get(`/sessions/${sessionId}/runs/${runId}${qsStr}`);
}

/** Delete a session */
export function deleteSession(sessionId: string, params?: {
  session_type?: SessionType;
  db_id?: string;
}): Promise<void> {
  const qs = new URLSearchParams();
  if (params?.session_type) qs.set('session_type', params.session_type);
  if (params?.db_id) qs.set('db_id', params.db_id);
  const qsStr = qs.toString() ? `?${qs.toString()}` : '';
  return del<void>(`/sessions/${sessionId}${qsStr}`);
}

/** Bulk delete sessions */
export function deleteSessions(body: DeleteSessionRequest): Promise<void> {
  return del<void>('/sessions', body);
}

/** Rename a session */
export function renameSession(sessionId: string, sessionName: string, params?: {
  session_type?: SessionType;
  db_id?: string;
}): Promise<SessionSchema> {
  const qs = new URLSearchParams();
  if (params?.session_type) qs.set('session_type', params.session_type);
  if (params?.db_id) qs.set('db_id', params.db_id);
  const qsStr = qs.toString() ? `?${qs.toString()}` : '';
  return put<SessionSchema>(`/sessions/${sessionId}/rename${qsStr}`, { session_name: sessionName });
}

/** Update a session */
export function updateSession(sessionId: string, body: UpdateSessionRequest, params?: {
  session_type?: SessionType;
  db_id?: string;
}): Promise<SessionSchema> {
  const qs = new URLSearchParams();
  if (params?.session_type) qs.set('session_type', params.session_type);
  if (params?.db_id) qs.set('db_id', params.db_id);
  const qsStr = qs.toString() ? `?${qs.toString()}` : '';
  return put<SessionSchema>(`/sessions/${sessionId}${qsStr}`, body);
}
