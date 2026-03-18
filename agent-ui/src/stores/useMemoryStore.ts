/**
 * Memory store — memories CRUD, topics, stats, optimize
 */

import { create } from 'zustand';
import type { UserMemory, UserStats, OptimizeMemoriesResponse } from '../types/memory';
import type { PaginationInfo, SortOrder } from '../types/common';
import { fetchMemories, createMemory, updateMemory, deleteMemory, deleteMemories, fetchMemoryTopics, fetchMemoryStats, optimizeMemories } from '../api/memory';
import type { UserMemoryCreate, OptimizeMemoriesRequest } from '../types/memory';

interface MemoryState {
  memories: UserMemory[];
  pagination: PaginationInfo | null;
  topics: string[];
  stats: UserStats[];
  lastOptimization: OptimizeMemoriesResponse | null;
  loading: boolean;
  error: string | null;

  loadMemories: (params?: { user_id?: string; agent_id?: string; team_id?: string; topic?: string; db_id?: string; page?: number; limit?: number; sort?: SortOrder }) => Promise<void>;
  addMemory: (body: UserMemoryCreate, params?: { db_id?: string }) => Promise<UserMemory>;
  editMemory: (memoryId: string, body: { memory: string; topics?: string[] }, params?: { db_id?: string }) => Promise<void>;
  removeMemory: (memoryId: string, params?: { db_id?: string; user_id?: string }) => Promise<void>;
  bulkRemoveMemories: (ids: string[], params?: { db_id?: string }) => Promise<void>;
  loadTopics: (params?: { user_id?: string; db_id?: string }) => Promise<void>;
  loadStats: (params?: { user_id?: string; db_id?: string }) => Promise<void>;
  runOptimize: (body: OptimizeMemoriesRequest, params?: { db_id?: string }) => Promise<void>;
}

export const useMemoryStore = create<MemoryState>((set) => ({
  memories: [],
  pagination: null,
  topics: [],
  stats: [],
  lastOptimization: null,
  loading: false,
  error: null,

  loadMemories: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await fetchMemories(params);
      set({ memories: res.data, pagination: res.meta, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  addMemory: async (body, params) => {
    const mem = await createMemory(body, params);
    set((s) => ({ memories: [mem, ...s.memories] }));
    return mem;
  },

  editMemory: async (memoryId, body, params) => {
    const updated = await updateMemory(memoryId, body, params);
    set((s) => ({ memories: s.memories.map((m) => (m.memory_id === memoryId ? updated : m)) }));
  },

  removeMemory: async (memoryId, params) => {
    await deleteMemory(memoryId, params);
    set((s) => ({ memories: s.memories.filter((m) => m.memory_id !== memoryId) }));
  },

  bulkRemoveMemories: async (ids, params) => {
    await deleteMemories({ memory_ids: ids }, params);
    set((s) => ({ memories: s.memories.filter((m) => !ids.includes(m.memory_id)) }));
  },

  loadTopics: async (params) => {
    try {
      const topics = await fetchMemoryTopics(params);
      set({ topics });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  loadStats: async (params) => {
    try {
      const stats = await fetchMemoryStats(params);
      set({ stats });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  runOptimize: async (body, params) => {
    set({ loading: true });
    try {
      const result = await optimizeMemories(body, params);
      set({ lastOptimization: result, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },
}));
