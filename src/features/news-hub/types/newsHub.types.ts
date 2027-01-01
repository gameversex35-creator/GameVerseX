export type NewsHubTabId = 'gaming-news' | 'game-updates' | 'upcoming-games';

export type NewsHubReleaseWindow = 'upcoming' | 'this-year' | 'past-12-months';

export interface NewsArticle {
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

export interface SteamGameUpdate {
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

export interface NewsPublisherInfo {
  slug: string;
  name: string;
  siteUrl: string;
}

export interface SteamAppInfo {
  appId: number;
  name: string;
  slug: string;
  imageUrl: string;
}

export interface NewsHubSourcesResponse {
  publishers: NewsPublisherInfo[];
  steamApps: SteamAppInfo[];
  updateCategories: SteamUpdateCategory[];
}

export interface NewsArticlesResponse {
  items: NewsArticle[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  availableCategories: string[];
  sourcesStatus: SourceFetchStatus[];
}

export interface SteamUpdatesResponse {
  items: SteamGameUpdate[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  sourcesStatus: SourceFetchStatus[];
}
