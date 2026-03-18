/**
 * Agent store — agents list, detail, active agent
 */

import { create } from 'zustand';
import type { AgentResponse } from '../types/agent';
import { fetchAgents, fetchAgent } from '../api/agents';

interface AgentState {
  agents: AgentResponse[];
  activeAgent: AgentResponse | null;
  loading: boolean;
  error: string | null;

  loadAgents: () => Promise<void>;
  loadAgent: (agentId: string) => Promise<void>;
  setActiveAgent: (agent: AgentResponse | null) => void;
}

export const useAgentStore = create<AgentState>((set) => ({
  agents: [],
  activeAgent: null,
  loading: false,
  error: null,

  loadAgents: async () => {
    set({ loading: true, error: null });
    try {
      const agents = await fetchAgents();
      set({ agents, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  loadAgent: async (agentId: string) => {
    set({ loading: true, error: null });
    try {
      const agent = await fetchAgent(agentId);
      set({ activeAgent: agent, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  setActiveAgent: (agent) => set({ activeAgent: agent }),
}));
