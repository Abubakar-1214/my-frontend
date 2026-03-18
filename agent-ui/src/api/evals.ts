/**
 * Eval API — CRUD + run evaluations
 */

import type { EvalSchema, EvalRunInput, UpdateEvalRunRequest } from '../types/eval';
import type { PaginatedResponse, SortOrder } from '../types/common';
import { get, post, put, del } from './client';

export function fetchEvalRuns(params?: {
  agent_id?: string;
  team_id?: string;
  workflow_id?: string;
  model_id?: string;
  eval_type?: string;
  db_id?: string;
  page?: number;
  limit?: number;
  sort?: SortOrder;
}): Promise<PaginatedResponse<EvalSchema>> {
  const qs = new URLSearchParams();
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v != null) qs.set(k, String(v));
    }
  }
  return get<PaginatedResponse<EvalSchema>>(`/eval-runs?${qs.toString()}`);
}

export function fetchEvalRun(evalRunId: string, params?: { db_id?: string }): Promise<EvalSchema> {
  const qs = params?.db_id ? `?db_id=${params.db_id}` : '';
  return get<EvalSchema>(`/eval-runs/${evalRunId}${qs}`);
}

export function createEvalRun(body: EvalRunInput, params?: { db_id?: string }): Promise<EvalSchema> {
  const qs = params?.db_id ? `?db_id=${params.db_id}` : '';
  return post<EvalSchema>(`/eval-runs${qs}`, body);
}

export function updateEvalRun(evalRunId: string, body: UpdateEvalRunRequest, params?: { db_id?: string }): Promise<EvalSchema> {
  const qs = params?.db_id ? `?db_id=${params.db_id}` : '';
  return put<EvalSchema>(`/eval-runs/${evalRunId}${qs}`, body);
}

export function deleteEvalRuns(body: { eval_run_ids: string[] }, params?: { db_id?: string }): Promise<void> {
  const qs = params?.db_id ? `?db_id=${params.db_id}` : '';
  return del<void>(`/eval-runs${qs}`, body);
}
