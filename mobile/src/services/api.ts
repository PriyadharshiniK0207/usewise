import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { ApiEnvelope, AuthTokens } from '../types/api';
import { clearTokens, getStoredTokens, saveTokens } from './authStorage';

const API_URL_OVERRIDE_KEY = 'usewise.apiUrlOverride.v1';

export function normalizeServerUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `http://${trimmed}`;
}

export function resolveDefaultApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/$/, '');

  // Always trust HTTPS production URLs (e.g., Render deployment)
  if (envUrl && envUrl.startsWith('https://')) {
    return envUrl;
  }

  // In local Expo Go dev, automatically match the exact laptop IP Expo Go connected to
  // so Wi-Fi / hotspot IP changes never break login or API calls!
  if (__DEV__) {
    const hostUri =
      Constants.expoConfig?.hostUri ??
      (Constants.manifest2 as { extra?: { expoGo?: { debuggerHost?: string } } } | null)
        ?.extra?.expoGo?.debuggerHost;
    if (hostUri) {
      const host = hostUri.split(':')[0]?.trim();
      if (host && /^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
        return `http://${host}:5000`;
      }
    }
  }

  if (envUrl) return envUrl;

  const extraUrl = (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl;
  if (extraUrl) return extraUrl.replace(/\/$/, '');

  return 'http://10.0.2.2:5000';
}

export const DEFAULT_API_BASE_URL = resolveDefaultApiBaseUrl();
export let API_BASE_URL = DEFAULT_API_BASE_URL;

let overrideUrl: string | null = null;
let overrideLoaded = false;
let overrideLoadPromise: Promise<string> | null = null;

export function getActiveApiBaseUrl(): string {
  return overrideUrl || DEFAULT_API_BASE_URL;
}

export function getApiBaseUrlOverride(): string | null {
  return overrideUrl;
}

export async function loadApiBaseUrlOverride(): Promise<string> {
  if (overrideLoaded) {
    return getActiveApiBaseUrl();
  }
  if (!overrideLoadPromise) {
    overrideLoadPromise = AsyncStorage.getItem(API_URL_OVERRIDE_KEY)
      .then((saved) => {
        const cleaned = saved ? normalizeServerUrl(saved) : '';
        overrideUrl = cleaned || null;
        API_BASE_URL = getActiveApiBaseUrl();
        overrideLoaded = true;
        return API_BASE_URL;
      })
      .catch(() => {
        overrideLoaded = true;
        API_BASE_URL = DEFAULT_API_BASE_URL;
        return API_BASE_URL;
      })
      .finally(() => {
        overrideLoadPromise = null;
      });
  }
  return overrideLoadPromise;
}

export async function setApiBaseUrlOverride(nextUrl: string | null): Promise<string> {
  const cleaned = nextUrl ? normalizeServerUrl(nextUrl) : '';
  overrideUrl = cleaned || null;
  overrideLoaded = true;
  API_BASE_URL = getActiveApiBaseUrl();

  if (overrideUrl) {
    await AsyncStorage.setItem(API_URL_OVERRIDE_KEY, overrideUrl).catch(() => undefined);
  } else {
    await AsyncStorage.removeItem(API_URL_OVERRIDE_KEY).catch(() => undefined);
  }
  return API_BASE_URL;
}

export async function testApiConnection(
  candidateUrl?: string
): Promise<{ ok: boolean; url: string; message: string; latencyMs: number }> {
  const url = candidateUrl
    ? normalizeServerUrl(candidateUrl)
    : await loadApiBaseUrlOverride();

  if (!url) {
    return {
      ok: false,
      url: '',
      message: 'Please enter a valid server URL.',
      latencyMs: 0
    };
  }

  const startedAt = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${url}/health`, {
      method: 'GET',
      signal: controller.signal
    });
    const latencyMs = Date.now() - startedAt;
    if (res.ok) {
      return {
        ok: true,
        url,
        message: `Connected in ${latencyMs}ms`,
        latencyMs
      };
    }
    return {
      ok: false,
      url,
      message: `Server responded with status ${res.status}`,
      latencyMs
    };
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      url,
      message: isTimeout
        ? 'Connection timed out (5s). Check Wi-Fi/hotspot & port 5000.'
        : 'Cannot reach server. Make sure backend is running.',
      latencyMs
    };
  } finally {
    clearTimeout(timer);
  }
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

let onSessionExpiredCallback: (() => void) | null = null;
let refreshPromise: Promise<AuthTokens | null> | null = null;

export function setOnSessionExpired(callback: (() => void) | null): void {
  onSessionExpiredCallback = callback;
}

async function performRefresh(baseUrl: string, refreshToken: string): Promise<AuthTokens | null> {
  try {
    const response = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    if (!response.ok) {
      await clearTokens();
      return null;
    }

    const payload = (await response.json()) as ApiEnvelope<AuthTokens>;
    if (!payload.success || !payload.data?.accessToken || !payload.data?.refreshToken) {
      await clearTokens();
      return null;
    }

    await saveTokens(payload.data);
    return payload.data;
  } catch {
    return null;
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options;
  const baseUrl = await loadApiBaseUrlOverride();

  let accessToken: string | undefined;
  let storedTokens: AuthTokens | null = null;

  if (auth) {
    storedTokens = await getStoredTokens();
    accessToken = storedTokens?.accessToken;
  }

  const doFetch = async (token?: string) => {
    const controller = new AbortController();
    // Allow extra time on Render Free tier cold start (~30–50s wake-up)
    const timer = setTimeout(() => controller.abort(), 50000);
    try {
      return await fetch(`${baseUrl}${path}`, {
        method,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {})
      });
    } finally {
      clearTimeout(timer);
    }
  };

  let response: Response;
  try {
    response = await doFetch(accessToken);
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    throw new ApiClientError(
      0,
      isTimeout ? 'REQUEST_TIMEOUT' : 'NETWORK_ERROR',
      isTimeout
        ? `Server took too long to respond (${baseUrl}). Make sure your phone and PC share the same Wi-Fi/hotspot.`
        : `Could not reach the server (${baseUrl}). Check that the backend is running and your API URL matches your PC IP.`
    );
  }

  // Attempt one silent refresh on 401 for authenticated requests
  if (auth && response.status === 401 && storedTokens?.refreshToken) {
    if (!refreshPromise) {
      refreshPromise = performRefresh(baseUrl, storedTokens.refreshToken).finally(() => {
        refreshPromise = null;
      });
    }
    const nextTokens = await refreshPromise;
    if (nextTokens) {
      try {
        response = await doFetch(nextTokens.accessToken);
      } catch {
        throw new ApiClientError(
          0,
          'NETWORK_ERROR',
          'Could not reach the server. Please try again.'
        );
      }
    } else {
      onSessionExpiredCallback?.();
    }
  }

  const text = await response.text();
  let parsed: ApiEnvelope<T> | null = null;
  try {
    parsed = text ? (JSON.parse(text) as ApiEnvelope<T>) : null;
  } catch {
    parsed = null;
  }

  if (!response.ok || !parsed?.success) {
    const code = parsed?.error?.code ?? `HTTP_${response.status}`;
    const message =
      parsed?.error?.message ?? 'Something went wrong. Please try again in a moment.';
    throw new ApiClientError(response.status, code, message);
  }

  return parsed.data;
}
