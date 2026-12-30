import { Router, type Request, type Response } from 'express';
import { isIP } from 'node:net';
import { env } from '../config/env.js';

const RAWG_BASE_URL = 'https://api.rawg.io/api';
const REQUEST_TIMEOUT_MS = 8000;
const MAX_UPSTREAM_RETRIES = 2;
const RETRY_BASE_DELAY_MS = 250;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 45;
const MAX_RATE_BUCKETS = 2000;
const MAX_PAGE = 500;
const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 24;
const RAWG_MAX_PAGE_SIZE = 40;
const MAX_FILTER_SCAN_PAGES = 3;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_IMAGE_HOSTS = new Set(['media.rawg.io', 'rawg.io']);

const GENRE_SLUG_MAP: Record<string, string> = {
  action: 'action',
  adventure: 'adventure',
  indie: 'indie',
  rpg: 'role-playing-games-rpg',
  'role-playing': 'role-playing-games-rpg',
  'role-playing-games-rpg': 'role-playing-games-rpg',
  shooter: 'shooter',
  simulation: 'simulation',
  strategy: 'strategy',
  puzzle: 'puzzle',
  racing: 'racing',
  sports: 'sports',
};

const PLATFORM_ID_MAP: Record<string, string> = {
  'windows-pc': '4',
  pc: '4',
  '4': '4',
  'steamos-linux': '6',
  linux: '6',
  '6': '6',
  macos: '5',
  mac: '5',
  '5': '5',
  'pc-all': '4,5,6',
};

const SORT_MAP: Record<string, string> = {
  relevance: '',
  popularity: '-added',
  release_date: '-released',
  highest_rated: '-rating',
  metacritic: '-metacritic',
  title_asc: 'name',
};

const RATE_BUCKETS = new Map<string, { count: number; resetAt: number }>();

export type TrustProxyConfig = boolean | number | string | string[];

/**
 * Resolves Express's `trust proxy` configuration safely without ever blindly
 * enabling `trust proxy: true`.
 *
 * Defaults:
 * - Production: `1` (trust exactly one upstream reverse proxy hop, e.g. Cloud Run)
 * - Development: `false` (ignore forwarded headers unless TRUST_PROXY is explicitly set)
 */
export function parseTrustProxySetting(
  rawValue: string | undefined,
  isProduction: boolean,
): TrustProxyConfig {
  const defaultSetting: TrustProxyConfig = isProduction ? 1 : false;
  if (typeof rawValue !== 'string') {
    return defaultSetting;
  }

  const normalized = rawValue.trim();
  if (normalized.length === 0) {
    return defaultSetting;
  }

  const lower = normalized.toLowerCase();
  if (lower === 'false' || lower === '0' || lower === 'none') {
    return false;
  }
  if (lower === 'true') {
    // Refuse blanket `true` because it trusts arbitrarily spoofed X-Forwarded-For chains.
    return defaultSetting;
  }
  if (lower === 'loopback' || lower === 'linklocal' || lower === 'uniquelocal') {
    return lower;
  }

  if (/^\d+$/.test(normalized)) {
    const hops = Number.parseInt(normalized, 10);
    if (hops >= 1 && hops <= 3) {
      return hops;
    }
    return defaultSetting;
  }

  const candidates = normalized
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0 && /^[\da-fA-F.:/]+$/.test(entry));

  return candidates.length > 0 ? candidates : defaultSetting;
}

function normalizeIp(rawIp: string | undefined): string | null {
  if (!rawIp || typeof rawIp !== 'string') {
    return null;
  }
  const trimmed = rawIp.trim();
  const unmapped = trimmed.startsWith('::ffff:') ? trimmed.slice(7) : trimmed;
  return isIP(unmapped) > 0 ? unmapped : null;
}

/**
 * Safely identifies the client IP using Express's `trust proxy`-verified `req.ip`
 * rather than parsing raw `X-Forwarded-For` headers directly.
 */
export function resolveClientIp(req: Request): string {
  const verified = normalizeIp(req.ip);
  if (verified) {
    return verified;
  }
  const socketIp = normalizeIp(req.socket?.remoteAddress);
  return socketIp ?? 'unknown';
}

export function clearRateLimitBuckets(): void {
  RATE_BUCKETS.clear();
}

