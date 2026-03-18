/**
 * Schedule API — CRUD + enable/disable/trigger + runs
 */

import type { ScheduleCreate, ScheduleUpdate, ScheduleResponse, ScheduleStateResponse, ScheduleRunResponse } from '../types/schedule';
import type { PaginatedResponse } from '../types/common';
import { get, post, put, del } from './client';

export function fetchSchedules(params?: { enabled?: boolean; limit?: number; page?: number }): Promise<PaginatedResponse<ScheduleResponse>> {
  const qs = new URLSearchParams();
  if (params?.enabled != null) qs.set('enabled', String(params.enabled));
  if (params?.limit != null) qs.set('limit', String(params.limit));
  if (params?.page != null) qs.set('page', String(params.page));
  return get<PaginatedResponse<ScheduleResponse>>(`/schedules?${qs.toString()}`);
}

export function createSchedule(body: ScheduleCreate): Promise<ScheduleResponse> {
  return post<ScheduleResponse>('/schedules', body);
}

export function fetchSchedule(scheduleId: string): Promise<ScheduleResponse> {
  return get<ScheduleResponse>(`/schedules/${scheduleId}`);
}

export function updateSchedule(scheduleId: string, body: ScheduleUpdate): Promise<ScheduleResponse> {
  return put<ScheduleResponse>(`/schedules/${scheduleId}`, body);
}

export function deleteSchedule(scheduleId: string): Promise<void> {
  return del<void>(`/schedules/${scheduleId}`);
}

export function enableSchedule(scheduleId: string): Promise<ScheduleStateResponse> {
  return post<ScheduleStateResponse>(`/schedules/${scheduleId}/enable`);
}

export function disableSchedule(scheduleId: string): Promise<ScheduleStateResponse> {
  return post<ScheduleStateResponse>(`/schedules/${scheduleId}/disable`);
}

export function triggerSchedule(scheduleId: string): Promise<ScheduleRunResponse> {
  return post<ScheduleRunResponse>(`/schedules/${scheduleId}/trigger`);
}

export function fetchScheduleRuns(scheduleId: string, params?: { limit?: number; page?: number }): Promise<PaginatedResponse<ScheduleRunResponse>> {
  const qs = new URLSearchParams();
  if (params?.limit != null) qs.set('limit', String(params.limit));
  if (params?.page != null) qs.set('page', String(params.page));
  return get<PaginatedResponse<ScheduleRunResponse>>(`/schedules/${scheduleId}/runs?${qs.toString()}`);
}

export function fetchScheduleRun(scheduleId: string, runId: string): Promise<ScheduleRunResponse> {
  return get<ScheduleRunResponse>(`/schedules/${scheduleId}/runs/${runId}`);
}
