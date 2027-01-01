import { API_ORIGIN } from '../../../config/api';
import { fetchGameCatalogue } from '../../discovery/services/discoveryApi';
import type {
  NewsArticlesResponse,
  NewsHubReleaseWindow,
  NewsHubSourcesResponse,
  SteamUpdatesResponse,
} from '../types/newsHub.types';

export const NEWS_HUB_ENDPOINTS = {
  sources: '/api/v1/news/sources',
  articles: '/api/v1/news/articles',
  updates: '/api/v1/news/updates',
} as const;

export class NewsHubApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'NewsHubApiError';
    this.status = status;
    this.code = code;
  }
}

export function sanitizeExternalHref(
  url: string | null | undefined,
): string | null {
  if (!url || typeof url !== 'string') {
    return null;
  }
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeHttpsImage(url: string | null | undefined): string {
  if (!url || typeof url !== 'string') {
    return '';
  }
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export function formatNewsDate(isoString: string | null | undefined): string {
  if (!isoString) {
    return 'Date unavailable';
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime()) || parsed.getTime() === 0) {
    return 'Date unavailable';
  }
  return parsed.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
  });
}

async function newsHubFetch<T>(
  path: string,
  options?: {
    query?: Record<string, string | number | undefined>;
    signal?: AbortSignal;
  },
): Promise<T> {
  const url = new URL(`${API_ORIGIN}${path}`);
  if (options?.query) {
    for (const [key, value] of Object.entries(options.query)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'X-Requested-With': 'GameVerseX',
    },
    signal: options?.signal,
  });

  if (!response.ok) {
    let errorCode = `HTTP_${response.status}`;
    let errorMessage = `Request failed (${response.status}): ${response.statusText}`;
    try {
      const parsed = (await response.json()) as {
        code?: unknown;
        error?: unknown;
        message?: unknown;
      };
      if (typeof parsed.code === 'string' && parsed.code.trim()) {
        errorCode = parsed.code.trim();
      }
      if (typeof parsed.message === 'string' && parsed.message.trim()) {
        errorMessage = parsed.message.trim();
      } else if (typeof parsed.error === 'string' && parsed.error.trim()) {
        errorMessage = parsed.error.trim();
      }
    } catch {
      // Keep fallback status error message if response body is not JSON
    }
    throw new NewsHubApiError(response.status, errorCode, errorMessage);
  }

  return (await response.json()) as T;
}

export async function fetchNewsHubSources(
  signal?: AbortSignal,
): Promise<NewsHubSourcesResponse> {
  return newsHubFetch<NewsHubSourcesResponse>(NEWS_HUB_ENDPOINTS.sources, {
    signal,
  });
}

export async function fetchNewsArticles(
  params: {
    source?: string;
    category?: string;
    query?: string;
    page?: number;
    pageSize?: number;
  },
  signal?: AbortSignal,
): Promise<NewsArticlesResponse> {
  const response = await newsHubFetch<NewsArticlesResponse>(
    NEWS_HUB_ENDPOINTS.articles,
    {
      signal,
      query: {
        source:
          params.source && params.source !== 'all' ? params.source : undefined,
        category:
          params.category && params.category !== 'all'
            ? params.category
            : undefined,
        q: params.query?.trim() || undefined,
        page: params.page ?? 1,
        page_size: params.pageSize ?? 12,
      },
    },
  );

  return {
    ...response,
    items: Array.isArray(response.items) ? response.items : [],
    availableCategories: Array.isArray(response.availableCategories)
      ? response.availableCategories
      : [],
    sourcesStatus: Array.isArray(response.sourcesStatus)
      ? response.sourcesStatus
      : [],
  };
}

export async function fetchSteamUpdates(
  params: {
    appId?: string;
    type?: string;
    query?: string;
    page?: number;
    pageSize?: number;
  },
  signal?: AbortSignal,
): Promise<SteamUpdatesResponse> {
  const response = await newsHubFetch<SteamUpdatesResponse>(
    NEWS_HUB_ENDPOINTS.updates,
    {
      signal,
      query: {
        appid:
          params.appId && params.appId !== 'all' ? params.appId : undefined,
        type: params.type && params.type !== 'all' ? params.type : undefined,
        q: params.query?.trim() || undefined,
        page: params.page ?? 1,
        page_size: params.pageSize ?? 12,
      },
    },
  );

  return {
    ...response,
    items: Array.isArray(response.items) ? response.items : [],
    sourcesStatus: Array.isArray(response.sourcesStatus)
      ? response.sourcesStatus
      : [],
  };
}

/**
 * Reuses the existing Game Discovery RAWG proxy service directly.
 * Defaults to sorting by popularity to avoid far-future placeholder entries
 * returned by RAWG's `-released` ordering.
 */
export async function fetchUpcomingGames(
  params: {
    releaseWindow?: NewsHubReleaseWindow;
    genre?: string;
    query?: string;
    page?: number;
    pageSize?: number;
  },
  signal?: AbortSignal,
) {
  return fetchGameCatalogue(
    {
      releaseWindow: params.releaseWindow ?? 'upcoming',
      platform: 'windows-pc',
      sort: 'popularity',
      genre: params.genre && params.genre !== 'all' ? params.genre : undefined,
      query: params.query?.trim() || undefined,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 12,
    },
    signal,
  );
}
