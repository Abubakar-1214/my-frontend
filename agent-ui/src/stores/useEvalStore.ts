/**
 * Eval store — evaluation runs
 */

import { create } from 'zustand';
import type { EvalSchema, EvalRunInput, UpdateEvalRunRequest } from '../types/eval';
import type { PaginationInfo, SortOrder } from '../types/common';
import { fetchEvalRuns, createEvalRun, updateEvalRun, deleteEvalRuns } from '../api/evals';

interface EvalState {
  evalRuns: EvalSchema[];
  pagination: PaginationInfo | null;
  loading: boolean;
  error: string | null;

  loadEvalRuns: (params?: { agent_id?: string; team_id?: string; eval_type?: string; db_id?: string; page?: number; limit?: number; sort?: SortOrder }) => Promise<void>;
  runEval: (body: EvalRunInput, params?: { db_id?: string }) => Promise<EvalSchema>;
  editEvalRun: (id: string, body: UpdateEvalRunRequest, params?: { db_id?: string }) => Promise<void>;
  removeEvalRuns: (ids: string[], params?: { db_id?: string }) => Promise<void>;
}

export const useEvalStore = create<EvalState>((set) => ({
  evalRuns: [],
  pagination: null,
  loading: false,
  error: null,

  loadEvalRuns: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await fetchEvalRuns(params);
      set({ evalRuns: res.data, pagination: res.meta, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  runEval: async (body, params) => {
    const result = await createEvalRun(body, params);
    set((s) => ({ evalRuns: [result, ...s.evalRuns] }));
    return result;
  },

  editEvalRun: async (id, body, params) => {
    const updated = await updateEvalRun(id, body, params);
    set((s) => ({ evalRuns: s.evalRuns.map((e) => (e.id === id ? updated : e)) }));
  },

  removeEvalRuns: async (ids, params) => {
    await deleteEvalRuns({ eval_run_ids: ids }, params);
    set((s) => ({ evalRuns: s.evalRuns.filter((e) => !ids.includes(e.id)) }));
  },
}));
