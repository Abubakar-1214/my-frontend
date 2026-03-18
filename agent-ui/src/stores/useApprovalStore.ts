/**
 * Approval store — pending approvals, count, resolve
 */

import { create } from 'zustand';
import type { ApprovalResponse, ApprovalResolvePayload } from '../types/approval';
import type { PaginationInfo } from '../types/common';
import { fetchApprovals, fetchApprovalCount, resolveApproval, deleteApproval } from '../api/approvals';

interface ApprovalState {
  approvals: ApprovalResponse[];
  pagination: PaginationInfo | null;
  pendingCount: number;
  loading: boolean;
  error: string | null;

  loadApprovals: (params?: Record<string, unknown>) => Promise<void>;
  loadPendingCount: (userId?: string) => Promise<void>;
  resolve: (approvalId: string, body: ApprovalResolvePayload) => Promise<void>;
  remove: (approvalId: string) => Promise<void>;
}

export const useApprovalStore = create<ApprovalState>((set) => ({
  approvals: [],
  pagination: null,
  pendingCount: 0,
  loading: false,
  error: null,

  loadApprovals: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await fetchApprovals(params as Record<string, string>);
      set({ approvals: res.data, pagination: res.meta, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  loadPendingCount: async (userId) => {
    try {
      const res = await fetchApprovalCount(userId);
      set({ pendingCount: res.count });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  resolve: async (approvalId, body) => {
    const resolved = await resolveApproval(approvalId, body);
    set((s) => ({
      approvals: s.approvals.map((a) => (a.id === approvalId ? resolved : a)),
      pendingCount: Math.max(0, s.pendingCount - 1),
    }));
  },

  remove: async (approvalId) => {
    await deleteApproval(approvalId);
    set((s) => ({ approvals: s.approvals.filter((a) => a.id !== approvalId) }));
  },
}));
