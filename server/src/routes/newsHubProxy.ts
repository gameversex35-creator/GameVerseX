import { Router, type Request, type Response } from 'express';
import Parser from 'rss-parser';
import { checkRateLimit, resolveClientIp } from './discoveryProxy.js';

const FETCH_TIMEOUT_MS = 7000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 40;
const CACHE_TTL_MS = 10 * 60_000; // 10 minutes fresh
const STALE_TTL_MS = 6 * 60 * 60_000; // 6 hours stale fallback
const MAX_ITEMS_PER_RSS_FEED = 25;
const MAX_TOTAL_ARTICLES = 100;
const MAX_UPDATES_PER_APP = 10;
const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 24;
const MAX_EXCERPT_LENGTH = 240;
const MAX_UPDATE_EXCERPT_LENGTH = 260;
const MAX_FILTER_LENGTH = 60;

const USER_AGENT = 'Mozilla/5.0 (compatible; GameVerseX-NewsHub/1.0)';

interface RssSourceConfig {
  readonly slug: string;
  readonly name: string;
  readonly siteUrl: string;
  readonly feedUrl: string;
}

/**
 * Fixed server-side allowlist of verified public gaming RSS feeds.
 * Never accept arbitrary feed URLs from query parameters.
 */
const RSS_SOURCES: readonly RssSourceConfig[] = [
  {
    slug: 'pc-gamer',
    name: 'PC Gamer',
    siteUrl: 'https://www.pcgamer.com',
    feedUrl: 'https://www.pcgamer.com/rss/',
  },
  {
    slug: 'ign',
    name: 'IGN',
    siteUrl: 'https://www.ign.com',
    feedUrl: 'https://feeds.feedburner.com/ign/games-all',
  },
  {
    slug: 'eurogamer',
    name: 'Eurogamer',
    siteUrl: 'https://www.eurogamer.net',
    feedUrl: 'https://www.eurogamer.net/feed',
  },
  {
    slug: 'gamespot',
    name: 'GameSpot',
    siteUrl: 'https://www.gamespot.com',
    feedUrl: 'https://www.gamespot.com/feeds/news/',
  },
] as const;

interface SteamAppConfig {
  readonly appId: number;
  readonly name: string;
  readonly slug: string;
}

/**
 * Curated server-side allowlist of major PC games for official Steam announcements.
 */
const STEAM_APPS: readonly SteamAppConfig[] = [
  { appId: 730, name: 'Counter-Strike 2', slug: 'counter-strike-2' },
  { appId: 570, name: 'Dota 2', slug: 'dota-2' },
  { appId: 1091500, name: 'Cyberpunk 2077', slug: 'cyberpunk-2077' },
  { appId: 1245620, name: 'Elden Ring', slug: 'elden-ring' },
  { appId: 1086940, name: "Baldur's Gate 3", slug: 'baldurs-gate-3' },
  { appId: 553850, name: 'Helldivers 2', slug: 'helldivers-2' },
  { appId: 1172470, name: 'Apex Legends', slug: 'apex-legends' },
  { appId: 252490, name: 'Rust', slug: 'rust' },
  { appId: 2357570, name: 'Overwatch 2', slug: 'overwatch-2' },
  { appId: 271590, name: 'Grand Theft Auto V', slug: 'grand-theft-auto-v' },
] as const;

const STEAM_APP_MAP = new Map<number, SteamAppConfig>(
  STEAM_APPS.map((app) => [app.appId, app]),
);

const RSS_SOURCE_MAP = new Map<string, RssSourceConfig>(
  RSS_SOURCES.map((source) => [source.slug, source]),
);

export interface NormalizedNewsArticle {
  id: string;
  title: string;
  excerpt: string;
  url: string;
  imageUrl: string | null;
  sourceSlug: string;
  sourceName: string;
  category: string;
  author: string | null;
  publishedAt: string;
}

export type SteamUpdateCategory =
  | 'Patch Notes'
  | 'Major Update'
  | 'DLC'
  | 'Developer Announcement'
  | 'Announcement';

export interface NormalizedSteamUpdate {
  id: string;
  appId: number;
  gameName: string;
  gameSlug: string;
  gameImageUrl: string;
  title: string;
  excerpt: string;
  url: string;
  author: string | null;
  feedLabel: string;
  category: SteamUpdateCategory;
  publishedAt: string;
}