export function checkRateLimit(
  clientKey: string,
  options?: { maxRequests?: number; windowMs?: number },
): { limited: boolean; remaining: number; retryAfterSec: number } {
  const maxRequests = options?.maxRequests ?? RATE_LIMIT_MAX_REQUESTS;
  const windowMs = options?.windowMs ?? RATE_LIMIT_WINDOW_MS;
  const now = Date.now();

  if (RATE_BUCKETS.size >= MAX_RATE_BUCKETS) {
    for (const [key, entry] of RATE_BUCKETS.entries()) {
      if (now >= entry.resetAt) {
        RATE_BUCKETS.delete(key);
      }
    }
    // Evict oldest bucket if still at cap to bound memory under spoofed load
    if (RATE_BUCKETS.size >= MAX_RATE_BUCKETS) {
      const oldestKey = RATE_BUCKETS.keys().next().value;
      if (typeof oldestKey === 'string') {
        RATE_BUCKETS.delete(oldestKey);
      }
    }
  }

  const current = RATE_BUCKETS.get(clientKey);
  if (!current || now >= current.resetAt) {
    RATE_BUCKETS.set(clientKey, {
      count: 1,
      resetAt: now + windowMs,
    });
    return {
      limited: false,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSec: 0,
    };
  }

  if (current.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return { limited: true, remaining: 0, retryAfterSec };
  }

  current.count += 1;
  return {
    limited: false,
    remaining: Math.max(0, maxRequests - current.count),
    retryAfterSec: 0,
  };
}

function getRawgApiKey(): string {
  return env.rawgApiKey;
}

function sanitizeImageUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return null;
  }
  try {
    const parsed = new URL(value.trim());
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

function sanitizeExternalUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return null;
  }
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function sanitizeString(value: unknown, maxLength = 200): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  return trimmed.slice(0, maxLength);
}

