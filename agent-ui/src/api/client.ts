/**
 * Base HTTP client for NeuraFlux backend API.
 * All domain-specific API modules use this client.
 */

import { API_BASE_URL } from '../config';
import { useAuthStore } from '../stores/useAuthStore';

/** Build auth headers from current auth state */
function getAuthHeaders(): Record<string, string> {
  const { apiKey, bearerToken } = useAuthStore.getState();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (bearerToken) {
    headers['Authorization'] = `Bearer ${bearerToken}`;
  } else if (apiKey) {
    headers['os_security_key'] = apiKey;
  }
  return headers;
}

/** Build headers without Content-Type (for FormData) */
function getAuthHeadersMultipart(): Record<string, string> {
  const { apiKey, bearerToken } = useAuthStore.getState();
  const headers: Record<string, string> = {};
  if (bearerToken) {
    headers['Authorization'] = `Bearer ${bearerToken}`;
  } else if (apiKey) {
    headers['os_security_key'] = apiKey;
  }
  return headers;
}

/** Generic fetch wrapper with error handling */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new ApiError(res.status, errorBody.detail ?? res.statusText, errorBody.error_code);
  }

  // Handle 204 No Content
  if (res.status === 204) return undefined as T;

  return res.json();
}

export class ApiError extends Error {
  status: number;
  errorCode?: string;

  constructor(status: number, message: string, errorCode?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errorCode = errorCode;
  }
}

/* ── Convenience methods ─────────────────────────────────────────── */

export function get<T>(endpoint: string): Promise<T> {
  return request<T>(endpoint, { method: 'GET' });
}

export function post<T>(endpoint: string, body?: unknown): Promise<T> {
  return request<T>(endpoint, {
    method: 'POST',
    body: body != null ? JSON.stringify(body) : undefined,
  });
}

export function put<T>(endpoint: string, body?: unknown): Promise<T> {
  return request<T>(endpoint, {
    method: 'PUT',
    body: body != null ? JSON.stringify(body) : undefined,
  });
}

export function patch<T>(endpoint: string, body?: unknown): Promise<T> {
  return request<T>(endpoint, {
    method: 'PATCH',
    body: body != null ? JSON.stringify(body) : undefined,
  });
}

export function del<T>(endpoint: string, body?: unknown): Promise<T> {
  return request<T>(endpoint, {
    method: 'DELETE',
    body: body != null ? JSON.stringify(body) : undefined,
  });
}

/** POST with FormData (multipart) — for file uploads and agent/team runs */
export async function postForm<T>(endpoint: string, formData: FormData): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: getAuthHeadersMultipart(),
    body: formData,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new ApiError(res.status, errorBody.detail ?? res.statusText, errorBody.error_code);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

/**
 * POST that returns a ReadableStream (for SSE streaming responses).
 * Returns the raw Response so the caller can read the stream.
 */
export async function postStream(endpoint: string, formData: FormData): Promise<Response> {
  const url = `${API_BASE_URL}${endpoint}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: getAuthHeadersMultipart(),
    body: formData,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new ApiError(res.status, errorBody.detail ?? res.statusText, errorBody.error_code);
  }

  return res;
}

export { getAuthHeaders, getAuthHeadersMultipart, API_BASE_URL };
