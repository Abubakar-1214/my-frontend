/**
 * Workflow store — workflows list, detail
 */

import { create } from 'zustand';
import type { WorkflowResponse } from '../types/workflow';
import { fetchWorkflows, fetchWorkflow } from '../api/workflows';

interface WorkflowState {
  workflows: WorkflowResponse[];
  activeWorkflow: WorkflowResponse | null;
  loading: boolean;
  error: string | null;

  loadWorkflows: () => Promise<void>;
  loadWorkflow: (workflowId: string) => Promise<void>;
  setActiveWorkflow: (wf: WorkflowResponse | null) => void;
}

export const useWorkflowStore = create<WorkflowState>((set) => ({
  workflows: [],
  activeWorkflow: null,
  loading: false,
  error: null,

  loadWorkflows: async () => {
    set({ loading: true, error: null });
    try {
      const workflows = await fetchWorkflows();
      set({ workflows, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  loadWorkflow: async (workflowId: string) => {
    set({ loading: true, error: null });
    try {
      const wf = await fetchWorkflow(workflowId);
      set({ activeWorkflow: wf, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  setActiveWorkflow: (wf) => set({ activeWorkflow: wf }),
}));
