import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Gamepad2, RefreshCw } from 'lucide-react';
import { resolveMediaUrl } from '../../config/api';
import type { GameCatalogItem } from '../../services/gamesApi';

interface HomeGamesSectionProps {
  games: GameCatalogItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export const HomeGamesSection: React.FC<HomeGamesSectionProps> = ({
  games,
  loading,
  error,
  onRetry,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const visibleGames = games.slice(0, 8);

  return (
    <section aria-labelledby="home-explore-games-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="home-explore-games-heading"
            className="text-lg font-medium tracking-[-0.03em] text-white sm:text-xl"
          >
            Explore <em className="gvx-serif-em text-[1.08em]">Games</em>
          </h2>
          <p className="mt-0.5 text-xs text-[#9a9a9a]">
            Titles available in the GameVerseX catalog
          </p>
        </div>
        <Link
          to="/discovery"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#d8d8d8] transition hover:text-white"
        >
          <span>View All Games</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[16/10] animate-pulse rounded-[14px] border border-white/10 bg-[#0a0a0a]"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs text-rose-200">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-400/30 bg-rose-500/15 px-3 py-1 font-medium text-white hover:bg-rose-500/25"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {!loading && !error && visibleGames.length === 0 && (
        <div className="gvx-card p-6 text-center text-xs text-[#9a9a9a]">
          No games are listed in the catalog yet. Check back soon or explore{' '}
          <Link to="/guides" className="text-white underline underline-offset-4">
            Game Guides
          </Link>
          .
        </div>
      )}

      {!loading && !error && visibleGames.length > 0 && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleGames.map((game) => {
            const broken = failedImages[game._id];
            return (
              <Link
                key={game._id}
                to="/discovery"
                className="gvx-card group flex flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#050507]">
                  {game.coverImage && !broken ? (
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
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#0d0d0d]">
                      <Gamepad2 className="h-8 w-8 text-[#555]" />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="truncate text-sm font-medium tracking-[-0.02em] text-white">
                      {game.name}
                    </h3>
                    {game.genres && game.genres.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {game.genres.slice(0, 2).map((genre) => (
                          <span key={genre} className="gvx-chip px-2 py-0.5">
                            {genre}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-3.5 flex items-center justify-between border-t border-white/8 pt-2.5 text-[11px]">
                    <span className="text-[#767676]">
                      {game.platforms?.slice(0, 2).join(' · ') || 'Catalog Title'}
                    </span>
                    <span className="font-medium text-white group-hover:underline underline-offset-4">
                      View Game
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
};
