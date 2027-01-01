import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  Gamepad2,
  GitFork,
  Lightbulb,
  MapPin,
  Newspaper,
  Puzzle,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { fetchGameCatalogue } from '../../features/discovery/services/discoveryApi';
import { buildDiscoveryDetailPath } from '../../features/discovery/discoveryRoutes';
import { MediaFrame } from '../../features/discovery/ui/MediaFrame';
import type { GameSummary } from '../../features/discovery/types/discovery.types';
import {
  FeaturedNewsCard,
  NewsArticleCard,
  NewsArticleCardSkeleton,
} from '../../features/news-hub/components/NewsArticleCard';
import {
  SteamUpdateCard,
  SteamUpdateCardSkeleton,
} from '../../features/news-hub/components/SteamUpdateCard';
import {
  UpcomingGameCard,
  UpcomingGameCardSkeleton,
} from '../../features/news-hub/components/UpcomingGameCard';
import {
  fetchNewsArticles,
  fetchSteamUpdates,
  fetchUpcomingGames,
} from '../../features/news-hub/services/newsHubApi';
import type {
  NewsArticle,
  SteamGameUpdate,
} from '../../features/news-hub/types/newsHub.types';
import heroFallbackBanner from '../../features/discovery/assets/discovery_module_banner.jpg';

const HERO_MOTION_VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260818_072341_50851634-bbc3-4c33-9acc-7647d4db44aa.mp4';

function formatReleaseDate(value: string | null): string {
  if (!value) return 'TBA';
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function SectionError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/14 bg-[#0a0a0a] px-4 py-3.5 text-xs text-[#d8d8d8]">
      <span className="inline-flex items-center gap-2">
        <AlertCircle className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
        <span>{message}</span>
      </span>
      <button
        type="button"
        onClick={onRetry}
        className="gvx-btn gvx-btn-ghost h-8 px-3 text-xs"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Retry</span>
      </button>
    </div>
  );
}

function FeaturedGameCard({
  game,
  large = false,
}: {
  game: GameSummary;
  large?: boolean;
}) {
  const detailPath = buildDiscoveryDetailPath(game.slug);
  const genreLine =
    game.genres.length > 0 ? game.genres.slice(0, 2).join(' · ') : 'PC Game';
  const platformLine =
    game.platforms.length > 0
      ? game.platforms.slice(0, 3).join(' · ')
      : 'Platform TBA';

  return (
    <article
      className={`gvx-card group flex flex-col overflow-hidden ${
        large ? 'sm:col-span-2 lg:col-span-2' : ''
      }`}
    >
      <Link
        to={detailPath}
        className="block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/50"
      >
        <MediaFrame
          src={game.coverImageUrl ?? ''}
          alt={`${game.title} cover artwork`}
          aspectClassName={large ? 'aspect-[16/9] lg:aspect-[21/10]' : 'aspect-[16/10]'}
          overlayClassName="bg-gradient-to-t from-black/80 via-transparent to-transparent"
          imgClassName="gv-transition group-hover:scale-[1.03]"
          priority={large}
        />
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#9a9a9a]">
          <span className="font-medium text-white">{genreLine}</span>
          {game.rating !== null && (
            <>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span className="tabular-nums">
                {game.rating.toFixed(1)}/{game.ratingTop}
              </span>
            </>
          )}
        </div>

        <h3
          className={`mt-1.5 font-display font-medium leading-snug tracking-[-0.025em] text-white ${
            large ? 'text-xl sm:text-2xl' : 'text-base'
          }`}
        >
          <Link
            to={detailPath}
            className="line-clamp-1 transition hover:text-[#d8d8d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
          >
            {game.title}
          </Link>
        </h3>

        <p className="mt-1 truncate text-xs text-[#767676]">{platformLine}</p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#9a9a9a] tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-[#767676]" aria-hidden="true" />
            <span>{formatReleaseDate(game.releaseDate)}</span>
          </span>
          <Link
            to={detailPath}
            className="font-medium text-white transition hover:underline underline-offset-4"
          >
            View Game
          </Link>
        </div>
      </div>
    </article>
  );
}

function FeaturedGamesSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      aria-hidden="true"
    >
      <div className="aspect-[16/10] animate-pulse rounded-[14px] border border-white/10 bg-[#0a0a0a] sm:col-span-2 lg:aspect-[21/10]" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="aspect-[16/10] animate-pulse rounded-[14px] border border-white/10 bg-[#0a0a0a]"
        />
      ))}
    </div>
  );
}

