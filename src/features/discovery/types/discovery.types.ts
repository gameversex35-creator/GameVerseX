/**
 * Game Discovery module domain types.
 * Aligned with the secure RAWG proxy and future Python FastAPI + PostgreSQL contracts.
 * Kept strictly isolated from the Marketplace module.
 */

export type GameSourceProvider = 'rawg' | 'igdb';

export type DiscoverySortOption =
  | 'relevance'
  | 'popularity'
  | 'release_date'
  | 'highest_rated'
  | 'metacritic'
  | 'title_asc';

export interface GameScreenshot {
  id: string;
  imageUrl: string;
}

export interface GameSummary {
  id: string;
  slug: string;
  title: string;
  genres: string[];
  platforms: string[];
  releaseDate: string | null;
  sourceProvider: GameSourceProvider;
  coverImageUrl: string | null;
  rating: number | null;
  ratingTop: number;
  ratingsCount: number | null;
  metacriticScore: number | null;
  addedCount: number | null;
}

export interface GameDetail extends GameSummary {
  summary: string | null;
  backgroundImageAdditionalUrl: string | null;
  developers: string[];
  publishers: string[];
  tags: string[];
  websiteUrl: string | null;
  metacriticUrl: string | null;
  esrbRating: string | null;
  screenshots: GameScreenshot[];
  minimumRequirements: string | null;
  recommendedRequirements: string | null;
  sourceAttribution?: string;
}

export interface FilterOption {
  slug: string;
  label: string;
}

export interface DiscoveryFiltersTaxonomy {
  configured: boolean;
  sourceProvider: GameSourceProvider;
  genres: FilterOption[];
  platforms: FilterOption[];
  releaseWindows: FilterOption[];
  ratingOptions?: FilterOption[];
  metacriticOptions?: FilterOption[];
  sortOptions: FilterOption[];
}

export interface DiscoveryFilterParams {
  query?: string;
  genre?: string;
  platform?: string;
  releaseWindow?: string;
  /** Minimum RAWG user rating (0–5). Kept strictly separate from Metacritic. */
  minRating?: number;
  /** Minimum Metacritic score (0–100). Filtered natively via RAWG's metacritic field. */
  metacriticMin?: number;
  sort?: DiscoverySortOption;
  page?: number;
  pageSize?: number;
}

export interface RecommendationRequest {
  /** Provided by shared GameVerse X account service once connected. */
  subjectId: string | null;
  limit?: number;
  preferredGenres?: string[];
}

export type CollectionStatus = 'want_to_play' | 'playing' | 'completed';

export interface SavedGameEntry {
  id: string;
  slug: string;
  title: string;
  coverImageUrl: string | null;
  genres: string[];
  platforms: string[];
  releaseDate: string | null;
  rating: number | null;
  metacriticScore: number | null;
  sourceProvider: GameSourceProvider;
  savedAt: string;
  collectionStatus?: CollectionStatus;
}

export interface DiscoveryPreferences {
  defaultPlatform: string;
  defaultSort: DiscoverySortOption;
  pageSize: number;
}

export const DISCOVERY_GENRE_OPTIONS: readonly FilterOption[] = [
  { slug: 'all', label: 'All Genres' },
  { slug: 'action', label: 'Action' },
  { slug: 'rpg', label: 'RPG' },
  { slug: 'strategy', label: 'Strategy' },
  { slug: 'simulation', label: 'Simulation' },
  { slug: 'indie', label: 'Indie' },
  { slug: 'adventure', label: 'Adventure' },
  { slug: 'shooter', label: 'Shooter' },
] as const;

export const DISCOVERY_PLATFORM_OPTIONS: readonly FilterOption[] = [
  { slug: 'windows-pc', label: 'Windows PC' },
  { slug: 'steamos-linux', label: 'SteamOS / Linux' },
  { slug: 'macos', label: 'macOS' },
  { slug: 'pc-all', label: 'All Desktop Platforms' },
] as const;

export const DISCOVERY_RELEASE_OPTIONS: readonly FilterOption[] = [
  { slug: 'all', label: 'Any Release Window' },
  { slug: 'upcoming', label: 'Upcoming' },
  { slug: 'this-year', label: 'This Year' },
  { slug: 'past-12-months', label: 'Past 12 Months' },
  { slug: 'classic', label: 'Classic (Pre-2020)' },
] as const;

export const DISCOVERY_RATING_OPTIONS: readonly FilterOption[] = [
  { slug: '0', label: 'Any RAWG Rating' },
  { slug: '3', label: '3.0+ / 5' },
  { slug: '3.5', label: '3.5+ / 5' },
  { slug: '4', label: '4.0+ / 5' },
  { slug: '4.5', label: '4.5+ / 5' },
] as const;

export const DISCOVERY_METACRITIC_OPTIONS: readonly FilterOption[] = [
  { slug: '0', label: 'Any Metacritic' },
  { slug: '60', label: '60+ / 100' },
  { slug: '75', label: '75+ / 100' },
  { slug: '85', label: '85+ / 100' },
  { slug: '90', label: '90+ / 100' },
] as const;

export const DISCOVERY_SORT_OPTIONS: readonly FilterOption[] = [
  { slug: 'relevance', label: 'Relevance' },
  { slug: 'popularity', label: 'Most Popular' },
  { slug: 'release_date', label: 'Latest Releases' },
  { slug: 'highest_rated', label: 'Highest Rated' },
  { slug: 'metacritic', label: 'Metacritic Score' },
  { slug: 'title_asc', label: 'Title (A–Z)' },
] as const;

export const DEFAULT_DISCOVERY_PREFERENCES: DiscoveryPreferences = {
  defaultPlatform: 'windows-pc',
  defaultSort: 'popularity',
  pageSize: 12,
};
