/**
 * Memory API — CRUD + topics, stats, optimize
 */

import type { UserMemory, UserMemoryCreate, DeleteMemoriesRequest, UserStats, OptimizeMemoriesRequest, OptimizeMemoriesResponse } from '../types/memory';
import type { PaginatedResponse, SortOrder } from '../types/common';
import { get, post, put, del } from './client';

/** Create a new memory */
export function createMemory(body: UserMemoryCreate, params?: { db_id?: string; table?: string }): Promise<UserMemory> {
  const qs = new URLSearchParams();
  if (params?.db_id) qs.set('db_id', params.db_id);
  if (params?.table) qs.set('table', params.table);
  const qsStr = qs.toString() ? `?${qs.toString()}` : '';
  return post<UserMemory>(`/memories${qsStr}`, body);
}

/** List memories (paginated) */
export function fetchMemories(params?: {
  user_id?: string;
  agent_id?: string;
  team_id?: string;
  topic?: string;
  db_id?: string;
  table?: string;
  page?: number;
  limit?: number;
  sort?: SortOrder;
}): Promise<PaginatedResponse<UserMemory>> {
  const qs = new URLSearchParams();
  if (params?.user_id) qs.set('user_id', params.user_id);
  if (params?.agent_id) qs.set('agent_id', params.agent_id);
  if (params?.team_id) qs.set('team_id', params.team_id);
  if (params?.topic) qs.set('topic', params.topic);
  if (params?.db_id) qs.set('db_id', params.db_id);
  if (params?.table) qs.set('table', params.table);
  if (params?.page != null) qs.set('page', String(params.page));
  if (params?.limit != null) qs.set('limit', String(params.limit));
  if (params?.sort) qs.set('sort', params.sort);
  return get<PaginatedResponse<UserMemory>>(`/memories?${qs.toString()}`);
}

/** Get a single memory */
export function fetchMemory(memoryId: string, params?: { db_id?: string }): Promise<UserMemory> {
  const qs = params?.db_id ? `?db_id=${params.db_id}` : '';
  return get<UserMemory>(`/memories/${memoryId}${qs}`);
}

/** Update a memory */
export function updateMemory(memoryId: string, body: { memory: string; topics?: string[] }, params?: { db_id?: string }): Promise<UserMemory> {
  const qs = params?.db_id ? `?db_id=${params.db_id}` : '';
  return put<UserMemory>(`/memories/${memoryId}${qs}`, body);
}

/** Delete a single memory */
export function deleteMemory(memoryId: string, params?: { db_id?: string; user_id?: string }): Promise<void> {
  const qs = new URLSearchParams();
  if (params?.db_id) qs.set('db_id', params.db_id);
  if (params?.user_id) qs.set('user_id', params.user_id);
  const qsStr = qs.toString() ? `?${qs.toString()}` : '';
  return del<void>(`/memories/${memoryId}${qsStr}`);
}

/** Bulk delete memories */
export function deleteMemories(body: DeleteMemoriesRequest, params?: { db_id?: string }): Promise<void> {
  const qs = params?.db_id ? `?db_id=${params.db_id}` : '';
  return del<void>(`/memories${qs}`, body);
}

/** Get topic categories */
export function fetchMemoryTopics(params?: { user_id?: string; db_id?: string }): Promise<string[]> {
  const qs = new URLSearchParams();
  if (params?.user_id) qs.set('user_id', params.user_id);
  if (params?.db_id) qs.set('db_id', params.db_id);
  return get<string[]>(`/memories/topics?${qs.toString()}`);
}

/** Get user memory statistics */
export function fetchMemoryStats(params?: { user_id?: string; db_id?: string }): Promise<UserStats[]> {
  const qs = new URLSearchParams();
  if (params?.user_id) qs.set('user_id', params.user_id);
  if (params?.db_id) qs.set('db_id', params.db_id);
  return get<UserStats[]>(`/memories/stats?${qs.toString()}`);
}

/** Optimize memories */
export function optimizeMemories(body: OptimizeMemoriesRequest, params?: { db_id?: string }): Promise<OptimizeMemoriesResponse> {
  const qs = params?.db_id ? `?db_id=${params.db_id}` : '';
  return post<OptimizeMemoriesResponse>(`/memories/optimize${qs}`, body);
}