export const HomePage: React.FC = () => {
  // Featured popular games (Game Discovery RAWG proxy)
  const [featuredGames, setFeaturedGames] = useState<GameSummary[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [featuredError, setFeaturedError] = useState<string | null>(null);

  // Latest Gaming News (News Hub RSS proxy)
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState<string | null>(null);

  // Official Game Updates (News Hub Steam API proxy)
  const [steamUpdates, setSteamUpdates] = useState<SteamGameUpdate[]>([]);
  const [updatesLoading, setUpdatesLoading] = useState(true);
  const [updatesError, setUpdatesError] = useState<string | null>(null);

  // Upcoming Windows PC Games (Game Discovery RAWG proxy)
  const [upcomingGames, setUpcomingGames] = useState<GameSummary[]>([]);
  const [upcomingLoading, setUpcomingLoading] = useState(true);
  const [upcomingError, setUpcomingError] = useState<string | null>(null);

  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    video.muted = true;
    void video.play().catch(() => {
      // Ignore autoplay promise rejection if browser blocks temporarily
    });
  }, []);

  const loadFeaturedGames = useCallback(async (signal?: AbortSignal) => {
    setFeaturedLoading(true);
    setFeaturedError(null);
    try {
      const res = await fetchGameCatalogue(
        {
          platform: 'windows-pc',
          sort: 'popularity',
          page: 1,
          pageSize: 6,
        },
        signal,
      );
      setFeaturedGames(res.items.slice(0, 6));
    } catch (err) {
      if (signal?.aborted) return;
      setFeaturedError(
        err instanceof Error
          ? err.message
          : 'Unable to load featured games right now.',
      );
    } finally {
      if (!signal?.aborted) setFeaturedLoading(false);
    }
  }, []);

  const loadNews = useCallback(async (signal?: AbortSignal) => {
    setNewsLoading(true);
    setNewsError(null);
    try {
      const res = await fetchNewsArticles({ page: 1, pageSize: 4 }, signal);
      setNewsArticles(res.items.slice(0, 4));
    } catch (err) {
      if (signal?.aborted) return;
      setNewsError(
        err instanceof Error
          ? err.message
          : 'Unable to load latest gaming news right now.',
      );
    } finally {
      if (!signal?.aborted) setNewsLoading(false);
    }
  }, []);

  const loadUpdates = useCallback(async (signal?: AbortSignal) => {
    setUpdatesLoading(true);
    setUpdatesError(null);
    try {
      const res = await fetchSteamUpdates({ page: 1, pageSize: 3 }, signal);
      setSteamUpdates(res.items.slice(0, 3));
    } catch (err) {
      if (signal?.aborted) return;
      setUpdatesError(
        err instanceof Error
          ? err.message
          : 'Unable to load official game updates right now.',
      );
    } finally {
      if (!signal?.aborted) setUpdatesLoading(false);
    }
  }, []);

  const loadUpcoming = useCallback(async (signal?: AbortSignal) => {
    setUpcomingLoading(true);
    setUpcomingError(null);
    try {
      const res = await fetchUpcomingGames(
        { releaseWindow: 'upcoming', page: 1, pageSize: 4 },
        signal,
      );
      setUpcomingGames(res.items.slice(0, 4));
    } catch (err) {
      if (signal?.aborted) return;
      setUpcomingError(
        err instanceof Error
          ? err.message
          : 'Unable to load upcoming games right now.',
      );
    } finally {
      if (!signal?.aborted) setUpcomingLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadFeaturedGames(controller.signal);
    void loadNews(controller.signal);
    void loadUpdates(controller.signal);
    void loadUpcoming(controller.signal);
    return () => controller.abort();
  }, [loadFeaturedGames, loadNews, loadUpdates, loadUpcoming]);

  const heroArtwork =
    !heroImageFailed && featuredGames[0]?.coverImageUrl
      ? featuredGames[0].coverImageUrl
      : heroFallbackBanner;

  const primaryArticle = newsArticles[0] ?? null;
  const secondaryArticles = newsArticles.slice(1, 4);

  return (
    <AppShell isHome>
      {/* SECTION 1 — EDITORIAL GAMING HERO */}
      <section className="relative -mt-[72px] flex min-h-[100dvh] flex-col justify-center overflow-hidden bg-black pt-[72px]">
        {!heroVideoFailed ? (
          <video
            ref={heroVideoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            src={HERO_MOTION_VIDEO_SRC}
            onError={() => setHeroVideoFailed(true)}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-100"
          />
        ) : (
          <img
            src={heroArtwork}
            alt="Featured gaming artwork"
            onError={() => setHeroImageFailed(true)}
            className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-55"
          />
        )}
        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/35 via-black/15 to-black"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center px-5 py-20 text-center sm:px-8 lg:px-10">
          <div className="gvx-badge mb-5">
            <Gamepad2 className="h-3.5 w-3.5 text-white" aria-hidden="true" />
            <span>GameVerseX</span>
          </div>

          <h1 className="max-w-3xl text-4xl font-medium leading-[1.08] tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl">
            Discover. <em className="gvx-serif-em text-[1.06em]">Explore.</em>{' '}
            Play.
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#d8d8d8]/85 sm:text-[17px]">
            Your gateway to gaming news, upcoming releases and the games you
            love.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/discovery"
              className="gvx-btn gvx-btn-solid h-11 px-6 text-sm"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Explore Games</span>
            </Link>
            <Link
              to="/news-hub"
              className="gvx-btn gvx-btn-ghost h-11 px-6 text-sm"
            >
              <Newspaper className="h-4 w-4" aria-hidden="true" />
              <span>Latest News</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="relative z-10 bg-black px-5 pb-16 pt-12 sm:px-8 lg:px-10 lg:pt-16">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-16">
          {/* SECTION 2 — FEATURED GAMES */}
          <section aria-labelledby="home-featured-games-heading" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/12 pb-4">
              <div>
                <h2
                  id="home-featured-games-heading"
                  className="text-2xl font-medium tracking-[-0.035em] text-white sm:text-3xl"
                >
                  Featured <em className="gvx-serif-em text-[1.06em]">Games</em>
                </h2>
                <p className="mt-1 text-xs text-[#9a9a9a] sm:text-sm">
                  Popular Windows PC titles from the live Game Discovery catalog
                </p>
              </div>
              <Link
                to="/discovery"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-white transition hover:underline underline-offset-4 sm:text-sm"
              >
                <span>Explore All Games</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {featuredLoading ? (
              <FeaturedGamesSkeleton />
            ) : featuredError ? (
              <SectionError
                message={featuredError}
                onRetry={() => void loadFeaturedGames()}
              />
            ) : featuredGames.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/16 bg-[#0a0a0a] px-6 py-10 text-center text-sm text-[#9a9a9a]">
                No featured games are currently available. Visit{' '}
                <Link to="/discovery" className="text-white underline underline-offset-4">
                  Game Discovery
                </Link>{' '}
                to browse the catalog.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {featuredGames.map((game, idx) => (
                  <FeaturedGameCard
                    key={game.id}
                    game={game}
                    large={idx === 0}
                  />
                ))}
              </div>
            )}
          </section>

          {/* SECTION 3 — LATEST GAMING NEWS */}
          <section aria-labelledby="home-latest-news-heading" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/12 pb-4">
              <div>
                <h2
                  id="home-latest-news-heading"
                  className="text-2xl font-medium tracking-[-0.035em] text-white sm:text-3xl"
                >
                  Latest Gaming{' '}
                  <em className="gvx-serif-em text-[1.06em]">News</em>
                </h2>
                <p className="mt-1 text-xs text-[#9a9a9a] sm:text-sm">
                  Recent stories from verified gaming publishers
                </p>
              </div>
              <Link
                to="/news-hub"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-white transition hover:underline underline-offset-4 sm:text-sm"
              >
                <span>View All News</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {newsLoading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <NewsArticleCardSkeleton key={i} />
                ))}
              </div>
            ) : newsError ? (
              <SectionError
                message={newsError}
                onRetry={() => void loadNews()}
              />
            ) : newsArticles.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/16 bg-[#0a0a0a] px-6 py-10 text-center text-sm text-[#9a9a9a]">
                No gaming news stories are available right now. Check back soon
                on{' '}
                <Link to="/news-hub" className="text-white underline underline-offset-4">
                  News Hub
                </Link>
                .
              </div>
            ) : (
              <div className="space-y-5">
                {primaryArticle && <FeaturedNewsCard article={primaryArticle} />}
                {secondaryArticles.length > 0 && (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {secondaryArticles.map((article) => (
                      <NewsArticleCard key={article.id} article={article} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* SECTION 4 — OFFICIAL GAME UPDATES (smaller than main News) */}
          <section aria-labelledby="home-updates-heading" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3.5">
              <div>
                <h2
                  id="home-updates-heading"
                  className="text-xl font-medium tracking-[-0.03em] text-white sm:text-2xl"
                >
                  Official Game{' '}
                  <em className="gvx-serif-em text-[1.06em]">Updates</em>
                </h2>
                <p className="mt-0.5 text-xs text-[#9a9a9a]">
                  Recent patch notes and announcements from Steam
                </p>
              </div>
              <Link
                to="/news-hub?tab=game-updates"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#d8d8d8] transition hover:text-white hover:underline underline-offset-4"
              >
                <span>View All Updates</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {updatesLoading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <SteamUpdateCardSkeleton key={i} />
                ))}
              </div>
            ) : updatesError ? (
              <SectionError
                message={updatesError}
                onRetry={() => void loadUpdates()}
              />
            ) : steamUpdates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/16 bg-[#0a0a0a] px-6 py-8 text-center text-xs text-[#9a9a9a]">
                No Steam game announcements available right now.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {steamUpdates.map((update) => (
                  <SteamUpdateCard key={update.id} update={update} />
                ))}
              </div>
            )}
          </section>

          {/* SECTION 5 — UPCOMING GAMES */}
          <section aria-labelledby="home-upcoming-games-heading" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/12 pb-3.5">
              <div>
                <h2
                  id="home-upcoming-games-heading"
                  className="text-xl font-medium tracking-[-0.03em] text-white sm:text-2xl"
                >
                  Upcoming{' '}
                  <em className="gvx-serif-em text-[1.06em]">Releases</em>
                </h2>
                <p className="mt-0.5 text-xs text-[#9a9a9a]">
                  Anticipated Windows PC games tracked via Game Discovery
                </p>
              </div>
              <Link
                to="/news-hub?tab=upcoming-games"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-white transition hover:underline underline-offset-4"
              >
                <span>View Upcoming Games</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {upcomingLoading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <UpcomingGameCardSkeleton key={i} />
                ))}
              </div>
            ) : upcomingError ? (
              <SectionError
                message={upcomingError}
                onRetry={() => void loadUpcoming()}
              />
            ) : upcomingGames.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/16 bg-[#0a0a0a] px-6 py-8 text-center text-xs text-[#9a9a9a]">
                No upcoming Windows PC games returned right now.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {upcomingGames.map((game) => (
                  <UpcomingGameCard key={game.id} game={game} />
                ))}
              </div>
            )}
          </section>

          {/* SECTION 6 — SECONDARY FEATURES (Guides & Plugin Store) */}
          <section
            aria-labelledby="home-more-heading"
            className="border-t border-white/10 pt-10"
          >
            <h2
              id="home-more-heading"
              className="mb-4 text-sm font-medium uppercase tracking-[0.08em] text-[#767676]"
            >
              More on GameVerseX
            </h2>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* Compact Game Guides Card */}
              <div className="gvx-card flex flex-col justify-between p-5 lg:col-span-2">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="h-4.5 w-4.5 text-white" aria-hidden="true" />
                      <h3 className="text-base font-medium tracking-[-0.02em] text-white">
                        Game Guides
                      </h3>
                    </div>
                    <Link
                      to="/guides"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#d8d8d8] transition hover:text-white"
                    >
                      <span>Open Guides</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                  <p className="mt-1.5 text-xs text-[#9a9a9a]">
                    Community-written walkthroughs, maps, graphics configs, and
                    tips.
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to="/guides/maps"
                    className="gvx-chip px-3 py-1.5 text-xs transition hover:border-white/35 hover:text-white"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Maps &amp; Locations</span>
                  </Link>
                  <Link
                    to="/guides/levels"
                    className="gvx-chip px-3 py-1.5 text-xs transition hover:border-white/35 hover:text-white"
                  >
                    <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Game Levels</span>
                  </Link>
                  <Link
                    to="/guides/optimization"
                    className="gvx-chip px-3 py-1.5 text-xs transition hover:border-white/35 hover:text-white"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Settings &amp; Optimization</span>
                  </Link>
                  <Link
                    to="/guides/tips"
                    className="gvx-chip px-3 py-1.5 text-xs transition hover:border-white/35 hover:text-white"
                  >
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tips &amp; Tricks</span>
                  </Link>
                </div>
              </div>

              {/* Compact Plugin Store Card */}
              <div className="gvx-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <Puzzle className="h-4.5 w-4.5 text-white" aria-hidden="true" />
                    <h3 className="text-base font-medium tracking-[-0.02em] text-white">
                      Plugin Store
                    </h3>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9a9a9a]">
                    Browse reviewed overlays, performance utilities, and creator
                    tools built for GameVerseX.
                  </p>
                </div>

                <div className="mt-4">
                  <Link
                    to="/plugins"
                    className="gvx-btn gvx-btn-ghost h-9 px-4 text-xs"
                  >
                    <span>Explore Plugins</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
};
