import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  ThumbsUp,
  UserCircle2,
} from 'lucide-react';
import { AppShell } from '../layout/AppShell';
import { UploadGuideModal } from './UploadGuideModal';
import type { GuideCategoryMeta } from './GuideCollectionView';
import { ApiError, resolveMediaUrl } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import {
  bookmarkGuide,
  fetchGuidesByGameSlug,
} from '../../services/guidesApi';
import type {
  ApiGameSummary,
  MapGuideRecord,
  PaginationMeta,
} from '../../types/maps';

export const GameGuidesListView: React.FC<{ meta: GuideCategoryMeta }> = ({
  meta,
}) => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const [game, setGame] = useState<ApiGameSummary | null>(null);
  const [guides, setGuides] = useState<MapGuideRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadGameGuides = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetchGuidesByGameSlug(
        meta.guideType,
        slug,
        debouncedQuery,
        page,
        12
      );
      setGame(response.data.game);
      setGuides(response.data.guides ?? []);
      setPagination(response.pagination ?? null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Failed to load published ${meta.categoryTitle} guides for this game.`
      );
    } finally {
      setLoading(false);
    }
  }, [meta.guideType, meta.categoryTitle, slug, debouncedQuery, page]);

  useEffect(() => {
    void loadGameGuides();
  }, [loadGameGuides]);

  const handleBookmarkClick = async (
    event: React.MouseEvent,
    guideId: string
  ) => {
    event.preventDefault();
    event.stopPropagation();
    setActionNotice(null);

    if (!isAuthenticated) {
      setActionNotice('Please sign in to bookmark guides.');
      return;
    }

    try {
      await bookmarkGuide(meta.guideType, guideId);
      setActionNotice('Guide bookmarked.');
    } catch (err) {
      if (err instanceof ApiError) {
        setActionNotice(err.message);
      } else {
        setActionNotice('Unable to bookmark right now.');
      }
    }
  };

  return (
    <AppShell searchPlaceholder={meta.searchPlaceholder}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
            <Link to="/guides" className="transition hover:text-white">
              Game Guide Hub
            </Link>
            <span>/</span>
            <Link
              to={meta.basePath}
              className="inline-flex items-center gap-1 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{meta.categoryTitle}</span>
            </Link>
            {game && (
              <>
                <span>/</span>
                <span className="font-semibold text-gray-200">{game.name}</span>
              </>
            )}
          </div>

          {meta.createPath ? (
            <Link
              to={
                game
                  ? `${meta.createPath}?gameId=${encodeURIComponent(game._id)}`
                  : meta.createPath
              }
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#18a0fb] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#35b2ff]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{meta.uploadButtonLabel}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#18a0fb] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#35b2ff]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{meta.uploadButtonLabel}</span>
            </button>
          )}
        </div>

        {game && (
          <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#161920]">
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
              <img
                src={resolveMediaUrl(game.coverImage)}
                alt={game.name}
                className="aspect-[16/10] w-full shrink-0 rounded-xl border border-white/10 object-cover sm:w-48"
              />
              <div className="min-w-0 flex-1">
                <h1 className="text-lg sm:text-2xl font-bold text-white">
                  {game.name} — {meta.categoryTitle}
                </h1>
                {game.developer && (
                  <p className="mt-1 text-xs text-gray-400">
                    Developer: {game.developer}
                  </p>
                )}
                {game.description && (
                  <p className="mt-2 line-clamp-2 text-xs text-gray-300/90">
                    {game.description}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={
              game
                ? `Search published guides for ${game.name}...`
                : meta.searchPlaceholder
            }
            aria-label={meta.searchPlaceholder}
            className="w-full rounded-lg border border-white/10 bg-[#171a20] py-2 pl-9 pr-4 text-xs sm:text-[13px] text-gray-100 placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
          />
        </div>

        {actionNotice && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            <span>
              {actionNotice}{' '}
              {!isAuthenticated && (
                <Link
                  to="/signin"
                  state={{ from: location }}
                  className="ml-1 font-semibold text-white underline"
                >
                  Sign In
                </Link>
              )}
            </span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              className="text-[11px] font-semibold text-amber-100 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-xl border border-white/8 bg-[#171a20] p-3"
              >
                <div className="aspect-[16/9] w-full rounded-lg bg-white/8" />
                <div className="mt-3 h-4 w-3/4 rounded bg-white/8" />
                <div className="mt-2 h-3 w-full rounded bg-white/6" />
                <div className="mt-1 h-3 w-2/3 rounded bg-white/6" />
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/25 bg-[#171a20] p-8 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-400" />
            <h2 className="mt-3 text-sm font-semibold text-white">
              Unable to Load Guides
            </h2>
            <p className="mt-1 max-w-md text-xs text-gray-400">{error}</p>
            <button
              type="button"
              onClick={() => void loadGameGuides()}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#20242c] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2a2f3a]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {!loading && !error && guides.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/8 bg-[#171a20] p-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#18a0fb]/15 text-[#38bdf8]">
              {meta.emptyIcon}
            </div>
            <h2 className="mt-3 text-sm font-semibold text-white">
              {debouncedQuery
                ? 'No matching published guides'
                : 'No published guides for this game yet'}
            </h2>
            <p className="mt-1 max-w-md text-xs text-gray-400">
              {debouncedQuery
                ? 'Try adjusting your search keywords.'
                : 'Be the first to share a guide for this game.'}
            </p>
            {meta.createPath ? (
              <Link
                to={
                  game
                    ? `${meta.createPath}?gameId=${encodeURIComponent(game._id)}`
                    : meta.createPath
                }
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{meta.uploadButtonLabel}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{meta.uploadButtonLabel}</span>
              </button>
            )}
          </div>
        )}

        {!loading && !error && guides.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {guides.map((guide) => (
                <Link
                  key={guide._id}
                  to={`${meta.basePath}/guide/${encodeURIComponent(guide._id)}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-white/8 bg-[#171a20] transition hover:border-[#18a0fb]/60 hover:bg-[#1c2028]"
                >
                  <div>
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#101216]">
                      <img
                        src={resolveMediaUrl(guide.coverImage || guide.image)}
                        alt={guide.title}
                        className="block h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-3.5">
                      <h2 className="line-clamp-1 text-sm font-bold text-white">
                        {guide.title}
                      </h2>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-gray-400">
                        {guide.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-white/6 px-3.5 py-2.5 text-[11px] text-gray-400">
                    <div className="flex min-w-0 items-center gap-2">
                      {guide.author?.profileImage ? (
                        <img
                          src={resolveMediaUrl(guide.author.profileImage)}
                          alt={guide.author.displayName}
                          className="h-6 w-6 shrink-0 rounded-full border border-white/10 object-cover"
                        />
                      ) : (
                        <UserCircle2 className="h-5 w-5 shrink-0 text-gray-500" />
                      )}
                      <span className="truncate font-medium text-gray-200">
                        {guide.author?.displayName ||
                          guide.author?.username ||
                          'Community Author'}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <ThumbsUp className="h-3 w-3 text-[#38bdf8]" />
                        <span>{guide.likesCount}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="h-3 w-3 text-gray-400" />
                        <span>{guide.commentsCount}</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => void handleBookmarkClick(e, guide._id)}
                        aria-label={`Bookmark ${guide.title}`}
                        className="rounded p-1 text-gray-400 transition hover:bg-white/10 hover:text-white"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                    </div>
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

      {!meta.createPath && (
        <UploadGuideModal
          guideType={meta.guideType}
          modalTitle={meta.modalTitle}
          modalSubtitle={meta.modalSubtitle}
          submitLabel={meta.submitLabel}
          imageLabel={meta.imageLabel}
          titlePlaceholder={meta.titlePlaceholder}
          descriptionPlaceholder={meta.descriptionPlaceholder}
          isOpen={uploadOpen}
          onClose={() => setUploadOpen(false)}
          defaultGameId={game?._id}
          defaultGameName={game?.name}
          onSuccess={() => {
            setUploadOpen(false);
            setActionNotice('Guide published and added to this game.');
            void loadGameGuides();
          }}
        />
      )}
    </AppShell>
  );
};