export interface SourceFetchStatus {
  slug: string;
  name: string;
  status: 'ok' | 'stale' | 'error';
  itemCount: number;
  message?: string;
}

interface CacheEntry<T> {
  items: T[];
  fetchedAt: number;
}

const RSS_CACHE = new Map<string, CacheEntry<NormalizedNewsArticle>>();
const STEAM_CACHE = new Map<number, CacheEntry<NormalizedSteamUpdate>>();
const RSS_IN_FLIGHT = new Map<
  string,
  Promise<{ items: NormalizedNewsArticle[]; status: SourceFetchStatus }>
>();
const STEAM_IN_FLIGHT = new Map<
  number,
  Promise<{ items: NormalizedSteamUpdate[]; status: SourceFetchStatus }>
>();

interface CustomRssItem {
  guid?: string;
  id?: string;
  title?: string;
  link?: string;
  pubDate?: string;
  isoDate?: string;
  creator?: string;
  author?: string;
  content?: string;
  contentSnippet?: string;
  summary?: string;
  categories?: Array<string | { _?: string; name?: string }>;
  enclosure?: { url?: string; type?: string };
  mediaContent?:
    | { $?: { url?: string; medium?: string; type?: string } }
    | Array<{ $?: { url?: string; medium?: string; type?: string } }>;
  mediaThumbnail?:
    | { $?: { url?: string } }
    | Array<{ $?: { url?: string } }>;
  contentEncoded?: string;
}

const rssParser = new Parser<Record<string, unknown>, CustomRssItem>({
  customFields: {
    item: [
      ['media:content', 'mediaContent'],
      ['media:thumbnail', 'mediaThumbnail'],
      ['content:encoded', 'contentEncoded'],
    ],
  },
});

const HTML_ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&mdash;': 'â€”',
  '&ndash;': 'â€“',
  '&hellip;': 'â€¦',
  '&lsquo;': "'",
  '&rsquo;': "'",
  '&ldquo;': '"',
  '&rdquo;': '"',
};

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_match, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&#(\d+);/g, (_match, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(
      /&(?:amp|lt|gt|quot|#39|apos|nbsp|mdash|ndash|hellip|lsquo|rsquo|ldquo|rdquo);/g,
      (entity) => HTML_ENTITY_MAP[entity] ?? entity,
    );
}

