import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, MessageSquare, Puzzle, Star } from 'lucide-react';
import { resolveMediaUrl } from '../../config/api';
import type {
  PluginCategoryRecord,
  PluginDeveloperSummary,
  PluginRecord,
} from '../../types/plugins';

interface PluginCardProps {
  plugin: PluginRecord;
}

export const PluginCard: React.FC<PluginCardProps> = ({ plugin }) => {
  const [iconError, setIconError] = useState(false);

  const categoryObj =
    typeof plugin.category === 'object' && plugin.category !== null
      ? (plugin.category as PluginCategoryRecord)
      : null;

  const developerObj =
    typeof plugin.developer === 'object' && plugin.developer !== null
      ? (plugin.developer as PluginDeveloperSummary)
      : null;

  const summary =
    plugin.shortDescription?.trim() ||
    plugin.description.slice(0, 120) +
      (plugin.description.length > 120 ? '...' : '');

  const hasReviews = plugin.reviewsCount > 0;
  const hasDownloads = plugin.downloadsCount > 0;

  return (
    <Link
      to={`/plugins/${encodeURIComponent(plugin.slug)}`}
      className="group flex flex-col justify-between rounded-xl border border-white/8 bg-[#191d24] p-4 transition hover:border-[#18a0fb]/60 hover:bg-[#1e232c]"
    >
      <div>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#111318]">
              {plugin.icon && !iconError ? (
                <img
                  src={resolveMediaUrl(plugin.icon)}
                  alt={`${plugin.name} icon`}
                  onError={() => setIconError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Puzzle className="h-5 w-5 text-[#38bdf8]" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-[13px] sm:text-sm font-bold text-white transition group-hover:text-[#5dc1ff]">
                {plugin.name}
              </h3>
              <p className="truncate text-[11px] text-gray-400">
                By {developerObj?.displayName || developerObj?.username || 'Developer'}
              </p>
              <p className="truncate text-[10px] text-gray-500">
                v{plugin.version}
              </p>
            </div>
          </div>

          {categoryObj && (
            <span className="shrink-0 rounded-md border border-white/10 bg-white/6 px-2 py-0.5 text-[10px] font-semibold text-gray-200">
              {categoryObj.name}
            </span>
          )}
        </div>

        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-gray-400">
          {summary}
        </p>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2.5 text-[11px] text-gray-400">
        <div className="flex items-center gap-3">
          {hasReviews ? (
            <span className="inline-flex items-center gap-1 font-medium text-amber-300">
              <Star
                className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              <span>{plugin.averageRating.toFixed(1)}</span>
            </span>
          ) : (
            <span className="text-[11px] text-gray-500">No ratings yet</span>
          )}

          <span className="inline-flex items-center gap-1 text-gray-400">
            <MessageSquare className="h-3 w-3" aria-hidden="true" />
            <span>
              {plugin.reviewsCount}{' '}
              {plugin.reviewsCount === 1 ? 'review' : 'reviews'}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {hasDownloads && (
            <span className="inline-flex items-center gap-1 text-gray-300">
              <Download className="h-3 w-3 text-[#38bdf8]" aria-hidden="true" />
              <span>{plugin.downloadsCount}</span>
            </span>
          )}
          <span className="text-[11px] font-semibold text-[#38bdf8] group-hover:underline">
            View
          </span>
        </div>
      </div>
    </Link>
  );
};
