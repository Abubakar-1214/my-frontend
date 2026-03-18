/**
 * Knowledge store — content list, upload status, search
 */

import { create } from 'zustand';
import type { ContentResponse, VectorSearchResult, KnowledgeConfigResponse } from '../types/knowledge';
import type { PaginationInfo } from '../types/common';
import { fetchContents, fetchContent, deleteContent, fetchKnowledgeConfig, searchKnowledge } from '../api/knowledge';
import type { VectorSearchRequest } from '../types/knowledge';

interface KnowledgeState {
  contents: ContentResponse[];
  pagination: PaginationInfo | null;
  activeContent: ContentResponse | null;
  searchResults: VectorSearchResult[];
  knowledgeConfig: KnowledgeConfigResponse | null;
  uploadingIds: Set<string>;
  loading: boolean;
  error: string | null;

  loadContents: (params?: { knowledgeId?: string; page?: number; limit?: number; status?: string }) => Promise<void>;
  loadContent: (contentId: string, knowledgeId?: string) => Promise<void>;
  removeContent: (contentId: string, knowledgeId?: string) => Promise<void>;
  search: (body: VectorSearchRequest, knowledgeId?: string) => Promise<void>;
  loadConfig: (knowledgeId?: string) => Promise<void>;
  addUploadingId: (id: string) => void;
  removeUploadingId: (id: string) => void;
}

export const useKnowledgeStore = create<KnowledgeState>((set) => ({
  contents: [],
  pagination: null,
  activeContent: null,
  searchResults: [],
  knowledgeConfig: null,
  uploadingIds: new Set(),
  loading: false,
  error: null,

  loadContents: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await fetchContents(params);
      set({ contents: res.data, pagination: res.meta, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  loadContent: async (contentId, knowledgeId) => {
    try {
      const content = await fetchContent(contentId, knowledgeId);
      set({ activeContent: content });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  removeContent: async (contentId, knowledgeId) => {
    await deleteContent(contentId, knowledgeId);
    set((s) => ({ contents: s.contents.filter((c) => c.id !== contentId) }));
  },

  search: async (body, knowledgeId) => {
    set({ loading: true, error: null });
    try {
      const results = await searchKnowledge(body, knowledgeId);
      set({ searchResults: results, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  loadConfig: async (knowledgeId) => {
    try {
      const config = await fetchKnowledgeConfig(knowledgeId);
      set({ knowledgeConfig: config });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  addUploadingId: (id) => set((s) => {
    const next = new Set(s.uploadingIds);
    next.add(id);
    return { uploadingIds: next };
  }),

  removeUploadingId: (id) => set((s) => {
    const next = new Set(s.uploadingIds);
    next.delete(id);
    return { uploadingIds: next };
  }),
}));
