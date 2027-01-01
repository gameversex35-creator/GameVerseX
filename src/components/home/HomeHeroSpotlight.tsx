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
        className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1fr_228px]"
      >
        <div className="h-[340px] sm:h-[400px] animate-pulse rounded-2xl border border-white/10 bg-[#0a0a0a]" />
        <div className="hidden flex-col gap-2 lg:flex">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-[94px] animate-pulse rounded-xl border border-white/10 bg-[#0a0a0a]"
            />
          ))}
        </div>
      </section>
    );
  }

  // Fallback monochrome promotional spotlight when catalog has zero games
  if (featuredList.length === 0) {
    return (
      <section
        aria-label="Featured Spotlight"
        className="gvx-card overflow-hidden p-7 sm:p-10"
      >
        <div className="relative z-10 max-w-2xl">
          <div className="gvx-badge">
            <Gamepad2 className="h-3.5 w-3.5 text-white" />
            <span>GameVerseX Spotlight</span>
          </div>
          <h2 className="mt-5 text-2xl font-medium tracking-[-0.04em] text-white sm:text-4xl">
            {isAuthenticated && user ? (
              <>
                Welcome back,{' '}
                <em className="gvx-serif-em text-[1.08em]">
                  {user.displayName || user.username}
                </em>
              </>
            ) : (
              <>
                Your gaming{' '}
                <em className="gvx-serif-em text-[1.08em]">discovery</em> hub
              </>
            )}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9a9a9a]">
            Explore games, community-written walkthrough guides, maps, settings
            configurations, and developer plugins all in one place.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/discovery" className="gvx-btn gvx-btn-solid px-5">
              <span>Explore Games</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/guides" className="gvx-btn gvx-btn-ghost px-5">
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
    <section aria-label="Featured Gaming Spotlight" className="space-y-3.5">
      {/* Subtle Greeting Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9a9a9a]">
        {isAuthenticated && user ? (
          <div className="flex items-center gap-2">
            <span>
              Welcome back,{' '}
              <strong className="font-medium text-white">
                {user.displayName || user.username}
              </strong>
            </span>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#d8d8d8] hover:text-white hover:underline underline-offset-4"
            >
              <User className="h-3 w-3" />
              <span>Profile</span>
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span>Featured catalog picks updated live</span>
            <span className="text-white/25">·</span>
            <Link
              to="/signin"
              className="font-medium text-white hover:underline underline-offset-4"
            >
              Sign In
            </Link>
          </div>
        )}
      </div>

      {/* Monochrome Spotlight + Thumbnail Rail */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1fr_232px]">
        {/* Main Cinematic Stage */}
        <div className="group relative min-h-[340px] overflow-hidden rounded-2xl border border-white/14 bg-[#0a0a0a] sm:min-h-[410px]">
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
            <div className="absolute inset-0 bg-gradient-to-br from-[#1b1b1b] via-[#0c0c0c] to-black" />
          )}

          {/* Readability Gradient Overlay */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-black/88 via-black/40 to-transparent"
            aria-hidden="true"
          />

          {/* Top Navigation Arrows */}
          {featuredList.length > 1 && (
            <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured game"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-black/60 text-[#d8d8d8] backdrop-blur-md transition hover:border-white/50 hover:bg-black/85 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured game"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-black/60 text-[#d8d8d8] backdrop-blur-md transition hover:border-white/50 hover:bg-black/85 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Foreground Content */}
          <div className="relative z-10 flex h-full min-h-[340px] flex-col justify-end p-5 sm:min-h-[410px] sm:p-8">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-black">
                  Featured
                </span>
                {activeGame.genres?.slice(0, 3).map((genre) => (
                  <span
                    key={genre}
                    className="rounded-md border border-white/20 bg-black/60 px-2 py-0.5 text-[10px] font-medium text-[#e5e5e5] backdrop-blur-md"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              <h2 className="mt-3.5 text-2xl font-medium tracking-[-0.04em] text-white sm:text-4xl">
                {activeGame.name}
              </h2>

              {activeGame.description ? (
                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#d8d8d8]/90 sm:text-sm">
                  {activeGame.description}
                </p>
              ) : (
                <p className="mt-2.5 text-xs leading-relaxed text-[#b8b8b8] sm:text-sm">
                  Explore community maps, walkthroughs, optimization configs,
                  and tips for {activeGame.name}.
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Link
                  to="/discovery"
                  className="gvx-btn gvx-btn-solid h-10 px-5 text-xs sm:text-sm"
                >
                  <span>Explore Game</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/guides"
                  className="gvx-btn gvx-btn-ghost h-10 px-5 text-xs sm:text-sm"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>View Game Guides</span>
                </Link>
              </div>

              {/* Dots */}
              {featuredList.length > 1 && (
                <div
                  className="mt-5 flex items-center gap-1.5"
                  role="tablist"
                  aria-label="Featured games"
                >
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
                          ? 'w-7 bg-white'
                          : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side Selector Rail (Desktop) */}
        <div
          className="hidden flex-col gap-2 lg:flex"
          role="list"
          aria-label="Featured catalog titles"
        >
          {featuredList.map((game, idx) => {
            const active = idx === activeIndex;
            const imgBroken = failedImages[game._id];
            return (
              <button
                key={game._id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group flex flex-1 items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                  active
                    ? 'border-white/55 bg-[#151515] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                    : 'border-white/10 bg-[#0a0a0a] hover:border-white/25 hover:bg-[#111111]'
                }`}
              >
                <div className="h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#050507]">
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
                      <Gamepad2 className="h-4 w-4 text-[#666]" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={`line-clamp-2 text-xs font-medium leading-snug ${
                      active ? 'text-white' : 'text-[#b8b8b8] group-hover:text-white'
                    }`}
                  >
                    {game.name}
                  </div>
                  {game.genres?.[0] && (
                    <div className="mt-0.5 truncate text-[10px] text-[#767676]">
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
