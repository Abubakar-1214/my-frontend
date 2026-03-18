/**
 * Config store — OS config, available models, health
 */

import { create } from 'zustand';
import type { ConfigResponse, ModelResponse } from '../types/config';
import type { HealthResponse } from '../types/common';
import { fetchConfig, fetchModels, fetchHealth } from '../api/config';

interface ConfigState {
  config: ConfigResponse | null;
  models: ModelResponse[];
  health: HealthResponse | null;
  loading: boolean;
  error: string | null;

  loadConfig: () => Promise<void>;
  loadModels: () => Promise<void>;
  loadHealth: () => Promise<void>;
}

export const useConfigStore = create<ConfigState>((set) => ({
  config: null,
  models: [],
  health: null,
  loading: false,
  error: null,

  loadConfig: async () => {
    set({ loading: true, error: null });
    try {
      const config = await fetchConfig();
      set({ config, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  loadModels: async () => {
    try {
      const models = await fetchModels();
      set({ models });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  loadHealth: async () => {
    try {
      const health = await fetchHealth();
      set({ health });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },
}));