function truncateExcerpt(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const cleanCut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cleanCut.trimEnd()}â€¦`;
}

function stripHtmlToPlainText(raw: string, maxLength: number): string {
  if (!raw) {
    return '';
  }
  // Remove script/style blocks, then all HTML tags, decode entities, normalize whitespace
  const noScripts = raw
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const noTags = noScripts.replace(/<[^>]+>/g, ' ');
  const decoded = decodeHtmlEntities(noTags);
  const collapsed = decoded.replace(/\s+/g, ' ').trim();
  return truncateExcerpt(collapsed, maxLength);
}

function stripSteamMarkupToPlainText(raw: string, maxLength: number): string {
  if (!raw) {
    return '';
  }
  const cleaned = raw
    .replace(/\{STEAM_CLAN_IMAGE\}\/[^\s"'<>]+/gi, ' ')
    .replace(/\{STEAM_CLAN_LOC_IMAGE\}\/[^\s"'<>]+/gi, ' ')
    .replace(/\[img\][\s\S]*?\[\/img\]/gi, ' ')
    .replace(/\[previewyoutube=[^\]]*\][\s\S]*?\[\/previewyoutube\]/gi, ' ')
    .replace(/\[url=[^\]]*\]([\s\S]*?)\[\/url\]/gi, '$1')
    .replace(/\[\/?(?:h[1-6]|b|i|u|strike|spoiler|quote|code|list|olist|table|tr|th|td|url|noparse|dynamiclink|expand)[^\]]*\]/gi, ' ')
    .replace(/\[\*\]/g, ' ')
    .replace(/https?:\/\/\S+/gi, ' ');
  return stripHtmlToPlainText(cleaned, maxLength);
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) {
    return false;
  }
  const octets: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) {
      return false;
    }
    const value = Number.parseInt(part, 10);
    if (value < 0 || value > 255) {
      return false;
    }
    octets.push(value);
  }

  const [a, b, c] = octets;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8 (RFC 1918)
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a === 127) return true; // 127.0.0.0/8 (loopback)
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local/metadata)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 (RFC 1918)
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 (RFC 1918)
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true; // 192.0.0.0/24, 192.0.2.0/24
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15
  if (a === 198 && b === 51 && c === 100) return true; // 198.51.100.0/24
  if (a === 203 && b === 0 && c === 113) return true; // 203.0.113.0/24
  if (a >= 224) return true; // Multicast & reserved (224.0.0.0/4, 240.0.0.0/4)
  return false;
}

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '::1' ||
    lower === '::' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower.endsWith('.localhost')
  ) {
    return true;
  }

  // Block IPv4-mapped IPv6 addresses targeting private/reserved IPv4 ranges
  if (lower.startsWith('::ffff:')) {
    const mapped = lower.slice('::ffff:'.length);
    if (isPrivateOrReservedIpv4(mapped)) {
      return true;
    }
    const hexParts = mapped.split(':');
    if (hexParts.length === 2 && /^[0-9a-f]{1,4}$/.test(hexParts[0]) && /^[0-9a-f]{1,4}$/.test(hexParts[1])) {
      const hi = Number.parseInt(hexParts[0], 16);
      const lo = Number.parseInt(hexParts[1], 16);
      const dotted = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
      if (isPrivateOrReservedIpv4(dotted)) {
        return true;
      }
    }
  }

  // Block IPv6 unique local (fc00::/7) and link-local (fe80::/10)
  if (/^f[cd][0-9a-f]{2}:/.test(lower) || /^fe[89ab][0-9a-f]:/.test(lower)) {
    return true;
  }

  return isPrivateOrReservedIpv4(lower);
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
    if (isBlockedHostname(parsed.hostname)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function sanitizeHttpsImageUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return null;
  }
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== 'https:') {
      return null;
    }
    if (isBlockedHostname(parsed.hostname)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function extractImageFromHtml(html: string | undefined): string | null {
  if (!html) {
    return null;
  }
  const match = html.match(/<img[^>]+src=["'](https:\/\/[^"']+)["']/i);
  return match?.[1] ? sanitizeHttpsImageUrl(match[1]) : null;
}

function extractItemImageUrl(item: CustomRssItem): string | null {
  if (item.enclosure?.url) {
    const encType = item.enclosure.type?.toLowerCase() ?? '';
    if (!encType || encType.startsWith('image/')) {
      const safe = sanitizeHttpsImageUrl(item.enclosure.url);
      if (safe) return safe;
    }
  }

  const mediaCandidates = Array.isArray(item.mediaContent)
    ? item.mediaContent
    : item.mediaContent
      ? [item.mediaContent]
      : [];
  for (const media of mediaCandidates) {
    const url = media?.$?.url;
    const type = media?.$?.type?.toLowerCase() ?? '';
    const medium = media?.$?.medium?.toLowerCase() ?? '';
    if (url && (!type || type.startsWith('image/') || medium === 'image')) {
      const safe = sanitizeHttpsImageUrl(url);
      if (safe) return safe;
    }
  }

  const thumbCandidates = Array.isArray(item.mediaThumbnail)
    ? item.mediaThumbnail
    : item.mediaThumbnail
      ? [item.mediaThumbnail]
      : [];
  for (const thumb of thumbCandidates) {
    const safe = sanitizeHttpsImageUrl(thumb?.$?.url);
    if (safe) return safe;
  }

  return (
    extractImageFromHtml(item.contentEncoded) ??
    extractImageFromHtml(item.content) ??
    extractImageFromHtml(item.summary)
  );
}

function normalizeCategory(categories: CustomRssItem['categories']): string {
  if (!Array.isArray(categories) || categories.length === 0) {
    return 'News';
  }
  const joined = categories
    .map((entry) =>
      typeof entry === 'string'
        ? entry
        : typeof entry?._ === 'string'
          ? entry._
          : typeof entry?.name === 'string'
            ? entry.name
            : '',
    )
    .join(' ')
    .toLowerCase();

  if (/\breview/.test(joined)) return 'Reviews';
  if (/\bhardware|gpu|cpu|monitor|keyboard|laptop|steam deck/.test(joined)) {
    return 'Hardware';
  }
  if (/\besport|tournament|championship/.test(joined)) return 'Esports';
  if (/\bguide|walkthrough|how to|tips/.test(joined)) return 'Guides';
  if (/\bfeature|interview|opinion|editorial|preview/.test(joined)) {
    return 'Features';
  }
  if (/\bupdate|patch|dlc|expansion|release/.test(joined)) return 'Updates';
  if (/\bpc\b/.test(joined)) return 'PC Gaming';
  return 'News';
}

function classifySteamUpdate(title: string, excerpt: string): SteamUpdateCategory {
  const combined = `${title} ${excerpt}`.toLowerCase();
  if (/\bpatch notes?|hotfix|bug ?fix|release notes?|update \d|\bv?\d+\.\d+/.test(combined)) {
    return 'Patch Notes';
  }
  if (/\bdlc\b|expansion|season \d|soundtrack|pack|bundle|chapter/.test(combined)) {
    return 'DLC';
  }
  if (/\bmajor update|content update|new hero|big update|overhaul|anniversary/.test(combined)) {
    return 'Major Update';
  }
  if (/\bdev(?:eloper)?\s*(?:blog|diary|note|update|letter|message)|roadmap|behind the scenes/.test(combined)) {
    return 'Developer Announcement';
  }
  return 'Announcement';
}

function parseIsoTimestamp(raw: string | undefined): string {
  if (raw) {
    const ms = Date.parse(raw);
    if (!Number.isNaN(ms)) {
      return new Date(ms).toISOString();
    }
  }
  return new Date(0).toISOString();
}

function makeStableId(prefix: string, rawKey: string): string {
  let hash = 2166136261;
  for (let i = 0; i < rawKey.length; i += 1) {
    hash ^= rawKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${prefix}-${(hash >>> 0).toString(36)}`;
}

