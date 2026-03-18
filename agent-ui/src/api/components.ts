/**
 * Component Builder API — CRUD + config versions
 */

import type { ComponentCreate, ComponentResponse, ComponentUpdate, ComponentConfigResponse, ConfigCreate, ConfigUpdate, ComponentType } from '../types/component';
import type { PaginatedResponse } from '../types/common';
import { get, post, patch, del } from './client';

export function fetchComponents(params?: { component_type?: ComponentType; page?: number; limit?: number }): Promise<PaginatedResponse<ComponentResponse>> {
  const qs = new URLSearchParams();
  if (params?.component_type) qs.set('component_type', params.component_type);
  if (params?.page != null) qs.set('page', String(params.page));
  if (params?.limit != null) qs.set('limit', String(params.limit));
  return get<PaginatedResponse<ComponentResponse>>(`/components?${qs.toString()}`);
}

export function createComponent(body: ComponentCreate): Promise<ComponentResponse> {
  return post<ComponentResponse>('/components', body);
}

export function fetchComponent(componentId: string): Promise<ComponentResponse> {
  return get<ComponentResponse>(`/components/${componentId}`);
}

export function updateComponent(componentId: string, body: ComponentUpdate): Promise<ComponentResponse> {
  return patch<ComponentResponse>(`/components/${componentId}`, body);
}

export function deleteComponent(componentId: string): Promise<void> {
  return del<void>(`/components/${componentId}`);
}

/** Get all config versions for a component */
export function fetchComponentConfigs(componentId: string, params?: { stage?: string }): Promise<ComponentConfigResponse[]> {
  const qs = params?.stage ? `?stage=${params.stage}` : '';
  return get<ComponentConfigResponse[]>(`/components/${componentId}/configs${qs}`);
}

/** Create a new config version */
export function createComponentConfig(componentId: string, body: ConfigCreate): Promise<ComponentConfigResponse> {
  return post<ComponentConfigResponse>(`/components/${componentId}/configs`, body);
}

/** Get specific config version */
export function fetchComponentConfig(componentId: string, version: number): Promise<ComponentConfigResponse> {
  return get<ComponentConfigResponse>(`/components/${componentId}/configs/${version}`);
}

/** Update a config version */
export function updateComponentConfig(componentId: string, version: number, body: ConfigUpdate): Promise<ComponentConfigResponse> {
  return patch<ComponentConfigResponse>(`/components/${componentId}/configs/${version}`, body);
}

/** Delete a config version */
export function deleteComponentConfig(componentId: string, version: number): Promise<void> {
  return del<void>(`/components/${componentId}/configs/${version}`);
}
