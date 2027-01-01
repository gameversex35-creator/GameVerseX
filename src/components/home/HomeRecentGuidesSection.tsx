import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import { resolveMediaUrl } from '../../config/api';
import type { MapGuideRecord } from '../../types/maps';

export interface HomeGuideFeedItem {
  guide: MapGuideRecord;
  categoryLabel: string;
  routeSegment: 'maps' | 'levels' | 'optimization' | 'tips';
}

interface HomeRecentGuidesSectionProps {
  items: HomeGuideFeedItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export const HomeRecentGuidesSection: React.FC<HomeRecentGuidesSectionProps> = ({
  items,
  loading,
  error,
  onRetry,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section aria-labelledby="home-recent-guides-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="home-recent-guides-heading"
            className="text-lg font-medium tracking-[-0.03em] text-white sm:text-xl"
          >
            Recently Added{' '}
            <em className="gvx-serif-em text-[1.08em]">Game Guides</em>
          </h2>
          <p className="mt-0.5 text-xs text-[#9a9a9a]">
            Latest published maps, walkthroughs, optimization configs, and tips
          </p>
        </div>
        <Link
          to="/guides"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#d8d8d8] transition hover:text-white"
        >
          <span>Explore Guide Hub</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-60 animate-pulse rounded-[14px] border border-white/10 bg-[#0a0a0a]"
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

      {!loading && !error && items.length === 0 && (
        <div className="gvx-card p-6 text-center text-xs text-[#9a9a9a]">
          No published game guides yet. Visit the{' '}
          <Link to="/guides" className="text-white underline underline-offset-4">
            Game Guide Hub
          </Link>{' '}
          to contribute the first guide.
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ guide, categoryLabel, routeSegment }) => {
            const thumb = guide.coverImage || guide.image || '';
            const key = `${routeSegment}-${guide._id}`;
            const broken = failedImages[key];
            const gameName =
              typeof guide.game === 'object' && guide.game?.name
                ? guide.game.name
                : 'Game Guide';
            const authorName =
              guide.author?.displayName ||
              guide.author?.username ||
              'Community Author';

            return (
              <Link
                key={key}
                to={`/guides/${routeSegment}/guide/${encodeURIComponent(guide._id)}`}
                className="gvx-card group flex flex-col justify-between overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                <div>
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#050507]">
                    {thumb && !broken ? (
                      <img
                        src={resolveMediaUrl(thumb)}
                        alt={guide.title}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [key]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#0d0d0d]">
                        <BookOpen className="h-7 w-7 text-[#555]" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 rounded-md border border-white/25 bg-black/70 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                      {categoryLabel}
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="text-[11px] font-medium text-[#9a9a9a]">
                      {gameName}
                    </div>
                    <h3 className="mt-1 line-clamp-1 text-sm font-medium tracking-[-0.02em] text-white">
                      {guide.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-white/8 px-4 py-2.5 text-[11px] text-[#9a9a9a]">
                  <span className="truncate">{authorName}</span>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="inline-flex items-center gap-1 text-[#767676]">
                      <Calendar className="h-3 w-3" />
                      {new Date(guide.createdAt).toLocaleDateString()}
                    </span>
                    <span className="font-medium text-white group-hover:underline underline-offset-4">
                      Open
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
