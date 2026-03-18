/**
 * Team store — teams list, detail, active team
 */

import { create } from 'zustand';
import type { TeamResponse } from '../types/team';
import { fetchTeams, fetchTeam } from '../api/teams';

interface TeamState {
  teams: TeamResponse[];
  activeTeam: TeamResponse | null;
  loading: boolean;
  error: string | null;

  loadTeams: () => Promise<void>;
  loadTeam: (teamId: string) => Promise<void>;
  setActiveTeam: (team: TeamResponse | null) => void;
}

export const useTeamStore = create<TeamState>((set) => ({
  teams: [],
  activeTeam: null,
  loading: false,
  error: null,

  loadTeams: async () => {
    set({ loading: true, error: null });
    try {
      const teams = await fetchTeams();
      set({ teams, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  loadTeam: async (teamId: string) => {
    set({ loading: true, error: null });
    try {
      const team = await fetchTeam(teamId);
      set({ activeTeam: team, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  setActiveTeam: (team) => set({ activeTeam: team }),
}));
