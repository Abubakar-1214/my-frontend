/**
 * Session store — sessions CRUD, active session
 */

import { create } from 'zustand';
import type { SessionSchema, SessionType, CreateSessionRequest } from '../types/session';
import type { RunSchema, TeamRunSchema, WorkflowRunSchema } from '../types/run';
import type { PaginatedResponse, SortOrder } from '../types/common';
import { fetchSessions, createSession, deleteSession, deleteSessions, renameSession } from '../api/sessions';
import { fetchSessionRuns } from '../api/sessions';

interface SessionState {
  sessions: SessionSchema[];
  activeSessionId: string | null;
  activeSessionType: SessionType | null;
  sessionRuns: Array<RunSchema | TeamRunSchema | WorkflowRunSchema>;
  pagination: { page: number; total_pages: number; total_count: number };
  loading: boolean;
  error: string | null;

  loadSessions: (sessionType: SessionType, params?: { db_id?: string; page?: number; limit?: number; sort?: SortOrder; component_id?: string }) => Promise<void>;
  createNewSession: (body: CreateSessionRequest) => Promise<SessionSchema>;
  removeSession: (sessionId: string, sessionType?: SessionType, dbId?: string) => Promise<void>;
  bulkDeleteSessions: (sessionIds: string[], sessionTypes: SessionType[]) => Promise<void>;
  renameActiveSession: (sessionId: string, name: string, sessionType?: SessionType, dbId?: string) => Promise<void>;
  loadSessionRuns: (sessionId: string, params?: { session_type?: SessionType; db_id?: string; page?: number; limit?: number; sort?: SortOrder }) => Promise<void>;
  setActiveSession: (sessionId: string | null, sessionType: SessionType | null) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  sessions: [],
  activeSessionId: null,
  activeSessionType: null,
  sessionRuns: [],
  pagination: { page: 0, total_pages: 0, total_count: 0 },
  loading: false,
  error: null,

  loadSessions: async (sessionType, params) => {
    set({ loading: true, error: null });
    try {
      const res = await fetchSessions({ session_type: sessionType, ...params });
      set({ sessions: res.data, pagination: res.meta, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  createNewSession: async (body) => {
    const session = await createSession(body);
    set((s) => ({ sessions: [session, ...s.sessions] }));
    return session;
  },

  removeSession: async (sessionId, sessionType, dbId) => {
    await deleteSession(sessionId, { session_type: sessionType, db_id: dbId });
    set((s) => ({ sessions: s.sessions.filter((ses) => ses.session_id !== sessionId) }));
  },

  bulkDeleteSessions: async (sessionIds, sessionTypes) => {
    await deleteSessions({ session_ids: sessionIds, session_types: sessionTypes });
    set((s) => ({ sessions: s.sessions.filter((ses) => !sessionIds.includes(ses.session_id)) }));
  },

  renameActiveSession: async (sessionId, name, sessionType, dbId) => {
    const updated = await renameSession(sessionId, name, { session_type: sessionType, db_id: dbId });
    set((s) => ({
      sessions: s.sessions.map((ses) => (ses.session_id === sessionId ? { ...ses, session_name: updated.session_name } : ses)),
    }));
  },

  loadSessionRuns: async (sessionId, params) => {
    set({ loading: true, error: null });
    try {
      const res: PaginatedResponse<RunSchema | TeamRunSchema | WorkflowRunSchema> = await fetchSessionRuns(sessionId, params);
      set({ sessionRuns: res.data, pagination: res.meta, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  setActiveSession: (sessionId, sessionType) => set({ activeSessionId: sessionId, activeSessionType: sessionType }),
}));
