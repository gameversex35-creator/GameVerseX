import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Map as MapIcon,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { UploadMapGuideModal } from '../../components/maps/UploadMapGuideModal';
import { resolveMediaUrl } from '../../config/api';
import { fetchGamesWithMapGuides } from '../../services/mapsApi';
import type { MapGameCollectionItem, PaginationMeta } from '../../types/maps';

export const MapsGamesPage: React.FC = () => {
  const [games, setGames] = useState<MapGameCollectionItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadGames = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchGamesWithMapGuides(debouncedQuery, page, 12);
      setGames(response.data ?? []);
      setPagination(response.pagination ?? null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load games with published map guides.'
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, page]);

  useEffect(() => {
    void loadGames();
  }, [loadGames]);

  return (
    <AppShell searchPlaceholder="Search guides">
      <div className="flex flex-col gap-5">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to="/guides"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Game Guide Hub</span>
            </Link>
            <h1 className="mt-1.5 text-lg sm:text-xl font-bold text-white">
              Maps &amp; Locations
            </h1>
            <p className="mt-0.5 text-xs text-gray-400">
              Browse games with published community map guides and secret
              location walkthroughs.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#18a0fb] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#35b2ff]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Upload Map Guide</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search games with published map guides..."
            aria-label="Search games with published map guides"
            className="w-full rounded-lg border border-white/10 bg-[#171a20] py-2 pl-9 pr-4 text-xs sm:text-[13px] text-gray-100 placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
          />
        </div>

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-xl border border-white/8 bg-[#171a20] p-3"
              >
                <div className="aspect-[16/10] w-full rounded-lg bg-white/8" />
                <div className="mt-3 h-4 w-2/3 rounded bg-white/8" />
                <div className="mt-2 h-3 w-1/3 rounded bg-white/6" />
              </div>
            ))}
          </div>
        )}

        {/* Error & Retry State */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/25 bg-[#171a20] p-8 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-400" />
            <h2 className="mt-3 text-sm font-semibold text-white">
              Unable to Load Map Games
            </h2>
            <p className="mt-1 max-w-md text-xs text-gray-400">{error}</p>
            <button
              type="button"
              onClick={() => void loadGames()}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#20242c] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2a2f3a]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && games.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/8 bg-[#171a20] p-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#18a0fb]/15 text-[#38bdf8]">
              <MapIcon className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-white">
              {debouncedQuery
                ? 'No matching games found'
                : 'No published map guides yet'}
            </h2>
            <p className="mt-1 max-w-md text-xs text-gray-400">
              {debouncedQuery
                ? 'Try clearing your search query or checking another game title.'
                : 'Only games with published map guides appear here. Submit a guide to get started.'}
            </p>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Upload Map Guide</span>
            </button>
          </div>
        )}

        {/* Game Cards Grid */}
        {!loading && !error && games.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {games.map((game) => (
                <Link
                  key={game._id}
                  to={`/guides/maps/game/${encodeURIComponent(game.slug)}`}
                  className="group overflow-hidden rounded-xl border border-white/8 bg-[#171a20] transition hover:border-[#18a0fb]/60 hover:bg-[#1c2028]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#101216]">
                    <img
                      src={resolveMediaUrl(game.coverImage)}
                      alt={game.name}
                      className="block h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-2 right-2 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-semibold text-[#38bdf8] ring-1 ring-white/15 backdrop-blur-xs">
                      {game.guideCount}{' '}
                      {game.guideCount === 1 ? 'Map Guide' : 'Map Guides'}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <h2 className="truncate text-sm font-bold text-white">
                      {game.name}
                    </h2>
                    {game.developer && (
                      <p className="mt-0.5 truncate text-[11px] text-gray-400">
                        {game.developer}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-md border border-white/12 bg-[#171a20] px-3 py-1.5 text-xs text-gray-200 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs text-gray-400">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-md border border-white/12 bg-[#171a20] px-3 py-1.5 text-xs text-gray-200 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <UploadMapGuideModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSuccess={() => {
          setUploadOpen(false);
          void loadGames();
        }}
      />
    </AppShell>
  );
};
