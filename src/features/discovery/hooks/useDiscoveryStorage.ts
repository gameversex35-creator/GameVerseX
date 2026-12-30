import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_DISCOVERY_PREFERENCES,
  type CollectionStatus,
  type DiscoveryPreferences,
  type DiscoverySortOption,
  type GameSummary,
  type SavedGameEntry,
} from '../types/discovery.types';

const STORAGE_KEYS = {
  favourites: 'gvx.discovery.favourites.v1',
  collection: 'gvx.discovery.collection.v1',
  recent: 'gvx.discovery.recent.v1',
  preferences: 'gvx.discovery.preferences.v1',
} as const;

const SYNC_EVENT = 'gvx-discovery-storage-change';
const MAX_RECENT_ITEMS = 12;

const VALID_SORTS: readonly DiscoverySortOption[] = [
  'relevance',
  'popularity',
  'release_date',
  'highest_rated',
  'metacritic',
  'title_asc',
];

const VALID_PLATFORMS = [
  'windows-pc',
  'steamos-linux',
  'macos',
  'pc-all',
] as const;

const VALID_COLLECTION_STATUSES: readonly CollectionStatus[] = [
  'want_to_play',
  'playing',
  'completed',
];

function isValidSavedGame(entry: unknown): entry is SavedGameEntry {
  if (!entry || typeof entry !== 'object') {
    return false;
  }
  const obj = entry as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.slug === 'string' &&
    typeof obj.title === 'string' &&
    Array.isArray(obj.genres) &&
    Array.isArray(obj.platforms) &&
    typeof obj.savedAt === 'string'
  );
}

function readSavedGames(key: string): SavedGameEntry[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidSavedGame);
  } catch {
    return [];
  }
}

function normalizePreferences(
  raw: Partial<DiscoveryPreferences> | null | undefined,
): DiscoveryPreferences {
  const defaultSort =
    raw?.defaultSort && VALID_SORTS.includes(raw.defaultSort)
      ? raw.defaultSort
      : DEFAULT_DISCOVERY_PREFERENCES.defaultSort;
  const candidatePlatform =
    typeof raw?.defaultPlatform === 'string' ? raw.defaultPlatform.trim() : '';
  const defaultPlatform = (VALID_PLATFORMS as readonly string[]).includes(
    candidatePlatform,
  )
    ? candidatePlatform
    : DEFAULT_DISCOVERY_PREFERENCES.defaultPlatform;
  const pageSize =
    typeof raw?.pageSize === 'number' && [8, 12, 16, 20].includes(raw.pageSize)
      ? raw.pageSize
      : DEFAULT_DISCOVERY_PREFERENCES.pageSize;
  return { defaultPlatform, defaultSort, pageSize };
}

function readPreferences(): DiscoveryPreferences {
  if (typeof window === 'undefined') {
    return DEFAULT_DISCOVERY_PREFERENCES;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.preferences);
    if (!raw) {
      return DEFAULT_DISCOVERY_PREFERENCES;
    }
    return normalizePreferences(JSON.parse(raw) as Partial<DiscoveryPreferences>);
  } catch {
    return DEFAULT_DISCOVERY_PREFERENCES;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    // Ignore storage quota or restricted-mode errors silently
  }
}

function toSavedEntry(
  game: GameSummary,
  collectionStatus?: CollectionStatus,
): SavedGameEntry {
  return {
    id: game.id,
    slug: game.slug,
    title: game.title,
    coverImageUrl: game.coverImageUrl,
    genres: game.genres,
    platforms: game.platforms,
    releaseDate: game.releaseDate,
    rating: game.rating,
    metacriticScore: game.metacriticScore,
    sourceProvider: game.sourceProvider,
    savedAt: new Date().toISOString(),
    collectionStatus,
  };
}

/**
 * Browser-local persistence hook for Game Discovery favourites, collections,
 * recently viewed games, and browsing preferences.
 * Kept free of Firestore/Auth coupling so MongoDB sync can be wired later.
 */