async function fetchWithTimeout(url: string): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/rss+xml, application/xml, text/xml, application/json;q=0.9',
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchRssSourceFresh(
  source: RssSourceConfig,
  cached: CacheEntry<NormalizedNewsArticle> | undefined,
): Promise<{
  items: NormalizedNewsArticle[];
  status: SourceFetchStatus;
}> {
  try {
    const response = await fetchWithTimeout(source.feedUrl);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const xml = await response.text();
    const parsed = await rssParser.parseString(xml);
    const rawItems = Array.isArray(parsed.items) ? parsed.items : [];

    const normalized: NormalizedNewsArticle[] = [];
    for (const item of rawItems.slice(0, MAX_ITEMS_PER_RSS_FEED)) {
      const title = stripHtmlToPlainText(item.title ?? '', 180);
      const url = sanitizeExternalUrl(item.link);
      if (!title || !url) {
        continue;
      }

      const rawSummary =
        item.contentSnippet ??
        item.summary ??
        item.content ??
        item.contentEncoded ??
        '';
      const excerpt = stripHtmlToPlainText(rawSummary, MAX_EXCERPT_LENGTH);
      const authorRaw = item.creator ?? item.author;
      const author = authorRaw
        ? stripHtmlToPlainText(authorRaw, 80) || null
        : null;
      const publishedAt = parseIsoTimestamp(item.isoDate ?? item.pubDate);

      normalized.push({
        id: makeStableId(source.slug, item.guid ?? item.id ?? url),
        title,
        excerpt,
        url,
        imageUrl: extractItemImageUrl(item),
        sourceSlug: source.slug,
        sourceName: source.name,
        category: normalizeCategory(item.categories),
        author,
        publishedAt,
      });
    }

    RSS_CACHE.set(source.slug, { items: normalized, fetchedAt: Date.now() });
    return {
      items: normalized,
      status: {
        slug: source.slug,
        name: source.name,
        status: 'ok',
        itemCount: normalized.length,
      },
    };
  } catch (err) {
    if (cached && Date.now() - cached.fetchedAt < STALE_TTL_MS) {
      return {
        items: cached.items,
        status: {
          slug: source.slug,
          name: source.name,
          status: 'stale',
          itemCount: cached.items.length,
          message: 'Serving cached stories while source is temporarily unreachable.',
        },
      };
    }
    const reason =
      err instanceof Error && err.name === 'AbortError'
        ? 'Timed out while loading feed.'
        : 'Source temporarily unavailable.';
    return {
      items: [],
      status: {
        slug: source.slug,
        name: source.name,
        status: 'error',
        itemCount: 0,
        message: reason,
      },
    };
  }
}

