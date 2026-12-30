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

const CATEGORY_BADGE_CLASSES: Record<
  HomeGuideFeedItem['routeSegment'],
  string
> = {
  maps: 'border-[#18a0fb]/30 bg-[#18a0fb]/15 text-[#5dc1ff]',
  levels: 'border-indigo-400/30 bg-indigo-500/15 text-indigo-300',
  optimization: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
  tips: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
};

export const HomeRecentGuidesSection: React.FC<HomeRecentGuidesSectionProps> = ({
  items,
  loading,
  error,
  onRetry,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section aria-labelledby="home-recent-guides-heading" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="home-recent-guides-heading"
            className="text-base sm:text-lg font-bold text-white"
          >
            Recently Added Game Guides
          </h2>
          <p className="text-xs text-gray-400">
            Latest published maps, walkthroughs, optimization configs, and tips
          </p>
        </div>
        <Link
          to="/guides"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#38bdf8] transition hover:text-[#5dc1ff]"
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
              className="h-60 animate-pulse rounded-xl border border-white/8 bg-[#171a20]"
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

      {!loading && !error && items.length === 0 && (
        <div className="rounded-xl border border-white/8 bg-[#171a20] p-6 text-center text-xs text-gray-400">
          No published game guides yet. Visit the{' '}
          <Link to="/guides" className="text-[#38bdf8] hover:underline">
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
                className="group flex flex-col justify-between overflow-hidden rounded-xl border border-white/8 bg-[#171a20] transition duration-200 hover:-translate-y-0.5 hover:border-[#18a0fb]/55 hover:bg-[#1d2128] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] motion-reduce:transform-none"
              >
                <div>
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#101216]">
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
                      <div className="flex h-full w-full items-center justify-center bg-[#14171e]">
                        <BookOpen className="h-7 w-7 text-gray-600" />
                      </div>
                    )}
                    <span
                      className={`absolute top-2.5 left-2.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-xs ${CATEGORY_BADGE_CLASSES[routeSegment]}`}
                    >
                      {categoryLabel}
                    </span>
                  </div>

                  <div className="p-3.5">
                    <div className="text-[11px] font-medium text-[#38bdf8]">
                      {gameName}
                    </div>
                    <h3 className="mt-1 line-clamp-1 text-sm font-bold text-white transition group-hover:text-[#5dc1ff]">
                      {guide.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-white/8 px-3.5 py-2.5 text-[11px] text-gray-400">
                  <span className="truncate">{authorName}</span>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-gray-500">
                      <Calendar className="h-3 w-3" />
                      {new Date(guide.createdAt).toLocaleDateString()}
                    </span>
                    <span className="font-semibold text-[#38bdf8] group-hover:underline">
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
