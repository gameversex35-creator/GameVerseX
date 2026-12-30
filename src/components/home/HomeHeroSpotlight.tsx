import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  User,
} from 'lucide-react';
import { resolveMediaUrl } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import type { GameCatalogItem } from '../../services/gamesApi';

interface HomeHeroSpotlightProps {
  games: GameCatalogItem[];
  loading: boolean;
}

export const HomeHeroSpotlight: React.FC<HomeHeroSpotlightProps> = ({
  games,
  loading,
}) => {
  const { isAuthenticated, user } = useAuth();
  const featuredList = games.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (featuredList.length <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredList.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [featuredList.length]);

  useEffect(() => {
    if (activeIndex >= featuredList.length && featuredList.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, featuredList.length]);

  if (loading) {
    return (
      <section
        aria-label="Featured game spotlight loading"
        className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1fr_220px]"
      >
        <div className="h-[340px] sm:h-[400px] animate-pulse rounded-2xl border border-white/8 bg-[#171a20]" />
        <div className="hidden flex-col gap-2 lg:flex">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-[94px] animate-pulse rounded-xl border border-white/8 bg-[#171a20]"
            />
          ))}
        </div>
      </section>
    );
  }

  // Fallback promotional spotlight when catalog has zero games
  if (featuredList.length === 0) {
    return (
      <section
        aria-label="Welcome to GameVerseX"
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#171d29] via-[#12161f] to-[#0d0f12] p-6 sm:p-10"
      >
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#18a0fb]/30 bg-[#18a0fb]/12 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#5dc1ff]">
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>GameVerseX Platform</span>
          </div>
          <h1 className="mt-4 text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            {isAuthenticated && user
              ? `Welcome back, ${user.displayName || user.username}`
              : 'Your Gaming Discovery Hub'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-300">
            Explore games, community-written walkthrough guides, maps, settings
            configurations, and developer plugins all in one place.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/discovery"
              className="inline-flex items-center gap-2 rounded-lg bg-[#18a0fb] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#35b2ff]"
            >
              <span>Explore Games</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/guides"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/6 px-5 py-2.5 text-sm font-semibold text-gray-100 transition hover:bg-white/12"
            >
              <BookOpen className="h-4 w-4" />
              <span>View Game Guides</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const activeGame = featuredList[activeIndex] ?? featuredList[0];
  const hasImage =
    Boolean(activeGame.coverImage) && !failedImages[activeGame._id];

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + featuredList.length) % featuredList.length
    );
  };
  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % featuredList.length);
  };

  return (
    <section
      aria-label="Featured Gaming Spotlight"
      className="space-y-3"
    >
      {/* Subtle Greeting Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
        {isAuthenticated && user ? (
          <div className="flex items-center gap-2">
            <span>
              Welcome back,{' '}
              <strong className="font-semibold text-white">
                {user.displayName || user.username}
              </strong>
            </span>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#38bdf8] hover:underline"
            >
              <User className="h-3 w-3" />
              <span>Profile</span>
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span>Discover games, guides, and community plugins</span>
            <span className="text-gray-600">·</span>
            <Link
              to="/signin"
              className="font-medium text-[#38bdf8] hover:underline"
            >
              Sign In
            </Link>
          </div>
        )}
      </div>

      {/* Epic-style Hero + Thumbnail Rail */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1fr_224px]">
        {/* Main Cinematic Stage */}
        <div className="group relative min-h-[340px] sm:min-h-[400px] overflow-hidden rounded-2xl border border-white/10 bg-[#14171e]">
          {hasImage ? (
            <img
              key={activeGame._id}
              src={resolveMediaUrl(activeGame.coverImage)}
              alt={activeGame.name}
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [activeGame._id]: true }))
              }
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#1b2434] via-[#12161e] to-[#0d0f12]" />
          )}

          {/* Readability Gradient Overlay */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0d0f12] via-[#0d0f12]/65 to-transparent"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0d0f12]/90 via-[#0d0f12]/45 to-transparent"
            aria-hidden="true"
          />

          {/* Top Navigation Arrows */}
          {featuredList.length > 1 && (
            <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured game"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/45 text-gray-200 transition hover:bg-black/75 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured game"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/45 text-gray-200 transition hover:bg-black/75 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Foreground Content */}
          <div className="relative z-10 flex h-full min-h-[340px] sm:min-h-[400px] flex-col justify-end p-5 sm:p-8">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#18a0fb] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Featured
                </span>
                {activeGame.genres?.slice(0, 3).map((genre) => (
                  <span
                    key={genre}
                    className="rounded-md border border-white/15 bg-black/45 px-2 py-0.5 text-[10px] font-medium text-gray-200"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                {activeGame.name}
              </h1>

              {activeGame.description ? (
                <p className="mt-2.5 line-clamp-2 text-xs sm:text-sm leading-relaxed text-gray-200/95">
                  {activeGame.description}
                </p>
              ) : (
                <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-gray-300">
                  Explore community maps, walkthroughs, optimization configs,
                  and tips for {activeGame.name}.
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Link
                  to="/discovery"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#18a0fb] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#35b2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <span>Explore Game</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/guides"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-black/45 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>View Game Guides</span>
                </Link>
              </div>

              {/* Dots */}
              {featuredList.length > 1 && (
                <div className="mt-5 flex items-center gap-1.5" role="tablist" aria-label="Featured games">
                  {featuredList.map((g, idx) => (
                    <button
                      key={g._id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIndex}
                      aria-label={`Show ${g.name}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeIndex
                          ? 'w-7 bg-[#18a0fb]'
                          : 'w-2 bg-white/35 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side Selector Rail (Desktop) */}
        <div className="hidden flex-col gap-2 lg:flex" role="list" aria-label="Featured catalog titles">
          {featuredList.map((game, idx) => {
            const active = idx === activeIndex;
            const imgBroken = failedImages[game._id];
            return (
              <button
                key={game._id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group flex flex-1 items-center gap-3 rounded-xl border p-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] ${
                  active
                    ? 'border-[#18a0fb]/60 bg-[#1d2128]'
                    : 'border-white/8 bg-[#171a20] hover:border-white/18 hover:bg-[#1d2128]'
                }`}
              >
                <div className="h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#101216]">
                  {game.coverImage && !imgBroken ? (
                    <img
                      src={resolveMediaUrl(game.coverImage)}
                      alt={game.name}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [game._id]: true,
                        }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Gamepad2 className="h-4 w-4 text-gray-500" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={`line-clamp-2 text-xs font-semibold leading-snug ${
                      active ? 'text-white' : 'text-gray-300 group-hover:text-white'
                    }`}
                  >
                    {game.name}
                  </div>
                  {game.genres?.[0] && (
                    <div className="mt-0.5 truncate text-[10px] text-gray-500">
                      {game.genres[0]}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
