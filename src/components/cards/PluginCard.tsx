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
      className="gvx-card group flex flex-col justify-between p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
    >
      <div>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/14 bg-[#050507]">
              {plugin.icon && !iconError ? (
                <img
                  src={resolveMediaUrl(plugin.icon)}
                  alt={`${plugin.name} icon`}
                  onError={() => setIconError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Puzzle className="h-5 w-5 text-[#d8d8d8]" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-[13px] font-medium tracking-[-0.02em] text-white sm:text-sm">
                {plugin.name}
              </h3>
              <p className="truncate text-[11px] text-[#9a9a9a]">
                By{' '}
                {developerObj?.displayName ||
                  developerObj?.username ||
                  'Developer'}
              </p>
              <p className="truncate text-[10px] text-[#767676]">
                v{plugin.version}
              </p>
            </div>
          </div>

          {categoryObj && (
            <span className="gvx-chip shrink-0 px-2 py-0.5">
              {categoryObj.name}
            </span>
          )}
        </div>

        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#9a9a9a]">
          {summary}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3 text-[11px] text-[#9a9a9a]">
        <div className="flex items-center gap-3">
          {hasReviews ? (
            <span className="inline-flex items-center gap-1 font-medium text-white">
              <Star
                className="h-3.5 w-3.5 fill-white text-white"
                aria-hidden="true"
              />
              <span>{plugin.averageRating.toFixed(1)}</span>
            </span>
          ) : (
            <span className="text-[11px] text-[#767676]">No ratings yet</span>
          )}

          <span className="inline-flex items-center gap-1 text-[#9a9a9a]">
            <MessageSquare className="h-3 w-3" aria-hidden="true" />
            <span>
              {plugin.reviewsCount}{' '}
              {plugin.reviewsCount === 1 ? 'review' : 'reviews'}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {hasDownloads && (
            <span className="inline-flex items-center gap-1 text-[#d8d8d8]">
              <Download className="h-3 w-3 text-[#9a9a9a]" aria-hidden="true" />
              <span>{plugin.downloadsCount}</span>
            </span>
          )}
          <span className="font-medium text-white group-hover:underline underline-offset-4">
            View
          </span>
        </div>
      </div>
    </Link>
  );
};