export function useDiscoveryStorage() {
  const [favourites, setFavourites] = useState<SavedGameEntry[]>(() =>
    readSavedGames(STORAGE_KEYS.favourites),
  );
  const [collection, setCollection] = useState<SavedGameEntry[]>(() =>
    readSavedGames(STORAGE_KEYS.collection),
  );
  const [recentlyViewed, setRecentlyViewed] = useState<SavedGameEntry[]>(() =>
    readSavedGames(STORAGE_KEYS.recent),
  );
  const [preferences, setPreferences] = useState<DiscoveryPreferences>(() =>
    readPreferences(),
  );

  useEffect(() => {
    const syncAll = () => {
      setFavourites(readSavedGames(STORAGE_KEYS.favourites));
      setCollection(readSavedGames(STORAGE_KEYS.collection));
      setRecentlyViewed(readSavedGames(STORAGE_KEYS.recent));
      setPreferences(readPreferences());
    };

    const handleStorageEvent = (event: StorageEvent) => {
      if (
        event.key === null ||
        Object.values(STORAGE_KEYS).includes(
          event.key as (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS],
        )
      ) {
        syncAll();
      }
    };

    window.addEventListener(SYNC_EVENT, syncAll);
    window.addEventListener('storage', handleStorageEvent);
    return () => {
      window.removeEventListener(SYNC_EVENT, syncAll);
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, []);

  const isFavourite = useCallback(
    (slug: string) => favourites.some((entry) => entry.slug === slug),
    [favourites],
  );

  const toggleFavourite = useCallback((game: GameSummary) => {
    const current = readSavedGames(STORAGE_KEYS.favourites);
    const exists = current.some((entry) => entry.slug === game.slug);
    const next = exists
      ? current.filter((entry) => entry.slug !== game.slug)
      : [toSavedEntry(game), ...current];
    setFavourites(next);
    writeJson(STORAGE_KEYS.favourites, next);
  }, []);

  const getCollectionItem = useCallback(
    (slug: string) => collection.find((entry) => entry.slug === slug) ?? null,
    [collection],
  );

  const upsertCollectionItem = useCallback(
    (game: GameSummary, status: CollectionStatus = 'want_to_play') => {
      const safeStatus: CollectionStatus = VALID_COLLECTION_STATUSES.includes(
        status,
      )
        ? status
        : 'want_to_play';
      const current = readSavedGames(STORAGE_KEYS.collection);
      const entry = toSavedEntry(game, safeStatus);
      const next = [entry, ...current.filter((item) => item.slug !== game.slug)];
      setCollection(next);
      writeJson(STORAGE_KEYS.collection, next);
    },
    [],
  );

  const removeCollectionItem = useCallback((slug: string) => {
    const current = readSavedGames(STORAGE_KEYS.collection);
    const next = current.filter((item) => item.slug !== slug);
    setCollection(next);
    writeJson(STORAGE_KEYS.collection, next);
  }, []);

  const recordRecentlyViewed = useCallback((game: GameSummary) => {
    const current = readSavedGames(STORAGE_KEYS.recent);
    const entry = toSavedEntry(game);
    const next = [
      entry,
      ...current.filter((item) => item.slug !== game.slug),
    ].slice(0, MAX_RECENT_ITEMS);
    setRecentlyViewed(next);
    writeJson(STORAGE_KEYS.recent, next);
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    writeJson(STORAGE_KEYS.recent, []);
  }, []);

  const updatePreferences = useCallback(
    (partial: Partial<DiscoveryPreferences>) => {
      const next = normalizePreferences({ ...readPreferences(), ...partial });
      setPreferences(next);
      writeJson(STORAGE_KEYS.preferences, next);
    },
    [],
  );

  return {
    storageScope: 'browser_local' as const,
    favourites,
    collection,
    recentlyViewed,
    preferences,
    isFavourite,
    toggleFavourite,
    getCollectionItem,
    upsertCollectionItem,
    removeCollectionItem,
    recordRecentlyViewed,
    clearRecentlyViewed,
    updatePreferences,
  };
}
