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
    <section aria-labelledby="home-explore-games-heading" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="home-explore-games-heading"
            className="text-base sm:text-lg font-bold text-white"
          >
            Explore Games
          </h2>
          <p className="text-xs text-gray-400">
            Titles available in the GameVerseX catalog
          </p>
        </div>
        <Link
          to="/discovery"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#38bdf8] transition hover:text-[#5dc1ff]"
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
              className="aspect-[16/10] animate-pulse rounded-xl border border-white/8 bg-[#171a20]"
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
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-400/30 bg-rose-500/15 px-3 py-1 font-semibold text-white hover:bg-rose-500/25"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {!loading && !error && visibleGames.length === 0 && (
        <div className="rounded-xl border border-white/8 bg-[#171a20] p-6 text-center text-xs text-gray-400">
          No games are listed in the catalog yet. Check back soon or explore{' '}
          <Link to="/guides" className="text-[#38bdf8] hover:underline">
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
                className="group flex flex-col overflow-hidden rounded-xl border border-white/8 bg-[#171a20] transition duration-200 hover:-translate-y-0.5 hover:border-[#18a0fb]/55 hover:bg-[#1d2128] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] motion-reduce:transform-none"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#101216]">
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
                    <div className="flex h-full w-full items-center justify-center bg-[#14171e]">
                      <Gamepad2 className="h-8 w-8 text-gray-600" />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <h3 className="truncate text-sm font-bold text-white transition group-hover:text-[#5dc1ff]">
                      {game.name}
                    </h3>
                    {game.genres && game.genres.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {game.genres.slice(0, 2).map((genre) => (
                          <span
                            key={genre}
                            className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-gray-300"
                          >
                            {genre}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px]">
                    <span className="text-gray-500">
                      {game.platforms?.slice(0, 2).join(' · ') || 'Catalog Title'}
                    </span>
                    <span className="font-semibold text-[#38bdf8] group-hover:underline">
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
