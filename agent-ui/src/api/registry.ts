/**
 * Registry API — list registered resources (tools, models, dbs, etc.)
 */

import type { RegistryContentResponse, RegistryResourceType } from '../types/registry';
import { get } from './client';

export function fetchRegistryResources(params?: {
  type?: RegistryResourceType;
}): Promise<RegistryContentResponse[]> {
  const qs = params?.type ? `?type=${params.type}` : '';
  return get<RegistryContentResponse[]>(`/registry${qs}`);
}

export function fetchRegistryResource(name: string): Promise<RegistryContentResponse> {
  return get<RegistryContentResponse>(`/registry/${name}`);
}
