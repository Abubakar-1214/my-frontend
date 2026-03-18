/**
 * Application configuration
 * Set VITE_API_BASE_URL in .env to override the default backend URL
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:7777';

/** WebSocket base URL (derived from API_BASE_URL) */
export const WS_BASE_URL = API_BASE_URL.replace(/^http/, 'ws');

/** Default pagination limit */
export const DEFAULT_PAGE_SIZE = 20;

/** SSE retry delay in ms */
export const SSE_RETRY_DELAY = 1000;
