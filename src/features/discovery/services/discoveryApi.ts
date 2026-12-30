import { API_ORIGIN } from '../../../config/api';
import type {
  DiscoveryFilterParams,
  DiscoveryFiltersTaxonomy,
  GameDetail,
  GameSummary,
} from '../types/discovery.types';

/**
 * Discovery endpoint paths served by the main Express backend's stateless RAWG proxy.
 * Uses API_ORIGIN (without trailing /api) so requests never double up /api/api
 * and always reach port 5000 during local development.
 */
export const DISCOVERY_ENDPOINTS = {
  catalogue: '/api/v1/discovery/games',
  detail: (slug: string) => `/api/v1/discovery/games/${encodeURIComponent(slug)}`,
  filters: '/api/v1/discovery/filters',
} as const;

export interface ApiPaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  totalIsExact?: boolean;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  filterNotice?: string;
  sourceAttribution?: string;
}

export class DiscoveryApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'DiscoveryApiError';
    this.status = status;
    this.code = code;
  }
}

const ALLOWED_IMAGE_HOSTS = new Set(['media.rawg.io', 'rawg.io']);

export function validateExternalImageUrl(
  url: string | null | undefined,
): string | null {
  if (!url || typeof url !== 'string') {
    return null;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') {
      return null;
    }
    if (!ALLOWED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function validateSafeExternalLink(
  url: string | null | undefined,
): string | null {
  if (!url || typeof url !== 'string') {
    return null;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

async function discoveryFetch<T>(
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
    throw new DiscoveryApiError(response.status, errorCode, errorMessage);
  }

  return (await response.json()) as T;
}

function isValidGameSummary(value: unknown): value is GameSummary {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.slug === 'string' &&
    typeof candidate.title === 'string' &&
    Array.isArray(candidate.genres) &&
    Array.isArray(candidate.platforms)
  );
}

function sanitizeSummary(raw: GameSummary): GameSummary {
  return {
    ...raw,
    coverImageUrl: validateExternalImageUrl(raw.coverImageUrl),
    genres: raw.genres.filter((g): g is string => typeof g === 'string'),
    platforms: raw.platforms.filter((p): p is string => typeof p === 'string'),
    rating:
      typeof raw.rating === 'number' &&
      Number.isFinite(raw.rating) &&
      raw.rating > 0 &&
      raw.rating <= 5
        ? raw.rating
        : null,
    ratingTop:
      typeof raw.ratingTop === 'number' && Number.isFinite(raw.ratingTop)
        ? raw.ratingTop
        : 5,
    ratingsCount:
      typeof raw.ratingsCount === 'number' &&
      Number.isFinite(raw.ratingsCount) &&
      raw.ratingsCount >= 0
        ? raw.ratingsCount
        : null,
    metacriticScore:
      typeof raw.metacriticScore === 'number' &&
      Number.isFinite(raw.metacriticScore) &&
      raw.metacriticScore >= 1 &&
      raw.metacriticScore <= 100
        ? raw.metacriticScore
        : null,
    addedCount:
      typeof raw.addedCount === 'number' &&
      Number.isFinite(raw.addedCount) &&
      raw.addedCount >= 0
        ? raw.addedCount
        : null,
  };
}

export async function fetchDiscoveryFilters(
  signal?: AbortSignal,
): Promise<DiscoveryFiltersTaxonomy> {
  return discoveryFetch<DiscoveryFiltersTaxonomy>(DISCOVERY_ENDPOINTS.filters, {
    signal,
  });
}

export async function fetchGameCatalogue(
  params: DiscoveryFilterParams,
  signal?: AbortSignal,
): Promise<ApiPaginatedResponse<GameSummary>> {
  const response = await discoveryFetch<ApiPaginatedResponse<GameSummary>>(
    DISCOVERY_ENDPOINTS.catalogue,
    {
      signal,
      query: {
        q: params.query,
        genre: params.genre,
        platform: params.platform,
        release_window: params.releaseWindow,
        min_rating:
          params.minRating && params.minRating > 0 ? params.minRating : undefined,
        metacritic_min:
          params.metacriticMin && params.metacriticMin > 0
            ? params.metacriticMin
            : undefined,
        sort: params.sort,
        page: params.page,
        page_size: params.pageSize,
      },
    },
  );

  if (!response || !Array.isArray(response.items)) {
    throw new Error('Received an invalid catalogue payload from the Discovery API.');
  }

  const page = typeof response.page === 'number' ? response.page : params.page ?? 1;
  const pageSize =
    typeof response.pageSize === 'number'
      ? response.pageSize
      : params.pageSize ?? 12;
  const totalPages =
    typeof response.totalPages === 'number' ? Math.max(1, response.totalPages) : 1;

  return {
    items: response.items.filter(isValidGameSummary).map(sanitizeSummary),
    total: typeof response.total === 'number' ? Math.max(0, response.total) : 0,
    page,
    pageSize,
    totalPages,
    totalIsExact:
      typeof response.totalIsExact === 'boolean' ? response.totalIsExact : true,
    hasNextPage:
      typeof response.hasNextPage === 'boolean'
        ? response.hasNextPage
        : page < totalPages,
    hasPreviousPage:
      typeof response.hasPreviousPage === 'boolean'
        ? response.hasPreviousPage
        : page > 1,
    filterNotice:
      typeof response.filterNotice === 'string'
        ? response.filterNotice
        : undefined,
    sourceAttribution: response.sourceAttribution,
  };
}

export async function fetchGameDetail(
  slug: string,
  signal?: AbortSignal,
): Promise<GameDetail> {
  const response = await discoveryFetch<GameDetail>(
    DISCOVERY_ENDPOINTS.detail(slug),
    { signal },
  );

  if (!isValidGameSummary(response)) {
    throw new Error('Received an invalid game detail payload from the Discovery API.');
  }

  const base = sanitizeSummary(response);
  return {
    ...base,
    summary: typeof response.summary === 'string' ? response.summary : null,
    backgroundImageAdditionalUrl: validateExternalImageUrl(
      response.backgroundImageAdditionalUrl,
    ),
    developers: Array.isArray(response.developers)
      ? response.developers.filter((d): d is string => typeof d === 'string')
      : [],
    publishers: Array.isArray(response.publishers)
      ? response.publishers.filter((p): p is string => typeof p === 'string')
      : [],
    tags: Array.isArray(response.tags)
      ? response.tags.filter((t): t is string => typeof t === 'string')
      : [],
    websiteUrl: validateSafeExternalLink(response.websiteUrl),
    metacriticUrl: validateSafeExternalLink(response.metacriticUrl),
    esrbRating:
      typeof response.esrbRating === 'string' ? response.esrbRating : null,
    screenshots: Array.isArray(response.screenshots)
      ? response.screenshots
          .map((shot, index) => {
            const safeUrl = validateExternalImageUrl(shot?.imageUrl);
            return safeUrl
              ? { id: String(shot?.id ?? index), imageUrl: safeUrl }
              : null;
          })
          .filter((shot): shot is { id: string; imageUrl: string } => shot !== null)
      : [],
    minimumRequirements:
      typeof response.minimumRequirements === 'string'
        ? response.minimumRequirements
        : null,
    recommendedRequirements:
      typeof response.recommendedRequirements === 'string'
        ? response.recommendedRequirements
        : null,
    sourceAttribution: response.sourceAttribution,
  };
}
