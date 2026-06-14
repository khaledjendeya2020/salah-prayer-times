/**
 * @file core/api/axios.client.ts
 * @purpose Configured Axios instance with:
 *  - Timeout handling
 *  - Retry logic (3 attempts with exponential backoff)
 *  - Request/response logging in dev
 *  - Zod validation on responses
 */
import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ZodSchema } from 'zod';

// Extend Axios config so we can track request timing
declare module 'axios' {
  interface InternalAxiosRequestConfig {
    metadata?: { startTime: number };
  }
}

const BASE_URL = 'https://api.aladhan.com/v1';
const TIMEOUT  = 10_000; // 10 seconds
const MAX_RETRIES = 3;

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
  headers: { 'Accept': 'application/json' },
});

// ─── Request interceptor ───────────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    config.metadata = { startTime: Date.now() };
    if (__DEV__) console.log(`[API] → ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  }
);

// ─── Response interceptor ──────────────────────────────────
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    if (__DEV__) {
      const duration = Date.now() - (response.config.metadata?.startTime ?? 0);
      console.log(`[API] ← ${response.status} ${response.config.url} (${duration}ms)`);
    }
    return response;
  },
  async (error: AxiosError) => {
    const config = error.config as any;
    config._retryCount = config._retryCount ?? 0;

    // Retry on network errors or 5xx — not on 4xx
    const shouldRetry =
      config._retryCount < MAX_RETRIES &&
      (!error.response || error.response.status >= 500);

    if (shouldRetry) {
      config._retryCount++;
      const delay = 2 ** config._retryCount * 1000; // 2s, 4s, 8s
      await new Promise(r => setTimeout(r, delay));
      return apiClient(config);
    }
    return Promise.reject(error);
  }
);

// ─── Helper: fetch + validate ──────────────────────────────
export async function fetchValidated<T>(
  url: string,
  schema: ZodSchema<T>,
  params?: Record<string, unknown>
): Promise<T> {
  const { data } = await apiClient.get(url, { params });
  return schema.parse(data); // throws ZodError if invalid
}