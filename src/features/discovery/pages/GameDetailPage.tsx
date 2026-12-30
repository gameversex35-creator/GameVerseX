import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Heart,
  Monitor,
  Star,
  X,
} from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell';
import { Container } from '../ui/Container';
import { MediaFrame } from '../ui/MediaFrame';
import { DISCOVERY_ROUTES } from '../discoveryRoutes';
import { fetchGameDetail } from '../services/discoveryApi';
import { useDiscoveryStorage } from '../hooks/useDiscoveryStorage';
import { DiscoveryErrorState } from '../components/DiscoveryErrorState';
import type { CollectionStatus, GameDetail } from '../types/discovery.types';

const STATUS_LABELS: Record<CollectionStatus, string> = {
  want_to_play: 'Want to play',
  playing: 'Playing',
  completed: 'Completed',
};

function formatDate(value: string | null): string {
  if (!value) return 'TBA';
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function GameDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const {
    isFavourite,
    toggleFavourite,
    getCollectionItem,
    upsertCollectionItem,
    removeCollectionItem,
    recordRecentlyViewed,
  } = useDiscoveryStorage();

  const [game, setGame] = useState<GameDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [retryCounter, setRetryCounter] = useState(0);
  const [activeScreenshot, setActiveScreenshot] = useState<string | null>(null);
  const recordRecentlyViewedRef = useRef(recordRecentlyViewed);

  useEffect(() => {
    recordRecentlyViewedRef.current = recordRecentlyViewed;
  }, [recordRecentlyViewed]);

  useEffect(() => {
    if (!slug) {
      setIsLoading(false);
      setError(new Error('Missing game identifier.'));
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    setActiveScreenshot(null);

    fetchGameDetail(slug, controller.signal)
      .then((detail) => {
        setGame(detail);
        recordRecentlyViewedRef.current(detail);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setGame(null);
        setError(err);
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [slug, retryCounter]);

  useEffect(() => {
    if (!activeScreenshot) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveScreenshot(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeScreenshot]);

  const favouriteActive = game ? isFavourite(game.slug) : false;
  const collectionEntry = game ? getCollectionItem(game.slug) : null;

  return (
    <AppShell>
    <div className="gv-enter">
      <div className="border-b border-[#222634] bg-[#0D0F16]">
        <Container className="py-4">
          <Link
            to={DISCOVERY_ROUTES.discovery}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#A1A8BC] gv-transition hover:text-[#F1F5F9]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Game Discovery</span>
          </Link>
        </Container>
      </div>

      <section className="py-10 sm:py-14">
        <Container>
          {isLoading ? (
            <div className="space-y-8" aria-busy="true" aria-label="Loading game details">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="aspect-[16/9] animate-pulse rounded-xl bg-[#161923] lg:col-span-7" />
                <div className="space-y-4 lg:col-span-5">
                  <div className="h-4 w-32 animate-pulse rounded bg-[#161923]" />
                  <div className="h-10 w-3/4 animate-pulse rounded bg-[#1C202D]" />
                  <div className="h-24 w-full animate-pulse rounded bg-[#161923]" />
                  <div className="h-11 w-full animate-pulse rounded-lg bg-[#161923]" />
                </div>
              </div>
            </div>
          ) : error || !game ? (
            <DiscoveryErrorState
              error={error ?? new Error('Game details could not be loaded.')}
              onRetry={() => setRetryCounter((count) => count + 1)}
            />
          ) : (
            <div className="space-y-12">
              {/* Top hero split */}
              <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-7">
                  <MediaFrame
                    src={
                      game.coverImageUrl ??
                      game.backgroundImageAdditionalUrl ??
                      ''
                    }
                    alt={`${game.title} cover artwork`}
                    aspectClassName="aspect-[16/9]"
                    className="rounded-xl border border-[#222634]"
                    priority
                  />
                </div>

                <div className="space-y-6 lg:col-span-5">
                  <div>
                    <p className="text-xs font-medium tracking-[0.06em] text-[#60A5FA]">
                      {game.genres.length > 0
                        ? game.genres.join(' · ')
                        : 'Game Details'}
                    </p>
                    <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#F1F5F9] sm:text-4xl">
                      {game.title}
                    </h1>
                    <p className="mt-2 text-sm text-[#8B93A9]">
                      Released {formatDate(game.releaseDate)}
                      {game.esrbRating ? ` · ${game.esrbRating}` : ''}
                    </p>
                  </div>

                  {/* Verified ratings with explicit source attribution */}
                  <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#222634] bg-[#11131A] p-4">
                    <div>
                      <p className="text-xs text-[#6E768E]">RAWG User Rating</p>
                      <p className="mt-1 inline-flex items-center gap-1.5 font-display text-xl font-semibold text-[#F1F5F9] tabular-nums">
                        <Star
                          className="h-4 w-4 text-[#60A5FA]"
                          aria-hidden="true"
                        />
                        {game.rating !== null
                          ? `${game.rating.toFixed(2)} / ${game.ratingTop}`
                          : 'Unrated'}
                      </p>
                      {game.ratingsCount !== null ? (
                        <p className="mt-0.5 text-xs text-[#6E768E] tabular-nums">
                          {game.ratingsCount.toLocaleString()} ratings
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <p className="text-xs text-[#6E768E]">Metacritic Score</p>
                      <p className="mt-1 font-display text-xl font-semibold text-[#F1F5F9] tabular-nums">
                        {game.metacriticScore !== null
                          ? `${game.metacriticScore} / 100`
                          : 'Not listed'}
                      </p>
                      {game.metacriticUrl ? (
                        <a
                          href={game.metacriticUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#60A5FA] hover:underline"
                        >
                          <span>Source</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <p className="mt-0.5 text-xs text-[#6E768E]">
                          Via RAWG
                        </p>
                      )}
                    </div>
                  </div>

                  {/* User actions (local browser storage until shared account is connected) */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => toggleFavourite(game)}
                        aria-pressed={favouriteActive}
                        className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium whitespace-nowrap gv-transition cursor-pointer ${
                          favouriteActive
                            ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-[#60A5FA]'
                            : 'border-[#222634] bg-[#11131A] text-[#F1F5F9] hover:border-[#31374A]'
                        }`}
                      >
                        <Heart
                          className="h-4 w-4"
                          fill={favouriteActive ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        <span>
                          {favouriteActive
                            ? 'In favourites'
                            : 'Add to favourites'}
                        </span>
                      </button>

                      {collectionEntry ? (
                        <button
                          type="button"
                          onClick={() => removeCollectionItem(game.slug)}
                          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[#8B5CF6]/60 bg-[#8B5CF6]/15 px-4 text-sm font-medium text-[#DDD6FE] whitespace-nowrap gv-transition hover:bg-[#8B5CF6]/25 cursor-pointer"
                        >
                          <Bookmark
                            className="h-4 w-4"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <span>In collection</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            upsertCollectionItem(game, 'want_to_play')
                          }
                          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-4 text-sm font-medium text-white whitespace-nowrap gv-transition hover:bg-[#2563EB] cursor-pointer"
                        >
                          <Bookmark className="h-4 w-4" aria-hidden="true" />
                          <span>Add to collection</span>
                        </button>
                      )}
                    </div>

                    {collectionEntry ? (
                      <label className="flex items-center justify-between gap-4 rounded-lg border border-[#222634] bg-[#11131A] px-4 py-2.5">
                        <span className="text-xs text-[#8B93A9]">
                          Collection status
                        </span>
                        <select
                          value={
                            collectionEntry.collectionStatus ?? 'want_to_play'
                          }
                          onChange={(event) =>
                            upsertCollectionItem(
                              game,
                              event.target.value as CollectionStatus,
                            )
                          }
                          className="rounded-md border border-[#222634] bg-[#090A0F] px-2.5 py-1 text-xs text-[#F1F5F9] focus:border-[#3B82F6] focus:outline-none"
                        >
                          {Object.entries(STATUS_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : null}

                    <p className="text-xs text-[#6E768E]">
                      Favourites and collection entries are stored locally in this browser.
                    </p>
                  </div>

                  {game.websiteUrl ? (
                    <a
                      href={game.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] gv-transition hover:text-[#93C5FD]"
                    >
                      <span>Official website</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>

              {/* Description & Metadata Grid */}
              <div className="grid gap-10 border-t border-[#222634] pt-10 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                  <section aria-labelledby="about-game-heading">
                    <h2
                      id="about-game-heading"
                      className="font-display text-xl font-semibold text-[#F1F5F9]"
                    >
                      About this game
                    </h2>
                    <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-[#A1A8BC]">
                      {game.summary ??
                        'No description was provided by the RAWG database for this title.'}
                    </p>
                  </section>

                  {/* PC System Requirements */}
                  <section
                    aria-labelledby="pc-requirements-heading"
                    className="border-t border-[#222634] pt-8"
                  >
                    <div className="flex items-center gap-2">
                      <Monitor
                        className="h-4 w-4 text-[#60A5FA]"
                        aria-hidden="true"
                      />
                      <h2
                        id="pc-requirements-heading"
                        className="font-display text-xl font-semibold text-[#F1F5F9]"
                      >
                        PC system requirements
                      </h2>
                    </div>

                    {game.minimumRequirements || game.recommendedRequirements ? (
                      <div className="mt-4 grid gap-6 md:grid-cols-2">
                        <div className="rounded-xl border border-[#222634] bg-[#11131A] p-5">
                          <h3 className="text-xs font-medium tracking-[0.06em] text-[#8B93A9]">
                            Minimum
                          </h3>
                          <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#A1A8BC]">
                            {game.minimumRequirements ?? 'Not specified by source.'}
                          </p>
                        </div>

                        <div className="rounded-xl border border-[#222634] bg-[#11131A] p-5">
                          <h3 className="text-xs font-medium tracking-[0.06em] text-[#8B93A9]">
                            Recommended
                          </h3>
                          <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#A1A8BC]">
                            {game.recommendedRequirements ?? 'Not specified by source.'}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-3 rounded-xl border border-[#222634] bg-[#11131A] p-5 text-sm text-[#8B93A9]">
                        Verified PC system requirements are not listed by RAWG for this title.
                      </p>
                    )}
                  </section>
                </div>

                {/* Metadata sidebar */}
                <aside className="rounded-xl border border-[#222634] bg-[#11131A] p-6 lg:col-span-4">
                  <h2 className="font-display text-base font-semibold text-[#F1F5F9]">
                    Game details
                  </h2>
                  <dl className="mt-4 divide-y divide-[#222634] text-sm">
                    <div className="py-3">
                      <dt className="text-xs text-[#6E768E]">Developers</dt>
                      <dd className="mt-1 text-[#F1F5F9]">
                        {game.developers.length > 0
                          ? game.developers.join(', ')
                          : 'Not listed'}
                      </dd>
                    </div>
                    <div className="py-3">
                      <dt className="text-xs text-[#6E768E]">Publishers</dt>
                      <dd className="mt-1 text-[#F1F5F9]">
                        {game.publishers.length > 0
                          ? game.publishers.join(', ')
                          : 'Not listed'}
                      </dd>
                    </div>
                    <div className="py-3">
                      <dt className="text-xs text-[#6E768E]">Platforms</dt>
                      <dd className="mt-1 text-[#A1A8BC]">
                        {game.platforms.length > 0
                          ? game.platforms.join(', ')
                          : 'Not listed'}
                      </dd>
                    </div>
                    <div className="py-3">
                      <dt className="text-xs text-[#6E768E]">Genres</dt>
                      <dd className="mt-1 text-[#A1A8BC]">
                        {game.genres.length > 0
                          ? game.genres.join(', ')
                          : 'Not listed'}
                      </dd>
                    </div>
                    {game.tags.length > 0 ? (
                      <div className="py-3">
                        <dt className="text-xs text-[#6E768E]">Tags</dt>
                        <dd className="mt-1 text-xs leading-relaxed text-[#8B93A9]">
                          {game.tags.join(' · ')}
                        </dd>
                      </div>
                    ) : null}
                    <div className="pt-3">
                      <dt className="text-xs text-[#6E768E]">Data source</dt>
                      <dd className="mt-1 text-xs text-[#A1A8BC]">
                        {game.sourceAttribution ?? 'Data provided by RAWG (rawg.io)'}
                      </dd>
                    </div>
                  </dl>
                </aside>
              </div>

              {/* Screenshots Gallery */}
              {game.screenshots.length > 0 ? (
                <section
                  aria-labelledby="screenshots-heading"
                  className="border-t border-[#222634] pt-10"
                >
                  <h2
                    id="screenshots-heading"
                    className="font-display text-xl font-semibold text-[#F1F5F9]"
                  >
                    Screenshots
                  </h2>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {game.screenshots.map((shot, idx) => (
                      <button
                        key={shot.id}
                        type="button"
                        onClick={() => setActiveScreenshot(shot.imageUrl)}
                        className="group overflow-hidden rounded-xl border border-[#222634] bg-[#11131A] text-left gv-transition hover:border-[#3B82F6]/60 cursor-pointer"
                      >
                        <MediaFrame
                          src={shot.imageUrl}
                          alt={`${game.title} screenshot ${idx + 1}`}
                          aspectClassName="aspect-[16/9]"
                          imgClassName="gv-transition group-hover:scale-[1.03]"
                        />
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          )}
        </Container>
      </section>

      {/* Simple accessible screenshot lightbox */}
      {activeScreenshot && game ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${game.title} screenshot preview`}
          onClick={() => setActiveScreenshot(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A0F]/90 p-4 backdrop-blur-sm"
        >
          <div
            className="relative w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveScreenshot(null)}
              aria-label="Close screenshot preview"
              className="absolute -top-12 right-0 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#222634] bg-[#11131A] text-[#F1F5F9] hover:border-[#31374A] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <img
              src={activeScreenshot}
              alt={`${game.title} expanded screenshot`}
              referrerPolicy="no-referrer"
              className="max-h-[82vh] w-full rounded-xl border border-[#222634] object-contain bg-[#090A0F]"
            />
          </div>
        </div>
      ) : null}
    </div>
    </AppShell>
  );
}
