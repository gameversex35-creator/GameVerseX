import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal, Trash2 } from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { DISCOVERY_ROUTES } from '../discoveryRoutes';
import { DiscoverySubNav } from '../components/DiscoverySubNav';
import { GameCard } from '../components/GameCard';
import { useDiscoveryStorage } from '../hooks/useDiscoveryStorage';
import {
  DISCOVERY_PLATFORM_OPTIONS,
  DISCOVERY_SORT_OPTIONS,
  type CollectionStatus,
  type DiscoverySortOption,
  type GameSummary,
  type SavedGameEntry,
} from '../types/discovery.types';

type CollectionTab = 'collection' | 'favourites' | 'recent';

function entryToSummary(entry: SavedGameEntry): GameSummary {
  return {
    id: entry.id,
    slug: entry.slug,
    title: entry.title,
    genres: entry.genres,
    platforms: entry.platforms,
    releaseDate: entry.releaseDate,
    sourceProvider: entry.sourceProvider,
    coverImageUrl: entry.coverImageUrl,
    rating: entry.rating,
    ratingTop: 5,
    ratingsCount: null,
    metacriticScore: entry.metacriticScore,
    addedCount: null,
  };
}

export function DiscoveryCollectionPage() {
  const {
    favourites,
    collection,
    recentlyViewed,
    preferences,
    isFavourite,
    toggleFavourite,
    getCollectionItem,
    upsertCollectionItem,
    removeCollectionItem,
    clearRecentlyViewed,
    updatePreferences,
  } = useDiscoveryStorage();

  const [activeTab, setActiveTab] = useState<CollectionTab>('collection');
  const [statusFilter, setStatusFilter] = useState<'all' | CollectionStatus>('all');

  const handleToggleCollection = (game: GameSummary) => {
    if (getCollectionItem(game.slug)) {
      removeCollectionItem(game.slug);
    } else {
      upsertCollectionItem(game, 'want_to_play');
    }
  };

  const filteredCollection =
    statusFilter === 'all'
      ? collection
      : collection.filter((item) => item.collectionStatus === statusFilter);

  const visibleList: SavedGameEntry[] =
    activeTab === 'collection'
      ? filteredCollection
      : activeTab === 'favourites'
        ? favourites
        : recentlyViewed;

  return (
    <AppShell>
    <div className="gv-enter">
      <section className="border-b border-[#222634] py-8 sm:py-10">
        <Container>
          <p className="mb-2 text-xs font-medium tracking-[0.06em] text-[#60A5FA]">
            Game Discovery · Library
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F1F5F9] sm:text-4xl">
            My game collection
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#A1A8BC]">
            Manage your saved games, favourites, recently viewed history, and browsing preferences.
          </p>
          <p className="mt-3 text-xs text-[#6E768E]">
            Saved locally in this browser.
          </p>
        </Container>
      </section>

      <section className="py-8 sm:py-10">
        <Container className="space-y-8">
          <DiscoverySubNav />

          {/* Section tabs */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Collection sections"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#222634] bg-[#11131A] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'collection'}
                onClick={() => setActiveTab('collection')}
                className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap gv-transition cursor-pointer ${
                  activeTab === 'collection'
                    ? 'bg-[#1D2433] text-[#F1F5F9]'
                    : 'text-[#8B93A9] hover:text-[#F1F5F9]'
                }`}
              >
                Collection ({collection.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'favourites'}
                onClick={() => setActiveTab('favourites')}
                className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap gv-transition cursor-pointer ${
                  activeTab === 'favourites'
                    ? 'bg-[#1D2433] text-[#F1F5F9]'
                    : 'text-[#8B93A9] hover:text-[#F1F5F9]'
                }`}
              >
                Favourites ({favourites.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'recent'}
                onClick={() => setActiveTab('recent')}
                className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap gv-transition cursor-pointer ${
                  activeTab === 'recent'
                    ? 'bg-[#1D2433] text-[#F1F5F9]'
                    : 'text-[#8B93A9] hover:text-[#F1F5F9]'
                }`}
              >
                Recently viewed ({recentlyViewed.length})
              </button>
            </div>

            {activeTab === 'collection' && collection.length > 0 ? (
              <label className="flex items-center gap-2 text-xs text-[#8B93A9]">
                <span>Status</span>
                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as 'all' | CollectionStatus,
                    )
                  }
                  className="h-9 rounded-lg border border-[#222634] bg-[#11131A] px-3 text-xs text-[#F1F5F9] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="all">All statuses</option>
                  <option value="want_to_play">Want to play</option>
                  <option value="playing">Playing</option>
                  <option value="completed">Completed</option>
                </select>
              </label>
            ) : activeTab === 'recent' && recentlyViewed.length > 0 ? (
              <button
                type="button"
                onClick={clearRecentlyViewed}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#222634] bg-[#11131A] px-3 text-xs font-medium text-[#A1A8BC] gv-transition hover:border-[#31374A] hover:text-[#F1F5F9] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear history</span>
              </button>
            ) : null}
          </div>

          {visibleList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#31374A] bg-[#11131A]/60 px-6 py-14 text-center">
              <h2 className="font-display text-lg font-medium text-[#F1F5F9]">
                {activeTab === 'collection'
                  ? 'Your game collection is empty'
                  : activeTab === 'favourites'
                    ? 'No favourite games saved yet'
                    : 'No recently viewed games'}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#8B93A9]">
                {activeTab === 'recent'
                  ? 'Open any game detail page from the catalogue and it will appear here automatically.'
                  : 'Browse the Game Discovery catalogue to save games locally in this browser.'}
              </p>
              <div className="mt-6">
                <ButtonLink to={DISCOVERY_ROUTES.discovery} variant="primary" size="md">
                  Browse catalogue
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleList.map((entry) => {
                const summary = entryToSummary(entry);
                return (
                  <GameCard
                    key={`${activeTab}-${entry.slug}`}
                    game={summary}
                    isFavourite={isFavourite(entry.slug)}
                    inCollection={Boolean(getCollectionItem(entry.slug))}
                    onToggleFavourite={toggleFavourite}
                    onToggleCollection={handleToggleCollection}
                  />
                );
              })}
            </div>
          )}

          {/* Persistent local discovery preferences */}
          <section
            aria-labelledby="discovery-preferences-heading"
            className="rounded-xl border border-[#222634] bg-[#11131A] p-6"
          >
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                className="h-4 w-4 text-[#60A5FA]"
                aria-hidden="true"
              />
              <h2
                id="discovery-preferences-heading"
                className="font-display text-base font-semibold text-[#F1F5F9]"
              >
                Discovery preferences
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#6E768E]">
              Applied automatically when visiting{' '}
              <Link to={DISCOVERY_ROUTES.discovery} className="text-[#60A5FA] hover:underline">
                /discovery
              </Link>
              . Stored in local browser storage.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#8B93A9]">Default platform</span>
                <select
                  value={preferences.defaultPlatform}
                  onChange={(event) =>
                    updatePreferences({ defaultPlatform: event.target.value })
                  }
                  className="h-10 rounded-lg border border-[#222634] bg-[#090A0F] px-3 text-sm text-[#F1F5F9] focus:border-[#3B82F6] focus:outline-none"
                >
                  {DISCOVERY_PLATFORM_OPTIONS.map((option) => (
                    <option key={option.slug} value={option.slug}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#8B93A9]">Default sort</span>
                <select
                  value={preferences.defaultSort}
                  onChange={(event) =>
                    updatePreferences({
                      defaultSort: event.target.value as DiscoverySortOption,
                    })
                  }
                  className="h-10 rounded-lg border border-[#222634] bg-[#090A0F] px-3 text-sm text-[#F1F5F9] focus:border-[#3B82F6] focus:outline-none"
                >
                  {DISCOVERY_SORT_OPTIONS.map((option) => (
                    <option key={option.slug} value={option.slug}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#8B93A9]">Games per page</span>
                <select
                  value={preferences.pageSize}
                  onChange={(event) =>
                    updatePreferences({
                      pageSize: Number.parseInt(event.target.value, 10),
                    })
                  }
                  className="h-10 rounded-lg border border-[#222634] bg-[#090A0F] px-3 text-sm text-[#F1F5F9] focus:border-[#3B82F6] focus:outline-none"
                >
                  {[8, 12, 16, 20].map((size) => (
                    <option key={size} value={size}>
                      {size} games
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>
        </Container>
      </section>
    </div>
    </AppShell>
  );
}