function sanitizeIsoDate(value: unknown): string | null {
  const str = sanitizeString(value, 32);
  if (!str || !ISO_DATE_PATTERN.test(str)) {
    return null;
  }
  const parsed = new Date(`${str}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? null : str;
}

function parsePositiveInt(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) {
    return fallback;
  }
  const parsed = Number.parseInt(value.trim(), 10);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, parsed));
}

function parseBoundedNumberParam(
  value: unknown,
  min: number,
  max: number,
  integerOnly: boolean,
): { valid: true; value: number } | { valid: false } {
  if (value === undefined || value === null || value === '') {
    return { valid: true, value: 0 };
  }
  if (typeof value !== 'string') {
    return { valid: false };
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { valid: true, value: 0 };
  }
  const pattern = integerOnly ? /^\d+$/ : /^\d+(?:\.\d{1,2})?$/;
  if (!pattern.test(trimmed)) {
    return { valid: false };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return { valid: false };
  }
  return { valid: true, value: parsed };
}

function formatDateIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function resolveReleaseDateRange(releaseWindow: string): string | null {
  const today = new Date();
  switch (releaseWindow) {
    case 'upcoming': {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const nextYear = new Date(today);
      nextYear.setFullYear(today.getFullYear() + 2);
      return `${formatDateIso(tomorrow)},${formatDateIso(nextYear)}`;
    }
    case 'past-12-months': {
      const yearAgo = new Date(today);
      yearAgo.setFullYear(today.getFullYear() - 1);
      return `${formatDateIso(yearAgo)},${formatDateIso(today)}`;
    }
    case 'classic': {
      return `1980-01-01,2019-12-31`;
    }
    case 'this-year': {
      const startOfYear = new Date(today.getFullYear(), 0, 1);
      return `${formatDateIso(startOfYear)},${formatDateIso(today)}`;
    }
    default:
      return null;
  }
}

function extractNames(rawList: unknown): string[] {
  if (!Array.isArray(rawList)) {
    return [];
  }
  const names: string[] = [];
  for (const item of rawList) {
    if (item && typeof item === 'object' && 'name' in item) {
      const name = sanitizeString((item as { name?: unknown }).name, 80);
      if (name && !names.includes(name)) {
        names.push(name);
      }
    }
  }
  return names;
}

function extractPlatformNames(rawPlatforms: unknown): string[] {
  if (!Array.isArray(rawPlatforms)) {
    return [];
  }
  const names: string[] = [];
  for (const entry of rawPlatforms) {
    if (entry && typeof entry === 'object' && 'platform' in entry) {
      const platform = (entry as { platform?: unknown }).platform;
      if (platform && typeof platform === 'object' && 'name' in platform) {
        const name = sanitizeString((platform as { name?: unknown }).name, 50);
        if (name && !names.includes(name)) {
          names.push(name);
        }
      }
    }
  }
  return names;
}

function extractPcRequirements(rawPlatforms: unknown): {
  minimum: string | null;
  recommended: string | null;
} {
  if (!Array.isArray(rawPlatforms)) {
    return { minimum: null, recommended: null };
  }
  for (const entry of rawPlatforms) {
    if (!entry || typeof entry !== 'object') {
      continue;
    }
    const platformObj = (entry as { platform?: { slug?: unknown; id?: unknown } })
      .platform;
    const isPc = platformObj?.slug === 'pc' || platformObj?.id === 4;
    if (!isPc) {
      continue;
    }
    const reqs = (entry as { requirements?: unknown }).requirements;
    if (reqs && typeof reqs === 'object') {
      const minimum = sanitizeString(
        (reqs as { minimum?: unknown }).minimum,
        2000,
      );
      const recommended = sanitizeString(
        (reqs as { recommended?: unknown }).recommended,
        2000,
      );
      return { minimum, recommended };
    }
  }
  return { minimum: null, recommended: null };
}

export interface NormalizedGameSummary {
  id: string;
  slug: string;
  title: string;
  genres: string[];
  platforms: string[];
  releaseDate: string | null;
  sourceProvider: 'rawg';
  coverImageUrl: string | null;
  rating: number | null;
  ratingTop: number;
  ratingsCount: number | null;
  metacriticScore: number | null;
  addedCount: number | null;
}

export function normalizeGameSummary(raw: unknown): NormalizedGameSummary | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const record = raw as Record<string, unknown>;
  const idNum = record.id;
  const slug = sanitizeString(record.slug, 140)?.toLowerCase() ?? null;
  const title = sanitizeString(record.name, 200);
  if (
    (typeof idNum !== 'number' && typeof idNum !== 'string') ||
    !slug ||
    !SLUG_PATTERN.test(slug) ||
    !title
  ) {
    return null;
  }

  const rawRating = record.rating;
  const rating =
    typeof rawRating === 'number' &&
    Number.isFinite(rawRating) &&
    rawRating > 0 &&
    rawRating <= 5
      ? Number(rawRating.toFixed(2))
      : null;

  const rawRatingsCount = record.ratings_count;
  const ratingsCount =
    typeof rawRatingsCount === 'number' &&
    Number.isFinite(rawRatingsCount) &&
    rawRatingsCount >= 0
      ? Math.round(rawRatingsCount)
      : null;

  const rawMetacritic = record.metacritic;
  const metacriticScore =
    typeof rawMetacritic === 'number' &&
    Number.isFinite(rawMetacritic) &&
    rawMetacritic >= 1 &&
    rawMetacritic <= 100
      ? Math.round(rawMetacritic)
      : null;

  const rawAdded = record.added;
  const addedCount =
    typeof rawAdded === 'number' && Number.isFinite(rawAdded) && rawAdded >= 0
      ? Math.round(rawAdded)
      : null;

  return {
    id: String(idNum),
    slug,
    title,
    genres: extractNames(record.genres),
    platforms: extractPlatformNames(record.platforms),
    releaseDate: sanitizeIsoDate(record.released),
    sourceProvider: 'rawg',
    coverImageUrl: sanitizeImageUrl(record.background_image),
    rating,
    ratingTop: 5,
    ratingsCount,
    metacriticScore,
    addedCount,
  };
}

function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
  retryAfterSec?: number,
): void {
  if (typeof retryAfterSec === 'number' && retryAfterSec > 0) {
    res.setHeader('Retry-After', String(retryAfterSec));
  }
  res.status(status).json({ code, message });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterHeader(value: string | null): number | undefined {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) {
    const seconds = Number.parseInt(trimmed, 10);
    return seconds > 0 ? Math.min(seconds, 300) : undefined;
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    const deltaSec = Math.ceil((dateMs - Date.now()) / 1000);
    return deltaSec > 0 ? Math.min(deltaSec, 300) : undefined;
  }
  return undefined;
}

type RawgFetchResult =
  | { ok: true; data: unknown }
  | {
      ok: false;
      status: number;
      code: string;
      message: string;
      retryAfterSec?: number;
    };

async function fetchRawgJson(
  endpointPath: string,
  params: Record<string, string>,
): Promise<RawgFetchResult> {
  const apiKey = getRawgApiKey();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      code: 'RAWG_NOT_CONFIGURED',
      message:
        'RAWG API credentials are not configured on the server. Set RAWG_API_KEY in server environment secrets to enable live game data.',
    };
  }

  const url = new URL(`${RAWG_BASE_URL}${endpointPath}`);
  url.searchParams.set('key', apiKey);
  for (const [k, v] of Object.entries(params)) {
    if (v.length > 0) {
      url.searchParams.set(k, v);
    }
  }

  for (let attempt = 0; attempt <= MAX_UPSTREAM_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'GameVerse-X/2.1',
        },
        signal: controller.signal,
      });

      if (response.status === 404) {
        return {
          ok: false,
          status: 404,
          code: 'GAME_NOT_FOUND',
          message: 'The requested game could not be found in the RAWG database.',
        };
      }

      if (response.status === 429) {
        const retryAfterSec = parseRetryAfterHeader(
          response.headers.get('retry-after'),
        );
        return {
          ok: false,
          status: 429,
          code: 'RATE_LIMITED',
          message:
            'RAWG API rate limit reached. Please wait a moment and try again.',
          retryAfterSec,
        };
      }

      if (response.status === 401 || response.status === 403) {
        return {
          ok: false,
          status: 502,
          code: 'UPSTREAM_AUTH_ERROR',
          message:
            'The server RAWG API key was rejected by the upstream service. Verify RAWG_API_KEY configuration.',
        };
      }

      const isRetryableStatus =
        response.status === 502 ||
        response.status === 503 ||
        response.status === 504;
      if (isRetryableStatus && attempt < MAX_UPSTREAM_RETRIES) {
        await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
        continue;
      }

      if (!response.ok) {
        return {
          ok: false,
          status: 502,
          code: 'UPSTREAM_ERROR',
          message: `RAWG API returned an unexpected status (${response.status}).`,
        };
      }

      let json: unknown;
      try {
        json = (await response.json()) as unknown;
      } catch {
        return {
          ok: false,
          status: 502,
          code: 'INVALID_UPSTREAM_RESPONSE',
          message: 'RAWG API returned malformed JSON.',
        };
      }

      return { ok: true, data: json };
    } catch (err) {
      if (attempt < MAX_UPSTREAM_RETRIES) {
        await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
        continue;
      }
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          ok: false,
          status: 504,
          code: 'UPSTREAM_TIMEOUT',
          message: 'The RAWG API request timed out. Please retry.',
        };
      }
      return {
        ok: false,
        status: 502,
        code: 'UPSTREAM_UNREACHABLE',
        message:
          'Unable to reach the RAWG API from the server. Check network connectivity and retry.',
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    ok: false,
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: 'RAWG API request failed after retries.',
  };
}

export function createDiscoveryRouter(options?: {
  rateLimitMaxRequests?: number;
  rateLimitWindowMs?: number;
}): Router {
  const router = Router();

  // Apply security headers and spoof-resistant per-client rate limiting
  router.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=60');

    const clientKey = resolveClientIp(req);
    const { limited, remaining, retryAfterSec } = checkRateLimit(clientKey, {
      maxRequests: options?.rateLimitMaxRequests,
      windowMs: options?.rateLimitWindowMs,
    });
    res.setHeader(
      'X-RateLimit-Limit',
      String(options?.rateLimitMaxRequests ?? RATE_LIMIT_MAX_REQUESTS),
    );
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (limited) {
      sendError(
        res,
        429,
        'LOCAL_RATE_LIMITED',
        `Too many discovery requests. Please wait ${retryAfterSec} seconds and retry.`,
        retryAfterSec,
      );
      return;
    }
    next();
  });

  // Authoritative filter taxonomy matching RAWG slugs/IDs
  router.get('/filters', (_req, res) => {
    res.json({
      configured: getRawgApiKey().length > 0,
      sourceProvider: 'rawg',
      genres: [
        { slug: 'all', label: 'All Genres' },
        { slug: 'action', label: 'Action' },
        { slug: 'rpg', label: 'RPG' },
        { slug: 'strategy', label: 'Strategy' },
        { slug: 'simulation', label: 'Simulation' },
        { slug: 'indie', label: 'Indie' },
        { slug: 'adventure', label: 'Adventure' },
        { slug: 'shooter', label: 'Shooter' },
      ],
      platforms: [
        { slug: 'windows-pc', label: 'Windows PC' },
        { slug: 'steamos-linux', label: 'SteamOS / Linux' },
        { slug: 'macos', label: 'macOS' },
        { slug: 'pc-all', label: 'All Desktop Platforms' },
      ],
      releaseWindows: [
        { slug: 'all', label: 'Any Release Window' },
        { slug: 'upcoming', label: 'Upcoming' },
        { slug: 'this-year', label: 'This Year' },
        { slug: 'past-12-months', label: 'Past 12 Months' },
        { slug: 'classic', label: 'Classic (Pre-2020)' },
      ],
      ratingOptions: [
        { slug: '0', label: 'Any RAWG Rating' },
        { slug: '3', label: '3.0+ / 5' },
        { slug: '3.5', label: '3.5+ / 5' },
        { slug: '4', label: '4.0+ / 5' },
        { slug: '4.5', label: '4.5+ / 5' },
      ],
      metacriticOptions: [
        { slug: '0', label: 'Any Metacritic' },
        { slug: '60', label: '60+ / 100' },
        { slug: '75', label: '75+ / 100' },
        { slug: '85', label: '85+ / 100' },
        { slug: '90', label: '90+ / 100' },
      ],
      sortOptions: [
        { slug: 'relevance', label: 'Relevance' },
        { slug: 'popularity', label: 'Most Popular' },
        { slug: 'release_date', label: 'Latest Releases' },
        { slug: 'highest_rated', label: 'Highest Rated' },
        { slug: 'metacritic', label: 'Metacritic Score' },
        { slug: 'title_asc', label: 'Title (A–Z)' },
      ],
    });
  });

  // Live paginated catalogue & search endpoint
  router.get('/games', async (req, res) => {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (rawQuery.length > 100) {
      sendError(
        res,
        400,
        'INVALID_QUERY',
        'Search query must be 100 characters or fewer.',
      );
      return;
    }

    const parsedMinRating = parseBoundedNumberParam(
      req.query.min_rating,
      0,
      5,
      false,
    );
    if (!parsedMinRating.valid) {
      sendError(
        res,
        400,
        'INVALID_MIN_RATING',
        'RAWG minimum rating must be a number between 0 and 5.',
      );
      return;
    }
    const minRating = parsedMinRating.value;

    const parsedMetacriticMin = parseBoundedNumberParam(
      req.query.metacritic_min,
      0,
      100,
      true,
    );
    if (!parsedMetacriticMin.valid) {
      sendError(
        res,
        400,
        'INVALID_METACRITIC_MIN',
        'Metacritic minimum score must be a whole number between 0 and 100.',
      );
      return;
    }
    const metacriticMin = parsedMetacriticMin.value;

    const page = parsePositiveInt(req.query.page, 1, 1, MAX_PAGE);
    const pageSize = parsePositiveInt(
      req.query.page_size,
      DEFAULT_PAGE_SIZE,
      1,
      MAX_PAGE_SIZE,
    );

    const rawGenre =
      typeof req.query.genre === 'string'
        ? req.query.genre.trim().toLowerCase()
        : '';
    const rawPlatform =
      typeof req.query.platform === 'string'
        ? req.query.platform.trim().toLowerCase()
        : 'windows-pc';
    const rawRelease =
      typeof req.query.release_window === 'string'
        ? req.query.release_window.trim().toLowerCase()
        : '';
    const rawSort =
      typeof req.query.sort === 'string'
        ? req.query.sort.trim().toLowerCase()
        : 'relevance';

    const baseParams: Record<string, string> = {};

    if (rawQuery.length > 0) {
      baseParams.search = rawQuery;
      baseParams.search_precise = 'false';
    }

    if (rawGenre && rawGenre !== 'all' && GENRE_SLUG_MAP[rawGenre]) {
      baseParams.genres = GENRE_SLUG_MAP[rawGenre];
    }

    if (rawPlatform && rawPlatform !== 'all' && PLATFORM_ID_MAP[rawPlatform]) {
      baseParams.platforms = PLATFORM_ID_MAP[rawPlatform];
    }

    if (rawRelease && rawRelease !== 'all') {
      const dateRange = resolveReleaseDateRange(rawRelease);
      if (dateRange) {
        baseParams.dates = dateRange;
      }
    }

    if (rawSort in SORT_MAP && SORT_MAP[rawSort]) {
      baseParams.ordering = SORT_MAP[rawSort];
    } else if (!rawQuery) {
      baseParams.ordering = '-added';
    }

    // Apply Metacritic score filter independently using RAWG's native `metacritic` field.
    // Never derive or convert Metacritic from RAWG user rating.
    if (metacriticMin > 0) {
      baseParams.metacritic = `${metacriticMin},100`;
    }

    // Case A: Exact server-side pagination when RAWG user rating post-filter is not active
    if (minRating === 0) {
      const upstream = await fetchRawgJson('/games', {
        ...baseParams,
        page: String(page),
        page_size: String(pageSize),
      });
      if (!upstream.ok) {
        sendError(
          res,
          upstream.status,
          upstream.code,
          upstream.message,
          upstream.retryAfterSec,
        );
        return;
      }

      if (!upstream.data || typeof upstream.data !== 'object') {
        sendError(
          res,
          502,
          'INVALID_UPSTREAM_RESPONSE',
          'Received invalid payload from RAWG API.',
        );
        return;
      }

      const payload = upstream.data as {
        count?: unknown;
        next?: unknown;
        previous?: unknown;
        results?: unknown;
      };
      if (!Array.isArray(payload.results)) {
        sendError(
          res,
          502,
          'INVALID_UPSTREAM_RESPONSE',
          'RAWG API response did not include a results list.',
        );
        return;
      }

      const items = payload.results
        .map(normalizeGameSummary)
        .filter((entry): entry is NormalizedGameSummary => entry !== null);

      const totalRaw =
        typeof payload.count === 'number' &&
        Number.isFinite(payload.count) &&
        payload.count >= 0
          ? Math.round(payload.count)
          : items.length;
      const totalPages = Math.min(
        MAX_PAGE,
        Math.max(1, Math.ceil(totalRaw / pageSize)),
      );
      const hasNextPage =
        Boolean(payload.next) && page < totalPages && items.length > 0;
      const hasPreviousPage = page > 1 && (Boolean(payload.previous) || page <= totalPages + 1);

      res.json({
        items,
        total: totalRaw,
        totalIsExact: true,
        page,
        pageSize,
        totalPages,
        hasNextPage,
        hasPreviousPage,
        sourceAttribution: 'Data provided by RAWG (rawg.io)',
      });
      return;
    }

    // Case B: RAWG public API has no native `min_rating` query param for user ratings (0-5).
    // Filter strictly against RAWG's `rating` field without touching `metacritic`, and return
    // honest pagination metadata (never presenting RAWG's unfiltered count as exact total).
    const matched: NormalizedGameSummary[] = [];
    const targetStart = (page - 1) * pageSize;
    const neededCount = targetStart + pageSize + 1; // +1 lookahead to detect next page accurately
    let upstreamExhausted = false;

    for (
      let scanPage = 1;
      scanPage <= MAX_FILTER_SCAN_PAGES && matched.length < neededCount;
      scanPage += 1
    ) {
      const upstream = await fetchRawgJson('/games', {
        ...baseParams,
        page: String(scanPage),
        page_size: String(RAWG_MAX_PAGE_SIZE),
      });

      if (!upstream.ok) {
        sendError(
          res,
          upstream.status,
          upstream.code,
          upstream.message,
          upstream.retryAfterSec,
        );
        return;
      }

      if (!upstream.data || typeof upstream.data !== 'object') {
        sendError(
          res,
          502,
          'INVALID_UPSTREAM_RESPONSE',
          'Received invalid payload from RAWG API.',
        );
        return;
      }

      const payload = upstream.data as { next?: unknown; results?: unknown };
      if (!Array.isArray(payload.results)) {
        sendError(
          res,
          502,
          'INVALID_UPSTREAM_RESPONSE',
          'RAWG API response did not include a results list.',
        );
        return;
      }

      for (const rawItem of payload.results) {
        const normalized = normalizeGameSummary(rawItem);
        if (
          normalized &&
          normalized.rating !== null &&
          normalized.rating >= minRating
        ) {
          matched.push(normalized);
        }
      }

      if (!payload.next || payload.results.length < RAWG_MAX_PAGE_SIZE) {
        upstreamExhausted = true;
        break;
      }
    }

    const items = matched.slice(targetStart, targetStart + pageSize);
    const hasNextPage = matched.length > targetStart + pageSize;
    const computedTotalPages = Math.max(
      1,
      Math.ceil(Math.min(matched.length, MAX_FILTER_SCAN_PAGES * RAWG_MAX_PAGE_SIZE) / pageSize),
    );

    res.json({
      items,
      total: matched.length,
      totalIsExact: upstreamExhausted,
      page,
      pageSize,
      totalPages: hasNextPage ? Math.max(page + 1, computedTotalPages) : Math.max(1, computedTotalPages),
      hasNextPage,
      hasPreviousPage: page > 1,
      filterNotice:
        'Filtered by RAWG user rating (0–5) across up to 120 top-matched upstream records. RAWG does not expose a native server-side user-rating threshold parameter.',
      sourceAttribution: 'Data provided by RAWG (rawg.io)',
    });
  });

  // Live game details & screenshots endpoint
  router.get('/games/:slug', async (req, res) => {
    const rawSlug = req.params.slug;
    const slug = (Array.isArray(rawSlug) ? rawSlug[0] : rawSlug ?? '')
      .trim()
      .toLowerCase();
    if (!slug || slug.length > 140 || !SLUG_PATTERN.test(slug)) {
      sendError(res, 400, 'INVALID_SLUG', 'Invalid game identifier format.');
      return;
    }

    const [detailResult, screenshotsResult] = await Promise.all([
      fetchRawgJson(`/games/${encodeURIComponent(slug)}`, {}),
      fetchRawgJson(`/games/${encodeURIComponent(slug)}/screenshots`, {
        page_size: '8',
      }),
    ]);

    if (!detailResult.ok) {
      sendError(
        res,
        detailResult.status,
        detailResult.code,
        detailResult.message,
        detailResult.retryAfterSec,
      );
      return;
    }

    const summary = normalizeGameSummary(detailResult.data);
    if (!summary || !detailResult.data || typeof detailResult.data !== 'object') {
      sendError(
        res,
        502,
        'INVALID_UPSTREAM_RESPONSE',
        'Received incomplete game detail payload from RAWG API.',
      );
      return;
    }

    const raw = detailResult.data as Record<string, unknown>;
    const pcRequirements = extractPcRequirements(raw.platforms);

    const screenshots: Array<{ id: string; imageUrl: string }> = [];
    if (
      screenshotsResult.ok &&
      screenshotsResult.data &&
      typeof screenshotsResult.data === 'object'
    ) {
      const results = (screenshotsResult.data as { results?: unknown }).results;
      if (Array.isArray(results)) {
        for (const shot of results) {
          if (!shot || typeof shot !== 'object') continue;
          const shotObj = shot as { id?: unknown; image?: unknown };
          const url = sanitizeImageUrl(shotObj.image);
          if (url) {
            screenshots.push({
              id: String(shotObj.id ?? screenshots.length + 1),
              imageUrl: url,
            });
          }
        }
      }
    }

    const tags = extractNames(raw.tags).slice(0, 8);
    const descriptionPlain = sanitizeString(raw.description_raw, 4000);

    res.json({
      ...summary,
      summary: descriptionPlain,
      backgroundImageAdditionalUrl: sanitizeImageUrl(
        raw.background_image_additional,
      ),
      developers: extractNames(raw.developers),
      publishers: extractNames(raw.publishers),
      tags,
      websiteUrl: sanitizeExternalUrl(raw.website),
      metacriticUrl: sanitizeExternalUrl(raw.metacritic_url),
      esrbRating:
        raw.esrb_rating && typeof raw.esrb_rating === 'object'
          ? sanitizeString((raw.esrb_rating as { name?: unknown }).name, 40)
          : null,
      screenshots,
      minimumRequirements: pcRequirements.minimum,
      recommendedRequirements: pcRequirements.recommended,
      sourceAttribution: 'Data provided by RAWG (rawg.io)',
    });
  });

  // Unimplemented recommendation route kept explicit
  router.post('/recommendations', (_req, res) => {
    sendError(
      res,
      501,
      'RECOMMENDATIONS_NOT_CONNECTED',
      'Personalized recommendations require the future Python FastAPI service with Scikit-learn and Gemini API.',
    );
  });

  return router;
}
