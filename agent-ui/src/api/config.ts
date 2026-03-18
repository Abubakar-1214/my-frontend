/**
 * Core API — /config, /models, /health, /
 */

import type { ConfigResponse, ModelResponse } from '../types/config';
import type { HealthResponse, HomeResponse } from '../types/common';
import { get } from './client';

export function fetchConfig(): Promise<ConfigResponse> {
  return get<ConfigResponse>('/config');
}

export function fetchModels(): Promise<ModelResponse[]> {
  return get<ModelResponse[]>('/models');
}

export function fetchHealth(): Promise<HealthResponse> {
  return get<HealthResponse>('/health');
}

export function fetchHome(): Promise<HomeResponse> {
  return get<HomeResponse>('/');
}
