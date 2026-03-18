/**
 * Auth store — manages API key / Bearer token / user ID
 */

import { create } from 'zustand';

interface AuthState {
  apiKey: string | null;
  bearerToken: string | null;
  userId: string | null;

  setApiKey: (key: string | null) => void;
  setBearerToken: (token: string | null) => void;
  setUserId: (id: string | null) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  apiKey: null,
  bearerToken: null,
  userId: null,

  setApiKey: (key) => set({ apiKey: key }),
  setBearerToken: (token) => set({ bearerToken: token }),
  setUserId: (id) => set({ userId: id }),
  clear: () => set({ apiKey: null, bearerToken: null, userId: null }),
}));
