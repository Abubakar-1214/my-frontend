/* ── OS Config types ──────────────────────────────────────────────── */

import type { ModelInfo } from './common';

export interface DatabaseConfig {
  db_id: string;
  domain_config?: Record<string, unknown>;
  tables?: string[];
}

export interface SessionConfig {
  display_name?: string;
  dbs?: DatabaseConfig[];
}

export interface MemoryConfig {
  display_name?: string;
  dbs?: DatabaseConfig[];
}

export interface KnowledgeConfig {
  display_name?: string;
  dbs?: Array<{
    db_id: string;
    domain_config?: Record<string, unknown>;
    tables: string[];
  }>;
  instances?: KnowledgeInstanceConfig[];
}

export interface KnowledgeInstanceConfig {
  id: string;
  name: string;
  description?: string;
  db_id: string;
  table: string;
}

export interface MetricsConfig {
  display_name?: string;
  dbs?: DatabaseConfig[];
}

export interface EvalsConfig {
  display_name?: string;
  available_models?: string[];
  dbs?: DatabaseConfig[];
}

export interface TracesConfig {
  display_name?: string;
  dbs?: DatabaseConfig[];
}

export interface ChatConfig {
  [key: string]: unknown;
}

export interface InterfaceInfo {
  type: string;
  version: string;
  route: string;
}

export interface AgentSummary {
  id?: string;
  name?: string;
  description?: string;
  db_id?: string;
}

export interface TeamSummary {
  id?: string;
  name?: string;
  description?: string;
  db_id?: string;
  mode?: string;
}

export interface WorkflowSummary {
  id?: string;
  name?: string;
  description?: string;
  db_id?: string;
  is_component?: boolean;
  current_version?: number;
  stage?: string;
}

export interface ConfigResponse {
  os_id: string;
  name?: string;
  description?: string;
  available_models?: string[];
  os_database?: string;
  databases: string[];
  chat?: ChatConfig;
  session?: SessionConfig;
  metrics?: MetricsConfig;
  memory?: MemoryConfig;
  knowledge?: KnowledgeConfig;
  evals?: EvalsConfig;
  traces?: TracesConfig;
  agents: AgentSummary[];
  teams: TeamSummary[];
  workflows: WorkflowSummary[];
  interfaces: InterfaceInfo[];
}

export interface ModelResponse {
  name?: string;
  model?: string;
  provider?: string;
}

export type { ModelInfo };
