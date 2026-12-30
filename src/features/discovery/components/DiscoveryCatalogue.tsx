import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchGameCatalogue } from '../services/discoveryApi';
import { useDiscoveryStorage } from '../hooks/useDiscoveryStorage';
import { DiscoverySearchShell } from './DiscoverySearchShell';
import { GameCard, GameCardSkeleton } from './GameCard';
import { DiscoveryPagination } from './DiscoveryPagination';
import { DiscoveryErrorState } from './DiscoveryErrorState';
import {
  DISCOVERY_SORT_OPTIONS,
  type DiscoverySortOption,
  type GameSummary,
} from '../types/discovery.types';

const VALID_SORTS = new Set<string>(DISCOVERY_SORT_OPTIONS.map((o) => o.slug));

export interface DiscoveryCatalogueProps {
  heading?: string;
  autoFocusSearch?: boolean;
}

export function DiscoveryCatalogue({
  heading = 'Game catalogue',
  autoFocusSearch = false,
}: DiscoveryCatalogueProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    preferences,
    isFavourite,
    toggleFavourite,
    getCollectionItem,
    upsertCollectionItem,
    removeCollectionItem,
  } = useDiscoveryStorage();

  const query = searchParams.get('q') ?? '';
  const genre = searchParams.get('genre') ?? 'all';
  const platform = searchParams.get('platform') ?? preferences.defaultPlatform;
  const releaseWindow = searchParams.get('release') ?? 'all';
  const minRating = searchParams.get('min_rating') ?? '0';
  const metacriticMin = searchParams.get('metacritic_min') ?? '0';
  const rawSort = searchParams.get('sort') ?? preferences.defaultSort;
  const sort: DiscoverySortOption = VALID_SORTS.has(rawSort)
    ? (rawSort as DiscoverySortOption)
    : preferences.defaultSort;

  const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const [games, setGames] = useState<GameSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalIsExact, setTotalIsExact] = useState(true);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [filterNotice, setFilterNotice] = useState<string | null>(null);
  const [sourceAttribution, setSourceAttribution] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  const handleUpdate = useCallback(
    (next: {
      query?: string;
      genre?: string;
      platform?: string;
      releaseWindow?: string;
      minRating?: string;
      metacriticMin?: string;
      sort?: DiscoverySortOption;
      page?: number;
    }) => {
      setSearchParams(
        (prev) => {
          const updated = new URLSearchParams(prev);

          if (next.query !== undefined) {
            if (next.query) updated.set('q', next.query);
            else updated.delete('q');
          }
          if (next.genre !== undefined) {
            if (next.genre !== 'all') updated.set('genre', next.genre);
            else updated.delete('genre');
          }
          if (next.platform !== undefined) {
            if (next.platform !== preferences.defaultPlatform) {
              updated.set('platform', next.platform);
            } else {
              updated.delete('platform');
            }
          }
          if (next.releaseWindow !== undefined) {
            if (next.releaseWindow !== 'all') {
              updated.set('release', next.releaseWindow);
            } else {
              updated.delete('release');
            }
          }
          if (next.minRating !== undefined) {
            if (next.minRating !== '0') {
              updated.set('min_rating', next.minRating);
            } else {
              updated.delete('min_rating');
            }
          }
          if (next.metacriticMin !== undefined) {
            if (next.metacriticMin !== '0') {
              updated.set('metacritic_min', next.metacriticMin);
            } else {
              updated.delete('metacritic_min');
            }
          }
          if (next.sort !== undefined) {
            if (next.sort !== preferences.defaultSort) {
              updated.set('sort', next.sort);
            } else {
              updated.delete('sort');
            }
          }

          if (next.page !== undefined) {
            if (next.page > 1) updated.set('page', String(next.page));
            else updated.delete('page');
          } else {
            updated.delete('page');
          }

          return updated;
        },
        { replace: true },
      );
    },
    [setSearchParams, preferences.defaultPlatform, preferences.defaultSort],
  );

  const handleReset = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const handleToggleCollection = useCallback(
    (game: GameSummary) => {
      if (getCollectionItem(game.slug)) {
        removeCollectionItem(game.slug);
      } else {
        upsertCollectionItem(game, 'want_to_play');
      }
    },
    [getCollectionItem, removeCollectionItem, upsertCollectionItem],
  );

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    const parsedMinRating = Number.parseFloat(minRating);
    const safeMinRating =
      Number.isFinite(parsedMinRating) &&
      parsedMinRating > 0 &&
      parsedMinRating <= 5
        ? parsedMinRating
        : undefined;

    const parsedMetacriticMin = Number.parseInt(metacriticMin, 10);
    const safeMetacriticMin =
      Number.isFinite(parsedMetacriticMin) &&
      parsedMetacriticMin > 0 &&
      parsedMetacriticMin <= 100
        ? parsedMetacriticMin
        : undefined;

    fetchGameCatalogue(
      {
        query: query || undefined,
        genre: genre !== 'all' ? genre : undefined,
        platform,
        releaseWindow: releaseWindow !== 'all' ? releaseWindow : undefined,
        minRating: safeMinRating,
        metacriticMin: safeMetacriticMin,
        sort,
        page,
        pageSize: preferences.pageSize,
      },
      controller.signal,
    )
      .then((result) => {
        setGames(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        setTotalIsExact(result.totalIsExact ?? true);
        setHasNextPage(result.hasNextPage ?? page < result.totalPages);
        setHasPreviousPage(result.hasPreviousPage ?? page > 1);
        setFilterNotice(result.filterNotice ?? null);
        setSourceAttribution(result.sourceAttribution ?? null);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setGames([]);
        setTotal(0);
        setTotalPages(1);
        setTotalIsExact(true);
        setHasNextPage(false);
        setHasPreviousPage(false);
        setFilterNotice(null);
        setError(err);
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [
    query,
    genre,
    platform,
    releaseWindow,
    minRating,
    metacriticMin,
    sort,
    page,
    preferences.pageSize,
    retryCounter,
  ]);

  const handlePageChange = (nextPage: number) => {
    handleUpdate({ page: nextPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      <DiscoverySearchShell
        query={query}
        genre={genre}
        platform={platform}
        releaseWindow={releaseWindow}
        minRating={minRating}
        metacriticMin={metacriticMin}
        sort={sort}
        defaultPlatform={preferences.defaultPlatform}
        defaultSort={preferences.defaultSort}
        onUpdate={handleUpdate}
        onReset={handleReset}
        isLoading={isLoading}
        autoFocus={autoFocusSearch}
      />

      <section aria-labelledby="discovery-results-heading" className="space-y-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2
            id="discovery-results-heading"
            className="font-display text-xl font-semibold text-[#F1F5F9]"
          >
            {query ? `Results for “${query}”` : heading}
          </h2>
          <p className="text-xs text-[#6E768E] tabular-nums">
            {isLoading
              ? 'Loading games…'
              : error
                ? 'Connection unavailable'
                : totalIsExact
                  ? `${total.toLocaleString()} titles${sourceAttribution ? ` · ${sourceAttribution}` : ''}`
                  : `${games.length} matching on page ${page} · RAWG user rating filter active`}
          </p>
        </div>

        {filterNotice && !isLoading && !error ? (
          <p className="rounded-lg border border-[#222634] bg-[#11131A] px-4 py-3 text-xs leading-relaxed text-[#8B93A9]">
            {filterNotice}
          </p>
        ) : null}

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: Math.min(8, preferences.pageSize) }).map(
              (_, index) => (
                <GameCardSkeleton key={index} />
              ),
            )}
          </div>
        ) : error ? (
          <DiscoveryErrorState
            error={error}
            onRetry={() => setRetryCounter((count) => count + 1)}
          />
        ) : games.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#31374A] bg-[#11131A]/60 px-6 py-14 text-center">
            <h3 className="font-display text-lg font-medium text-[#F1F5F9]">
              {page > 1
                ? `No matching games on page ${page}`
                : 'No matching games found'}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#8B93A9]">
              {page > 1
                ? 'This page exceeds the available results for your current filters. Go back to the first page while keeping your search and filters.'
                : 'Try adjusting your search query, lowering the RAWG user rating or Metacritic filter, or selecting a broader genre or platform.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {page > 1 ? (
                <button
                  type="button"
                  onClick={() => handlePageChange(1)}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-[#3B82F6] px-4 text-sm font-medium text-white gv-transition hover:bg-[#2563EB] cursor-pointer"
                >
                  Return to page 1
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#222634] bg-[#161923] px-4 text-sm font-medium text-[#F1F5F9] gv-transition hover:border-[#31374A] cursor-pointer"
              >
                Reset all filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {games.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  isFavourite={isFavourite(game.slug)}
                  inCollection={Boolean(getCollectionItem(game.slug))}
                  onToggleFavourite={toggleFavourite}
                  onToggleCollection={handleToggleCollection}
                />
              ))}
            </div>

            <DiscoveryPagination
              page={page}
              totalPages={totalPages}
              totalItems={total}
              itemCount={games.length}
              pageSize={preferences.pageSize}
              totalIsExact={totalIsExact}
              hasNextPage={hasNextPage}
              hasPreviousPage={hasPreviousPage}
              onPageChange={handlePageChange}
              disabled={isLoading}
            />
          </>
        )}
      </section>
    </div>
  );
}
