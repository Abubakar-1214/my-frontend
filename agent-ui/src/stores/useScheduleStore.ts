/**
 * Schedule store — schedules CRUD, enable/disable/trigger, runs
 */

import { create } from 'zustand';
import type { ScheduleResponse, ScheduleRunResponse, ScheduleCreate, ScheduleUpdate } from '../types/schedule';
import type { PaginationInfo } from '../types/common';
import { fetchSchedules, createSchedule, updateSchedule, deleteSchedule, enableSchedule, disableSchedule, triggerSchedule, fetchScheduleRuns } from '../api/schedules';

interface ScheduleState {
  schedules: ScheduleResponse[];
  pagination: PaginationInfo | null;
  scheduleRuns: ScheduleRunResponse[];
  loading: boolean;
  error: string | null;

  loadSchedules: (params?: { enabled?: boolean; limit?: number; page?: number }) => Promise<void>;
  addSchedule: (body: ScheduleCreate) => Promise<ScheduleResponse>;
  editSchedule: (id: string, body: ScheduleUpdate) => Promise<void>;
  removeSchedule: (id: string) => Promise<void>;
  enable: (id: string) => Promise<void>;
  disable: (id: string) => Promise<void>;
  trigger: (id: string) => Promise<ScheduleRunResponse>;
  loadRuns: (id: string, params?: { limit?: number; page?: number }) => Promise<void>;
}

export const useScheduleStore = create<ScheduleState>((set) => ({
  schedules: [],
  pagination: null,
  scheduleRuns: [],
  loading: false,
  error: null,

  loadSchedules: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await fetchSchedules(params);
      set({ schedules: res.data, pagination: res.meta, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  addSchedule: async (body) => {
    const schedule = await createSchedule(body);
    set((s) => ({ schedules: [schedule, ...s.schedules] }));
    return schedule;
  },

  editSchedule: async (id, body) => {
    const updated = await updateSchedule(id, body);
    set((s) => ({ schedules: s.schedules.map((sch) => (sch.id === id ? updated : sch)) }));
  },

  removeSchedule: async (id) => {
    await deleteSchedule(id);
    set((s) => ({ schedules: s.schedules.filter((sch) => sch.id !== id) }));
  },

  enable: async (id) => {
    const res = await enableSchedule(id);
    set((s) => ({ schedules: s.schedules.map((sch) => (sch.id === id ? { ...sch, enabled: res.enabled, next_run_at: res.next_run_at } : sch)) }));
  },

  disable: async (id) => {
    const res = await disableSchedule(id);
    set((s) => ({ schedules: s.schedules.map((sch) => (sch.id === id ? { ...sch, enabled: res.enabled, next_run_at: res.next_run_at } : sch)) }));
  },

  trigger: async (id) => {
    const run = await triggerSchedule(id);
    return run;
  },

  loadRuns: async (id, params) => {
    set({ loading: true, error: null });
    try {
      const res = await fetchScheduleRuns(id, params);
      set({ scheduleRuns: res.data, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },
}));
