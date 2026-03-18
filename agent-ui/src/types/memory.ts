/* ── Memory types ─────────────────────────────────────────────────── */

export interface UserMemory {
  memory_id: string;
  memory: string;
  topics?: string[];
  agent_id?: string;
  team_id?: string;
  user_id?: string;
  updated_at?: string;
}

export interface UserMemoryCreate {
  memory: string;
  user_id?: string;
  topics?: string[];
}

export interface DeleteMemoriesRequest {
  memory_ids: string[];
  user_id?: string;
}

export interface UserStats {
  user_id: string;
  total_memories: number;
  last_memory_updated_at?: string;
}

export interface OptimizeMemoriesRequest {
  user_id: string;
  model?: string;
  apply?: boolean;
}

export interface OptimizeMemoriesResponse {
  memories: UserMemory[];
  memories_before: number;
  memories_after: number;
  tokens_before: number;
  tokens_after: number;
  tokens_saved: number;
  reduction_percentage: number;
}