async function loadRssSource(source: RssSourceConfig): Promise<{
  items: NormalizedNewsArticle[];
  status: SourceFetchStatus;
}> {
  const now = Date.now();
  const cached = RSS_CACHE.get(source.slug);
  if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
    return {
      items: cached.items,
      status: {
        slug: source.slug,
        name: source.name,
        status: 'ok',
        itemCount: cached.items.length,
      },
    };
  }

  const existing = RSS_IN_FLIGHT.get(source.slug);
  if (existing) {
    return existing;
  }

  const task = fetchRssSourceFresh(source, cached).finally(() => {
    RSS_IN_FLIGHT.delete(source.slug);
  });
  RSS_IN_FLIGHT.set(source.slug, task);
  return task;
}

interface SteamNewsApiResponse {
  appnews?: {
    appid?: number;
    newsitems?: Array<{
      gid?: string;
      title?: string;
      url?: string;
      author?: string;
      contents?: string;
      feedlabel?: string;
      date?: number;
    }>;
  };
}

function buildSteamGameImageUrl(appId: number): string {
  return `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`;
}

async function fetchSteamAppUpdatesFresh(
  app: SteamAppConfig,
  cached: CacheEntry<NormalizedSteamUpdate> | undefined,
): Promise<{
  items: NormalizedSteamUpdate[];
  status: SourceFetchStatus;
}> {
  const endpoint = new URL(
    'https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/',
  );
  endpoint.searchParams.set('appid', String(app.appId));
  endpoint.searchParams.set('count', String(MAX_UPDATES_PER_APP));
  endpoint.searchParams.set('maxlength', '600');
  endpoint.searchParams.set('feeds', 'steam_community_announcements');

  try {
    const response = await fetchWithTimeout(endpoint.toString());
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const json = (await response.json()) as SteamNewsApiResponse;
    const rawItems = Array.isArray(json.appnews?.newsitems)
      ? json.appnews.newsitems
      : [];

    const gameImageUrl = buildSteamGameImageUrl(app.appId);
    const normalized: NormalizedSteamUpdate[] = [];
    for (const entry of rawItems) {
      const title = stripHtmlToPlainText(entry.title ?? '', 180);
      const url = sanitizeExternalUrl(entry.url);
      if (!title || !url) {
        continue;
      }

      const excerpt = stripSteamMarkupToPlainText(
        entry.contents ?? '',
        MAX_UPDATE_EXCERPT_LENGTH,
      );
      const publishedMs =
        typeof entry.date === 'number' && Number.isFinite(entry.date)
          ? entry.date * 1000
          : 0;
      const author = entry.author
        ? stripHtmlToPlainText(entry.author, 80) || null
        : null;
      const feedLabel = stripHtmlToPlainText(
        entry.feedlabel ?? 'Community Announcements',
        60,
      );

      normalized.push({
        id: `steam-${app.appId}-${entry.gid ?? makeStableId('u', url)}`,
        appId: app.appId,
        gameName: app.name,
        gameSlug: app.slug,
        gameImageUrl,
        title,
        excerpt,
        url,
        author,
        feedLabel,
        category: classifySteamUpdate(title, excerpt),
        publishedAt: new Date(publishedMs).toISOString(),
      });
    }

    STEAM_CACHE.set(app.appId, { items: normalized, fetchedAt: Date.now() });
    return {
      items: normalized,
      status: {
        slug: String(app.appId),
        name: app.name,
        status: 'ok',
        itemCount: normalized.length,
      },
    };
  } catch (err) {
    if (cached && Date.now() - cached.fetchedAt < STALE_TTL_MS) {
      return {
        items: cached.items,
        status: {
          slug: String(app.appId),
          name: app.name,
          status: 'stale',
          itemCount: cached.items.length,
          message: 'Serving cached announcements while Steam is temporarily unreachable.',
        },
      };
    }
    const reason =
      err instanceof Error && err.name === 'AbortError'
        ? 'Timed out while loading Steam announcements.'
        : 'Steam announcements temporarily unavailable.';
    return {
      items: [],
      status: {
        slug: String(app.appId),
        name: app.name,
        status: 'error',
        itemCount: 0,
        message: reason,
      },
    };
  }
}

async function loadSteamAppUpdates(app: SteamAppConfig): Promise<{
  items: NormalizedSteamUpdate[];
  status: SourceFetchStatus;
}> {
  const now = Date.now();
  const cached = STEAM_CACHE.get(app.appId);
  if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
    return {
      items: cached.items,
      status: {
        slug: String(app.appId),
        name: app.name,
        status: 'ok',
        itemCount: cached.items.length,
      },
    };
  }

  const existing = STEAM_IN_FLIGHT.get(app.appId);
  if (existing) {
    return existing;
  }

  const task = fetchSteamAppUpdatesFresh(app, cached).finally(() => {
    STEAM_IN_FLIGHT.delete(app.appId);
  });
  STEAM_IN_FLIGHT.set(app.appId, task);
  return task;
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

