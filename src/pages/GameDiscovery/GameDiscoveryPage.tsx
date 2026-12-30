import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { HolidaySaleBanner } from '../../components/common/HolidaySaleBanner';
import { GameArtwork } from '../../components/common/GameArtwork';
import {
  discoverCarouselGames,
  discoverGridItems,
  discoveryLiveActivity,
  discoveryTrendingMetrics,
  newReleaseGames,
} from '../../data/discoveryData';

export const GameDiscoveryPage: React.FC = () => {
  const [activeSlide, setActiveSlide] = useState(0);

  const rightSidebar = (
    <>
      {/* Live Activity */}
      <section aria-labelledby="disc-live-activity">
        <h2
          id="disc-live-activity"
          className="text-[13px] font-semibold text-white"
        >
          Live Activity
        </h2>
        <div className="mt-3 flex flex-col gap-3">
          {discoveryLiveActivity.map((item) => (
            <div key={item.id} className="flex items-start gap-2.5">
              <GameArtwork
                variant={item.art}
                alt={item.title}
                className="h-9 w-9 shrink-0 rounded-lg border border-white/10"
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-gray-100">
                  {item.title}
                </div>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-gray-400">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trending Bars */}
      <section aria-labelledby="disc-trending">
        <h2 id="disc-trending" className="text-[13px] font-semibold text-white">
          Trending
        </h2>
        <div className="mt-3 flex flex-col gap-3">
          {discoveryTrendingMetrics.map((metric) => (
            <div key={metric.id}>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-medium text-gray-300">{metric.label}</span>
                <span className="font-semibold text-gray-200">
                  {metric.percent}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#18a0fb]"
                  style={{ width: `${metric.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );

  return (
    <AppShell searchPlaceholder="Search games" rightSidebar={rightSidebar}>
      <div className="flex flex-col gap-5">
        <HolidaySaleBanner compact />

        {/* Discover Row */}
        <section aria-labelledby="disc-discover-heading">
          <h1
            id="disc-discover-heading"
            className="mb-3 text-sm sm:text-base font-bold text-white"
          >
            Discover
          </h1>

          <div className="relative">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {discoverCarouselGames.map((game) => (
                <article
                  key={game.id}
                  className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#181b22]"
                >
                  <GameArtwork
                    variant={game.art}
                    alt={game.title}
                    className="aspect-[16/10] w-full transition duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <h2 className="text-xs sm:text-sm font-bold text-white">
                      {game.title}
                    </h2>
                    {game.subtitle && (
                      <p className="mt-0.5 text-[11px] text-gray-300/80">
                        {game.subtitle}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev + 1) % 5)}
              aria-label="Next featured games"
              className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#121419]/90 text-white shadow-md transition hover:bg-[#1f242d]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Pagination Dots */}
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {[0, 1, 2, 3, 4].map((dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setActiveSlide(dot)}
                aria-label={`Slide ${dot + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  activeSlide === dot
                    ? 'w-4 bg-[#18a0fb]'
                    : 'w-1.5 bg-white/25 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        </section>

        {/* New Releases */}
        <section aria-labelledby="disc-new-releases">
          <h2
            id="disc-new-releases"
            className="mb-3 text-sm sm:text-base font-bold text-white"
          >
            New Releases
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {newReleaseGames.map((game) => (
              <article
                key={game.id}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#181b22]"
              >
                <GameArtwork
                  variant={game.art}
                  alt={game.title}
                  className="aspect-[16/10] w-full transition duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-2.5">
                  <h3 className="truncate text-xs font-semibold text-white">
                    {game.title}
                  </h3>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Discover Grid */}
        <section aria-labelledby="disc-grid-heading">
          <h2
            id="disc-grid-heading"
            className="mb-3 text-sm sm:text-base font-bold text-white"
          >
            Discover Grid
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {discoverGridItems.map((tile) => (
              <article
                key={tile.id}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#181b22]"
              >
                <GameArtwork
                  variant={tile.art}
                  alt={tile.title}
                  className="aspect-[4/3] w-full transition duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <h3 className="text-xs sm:text-[13px] font-bold text-white">
                    {tile.title}
                  </h3>
                  {tile.subtitle && (
                    <p className="mt-0.5 text-[11px] text-gray-300">
                      {tile.subtitle}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
};
