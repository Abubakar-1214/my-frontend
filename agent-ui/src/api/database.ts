/**
 * Database API — migration endpoints
 */

import { post } from './client';

/** Migrate all databases */
export function migrateAllDatabases(): Promise<Record<string, unknown>> {
  return post<Record<string, unknown>>('/databases/all/migrate');
}

/** Migrate a specific database */
export function migrateDatabase(dbId: string): Promise<Record<string, unknown>> {
  return post<Record<string, unknown>>(`/databases/${dbId}/migrate`);
}