export function createNewsHubRouter(): Router {
  const router = Router();

  router.use((req: Request, res: Response, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=60');

    const clientIp = resolveClientIp(req);
    const { limited, remaining, retryAfterSec } = checkRateLimit(
      `news:${clientIp}`,
      {
        maxRequests: RATE_LIMIT_MAX_REQUESTS,
        windowMs: RATE_LIMIT_WINDOW_MS,
      },
    );
    res.setHeader('X-RateLimit-Limit', String(RATE_LIMIT_MAX_REQUESTS));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (limited) {
      sendError(
        res,
        429,
        'LOCAL_RATE_LIMITED',
        `Too many News Hub requests. Please wait ${retryAfterSec} seconds and retry.`,
        retryAfterSec,
      );
      return;
    }
    next();
  });

  // Read-only metadata describing allowed RSS publishers and curated Steam games
  router.get('/sources', (_req, res) => {
    res.json({
      publishers: RSS_SOURCES.map(({ slug, name, siteUrl }) => ({
        slug,
        name,
        siteUrl,
      })),
      steamApps: STEAM_APPS.map(({ appId, name, slug }) => ({
        appId,
        name,
        slug,
        imageUrl: buildSteamGameImageUrl(appId),
      })),
      updateCategories: [
        'Patch Notes',
        'Major Update',
        'DLC',
        'Developer Announcement',
        'Announcement',
      ],
    });
  });

  // Gaming News aggregated from fixed RSS allowlist
  router.get('/articles', async (req, res) => {
    const rawSource =
      typeof req.query.source === 'string'
        ? req.query.source.trim().toLowerCase()
        : '';
    const rawCategory =
      typeof req.query.category === 'string'
        ? req.query.category.trim().toLowerCase()
        : '';
    const rawQuery =
      typeof req.query.q === 'string' ? req.query.q.trim() : '';

    if (rawQuery.length > 100) {
      sendError(
        res,
        400,
        'INVALID_QUERY',
        'Search query must be 100 characters or fewer.',
      );
      return;
    }

    if (rawCategory.length > MAX_FILTER_LENGTH) {
      sendError(
        res,
        400,
        'INVALID_CATEGORY',
        `Category filter must be ${MAX_FILTER_LENGTH} characters or fewer.`,
      );
      return;
    }

    if (rawSource && rawSource !== 'all' && !RSS_SOURCE_MAP.has(rawSource)) {
      sendError(
        res,
        400,
        'INVALID_SOURCE',
        'Unsupported news publisher filter.',
      );
      return;
    }

    const page = parsePositiveInt(req.query.page, 1, 1, 20);
    const pageSize = parsePositiveInt(
      req.query.page_size,
      DEFAULT_PAGE_SIZE,
      1,
      MAX_PAGE_SIZE,
    );

    const selectedSources =
      rawSource && rawSource !== 'all'
        ? [RSS_SOURCE_MAP.get(rawSource)!]
        : [...RSS_SOURCES];

    const results = await Promise.all(selectedSources.map(loadRssSource));
    const sourcesStatus = results.map((entry) => entry.status);

    // Deduplicate by ID and canonical URL, then sort newest first
    const seenIds = new Set<string>();
    const seenUrls = new Set<string>();
    const allArticles: NormalizedNewsArticle[] = [];
    for (const entry of results) {
      for (const item of entry.items) {
        if (seenIds.has(item.id) || seenUrls.has(item.url)) continue;
        seenIds.add(item.id);
        seenUrls.add(item.url);
        allArticles.push(item);
      }
    }

    allArticles.sort(
      (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
    );
    const bounded = allArticles.slice(0, MAX_TOTAL_ARTICLES);

    // Build available categories from the loaded unfiltered pool
    const categoriesSet = new Set<string>();
    for (const item of bounded) {
      categoriesSet.add(item.category);
    }
    const availableCategories = Array.from(categoriesSet).sort();

    const needle = rawQuery.toLowerCase();
    const filtered = bounded.filter((article) => {
      if (
        rawCategory &&
        rawCategory !== 'all' &&
        article.category.toLowerCase() !== rawCategory
      ) {
        return false;
      }
      if (needle) {
        const haystack =
          `${article.title} ${article.excerpt} ${article.sourceName} ${article.category}`.toLowerCase();
        if (!haystack.includes(needle)) {
          return false;
        }
      }
      return true;
    });

    const allFailed =
      sourcesStatus.length > 0 &&
      sourcesStatus.every((s) => s.status === 'error') &&
      filtered.length === 0;
    if (allFailed) {
      sendError(
        res,
        502,
        'ALL_FEEDS_UNAVAILABLE',
        'Gaming news feeds are temporarily unavailable. Please retry in a moment.',
      );
      return;
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    res.json({
      items,
      total,
      page,
      pageSize,
      totalPages,
      hasNextPage: start + pageSize < total,
      hasPreviousPage: page > 1,
      availableCategories,
      sourcesStatus,
    });
  });

  // Game Updates aggregated from public Steam News API allowlist
  router.get('/updates', async (req, res) => {
    const rawAppId =
      typeof req.query.appid === 'string' ? req.query.appid.trim() : '';
    const rawType =
      typeof req.query.type === 'string' ? req.query.type.trim().toLowerCase() : '';
    const rawQuery =
      typeof req.query.q === 'string' ? req.query.q.trim() : '';

    if (rawQuery.length > 100) {
      sendError(
        res,
        400,
        'INVALID_QUERY',
        'Search query must be 100 characters or fewer.',
      );
      return;
    }

    if (rawType.length > MAX_FILTER_LENGTH) {
      sendError(
        res,
        400,
        'INVALID_TYPE',
        `Update type filter must be ${MAX_FILTER_LENGTH} characters or fewer.`,
      );
      return;
    }

    let selectedApps: SteamAppConfig[] = [...STEAM_APPS];
    if (rawAppId && rawAppId !== 'all') {
      if (!/^\d+$/.test(rawAppId)) {
        sendError(res, 400, 'INVALID_APP_ID', 'Invalid Steam App ID format.');
        return;
      }
      const parsedId = Number.parseInt(rawAppId, 10);
      const matched = STEAM_APP_MAP.get(parsedId);
      if (!matched) {
        sendError(
          res,
          400,
          'INVALID_APP_ID',
          'Requested Steam App ID is not in the curated News Hub allowlist.',
        );
        return;
      }
      selectedApps = [matched];
    }

    const page = parsePositiveInt(req.query.page, 1, 1, 20);
    const pageSize = parsePositiveInt(
      req.query.page_size,
      DEFAULT_PAGE_SIZE,
      1,
      MAX_PAGE_SIZE,
    );

    const results = await Promise.all(selectedApps.map(loadSteamAppUpdates));
    const sourcesStatus = results.map((entry) => entry.status);

    // Deduplicate Steam announcements by ID and URL before sorting
    const seenIds = new Set<string>();
    const seenUrls = new Set<string>();
    const allUpdates: NormalizedSteamUpdate[] = [];
    for (const entry of results) {
      for (const item of entry.items) {
        if (seenIds.has(item.id) || seenUrls.has(item.url)) continue;
        seenIds.add(item.id);
        seenUrls.add(item.url);
        allUpdates.push(item);
      }
    }

    allUpdates.sort(
      (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
    );

    const needle = rawQuery.toLowerCase();
    const filtered = allUpdates.filter((update) => {
      if (
        rawType &&
        rawType !== 'all' &&
        update.category.toLowerCase() !== rawType
      ) {
        return false;
      }
      if (needle) {
        const haystack =
          `${update.title} ${update.excerpt} ${update.gameName} ${update.category}`.toLowerCase();
        if (!haystack.includes(needle)) {
          return false;
        }
      }
      return true;
    });

    const allFailed =
      sourcesStatus.length > 0 &&
      sourcesStatus.every((s) => s.status === 'error') &&
      filtered.length === 0;
    if (allFailed) {
      sendError(
        res,
        502,
        'STEAM_UNAVAILABLE',
        'Steam announcements are temporarily unavailable. Please retry in a moment.',
      );
      return;
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    res.json({
      items,
      total,
      page,
      pageSize,
      totalPages,
      hasNextPage: start + pageSize < total,
      hasPreviousPage: page > 1,
      sourcesStatus,
    });
  });

  return router;
}
