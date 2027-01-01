export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.name = 'ApiError';
  }
}

type AccessTokenProvider = () => Promise<string | null> | string | null;
type RefreshSessionHandler = () => Promise<string | null>;

let accessTokenProvider: AccessTokenProvider | null = null;
let refreshSessionHandler: RefreshSessionHandler | null = null;

export function registerApiAuthHandlers(handlers: {
  getAccessToken: AccessTokenProvider;
  refreshAccessToken: RefreshSessionHandler;
}) {
  accessTokenProvider = handlers.getAccessToken;
  refreshSessionHandler = handlers.refreshAccessToken;
}

export function resolveMediaUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  if (url.startsWith('/')) {
    return `${API_ORIGIN}${url}`;
  }
  return `${API_ORIGIN}/${url}`;
}

async function performFetch(
  path: string,
  init?: RequestInit,
  overrideToken?: string | null
) {
  const isFormData =
    typeof FormData !== 'undefined' && init?.body instanceof FormData;

  const headers = new Headers(init?.headers);
  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'GameVerseX');

  const token =
    overrideToken !== undefined
      ? overrideToken
      : headers.has('Authorization')
        ? null
        : await accessTokenProvider?.() ?? null;

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers,
  });
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit & { skipAuthRefresh?: boolean }
): Promise<T> {
  let response = await performFetch(path, init);

  // Retry at most once on 401 using the active auth mode's refresh handler
  // (Firebase forces ID token refresh; legacy refreshes via HttpOnly cookie)
  if (
    response.status === 401 &&
    !init?.skipAuthRefresh &&
    refreshSessionHandler &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/register') &&
    !path.startsWith('/auth/refresh') &&
    !path.startsWith('/auth/sync')
  ) {
    const refreshedToken = await refreshSessionHandler();
    if (refreshedToken) {
      response = await performFetch(path, init, refreshedToken);
    }
  }

  const rawText = await response.text();
  let parsed: Record<string, unknown> | null = null;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const message =
      (parsed?.error as string | undefined) ||
      (parsed?.message as string | undefined) ||
      `Request failed (${response.status})`;
    const code = parsed?.code as string | undefined;
    throw new ApiError(response.status, message, code);
  }

  return (parsed ?? {}) as T;
}
