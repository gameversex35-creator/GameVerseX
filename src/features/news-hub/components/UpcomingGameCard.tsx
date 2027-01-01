import { Link } from 'react-router-dom';
import { Calendar, Star } from 'lucide-react';
import { MediaFrame } from '../../discovery/ui/MediaFrame';
import { buildDiscoveryDetailPath } from '../../discovery/discoveryRoutes';
import type { GameSummary } from '../../discovery/types/discovery.types';

export interface UpcomingGameCardProps {
  game: GameSummary;
}

function formatReleaseDate(value: string | null): string {
  if (!value) {
    return 'TBA';
  }
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
  });
}

export function UpcomingGameCard({ game }: UpcomingGameCardProps) {
  const detailPath = buildDiscoveryDetailPath(game.slug);
  const genreLine =
    game.genres.length > 0 ? game.genres.slice(0, 2).join(' · ') : 'PC Game';
  const platformLine =
    game.platforms.length > 0
      ? game.platforms.slice(0, 3).join(' · ')
      : 'Platform TBA';

  return (
    <article className="gvx-card group flex h-full flex-col overflow-hidden">
      <Link
        to={detailPath}
        className="block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/50"
      >
        <MediaFrame
          src={game.coverImageUrl ?? ''}
          alt={`${game.title} cover artwork`}
          aspectClassName="aspect-[16/9]"
          overlayClassName="bg-gradient-to-t from-black/80 via-transparent to-transparent"
          imgClassName="gv-transition group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="truncate text-xs font-medium text-white">{genreLine}</p>

        <h3 className="mt-1.5 font-display text-base font-medium leading-snug tracking-[-0.02em] text-white">
          <Link
            to={detailPath}
            className="line-clamp-2 transition hover:text-[#d8d8d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
          >
            {game.title}
          </Link>
        </h3>

        <p className="mt-2 mb-5 truncate text-xs text-[#9a9a9a]">
          {platformLine}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-3.5 text-xs">
          <div className="flex min-w-0 items-center gap-2.5 text-[#9a9a9a] tabular-nums">
            {game.rating !== null ? (
              <span className="inline-flex items-center gap-1 text-white">
                <Star className="h-3.5 w-3.5 fill-white text-white" aria-hidden="true" />
                <span>
                  {game.rating.toFixed(1)}/{game.ratingTop}
                </span>
              </span>
            ) : game.addedCount !== null && game.addedCount > 0 ? (
              <span className="truncate">
                {game.addedCount.toLocaleString('en-US')} tracking
              </span>
            ) : (
              <span className="text-[#767676]">Upcoming</span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3 tabular-nums">
            <span className="inline-flex items-center gap-1 text-[#767676]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatReleaseDate(game.releaseDate)}</span>
            </span>

            <Link
              to={detailPath}
              className="font-medium text-white transition hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
            >
              Open
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function UpcomingGameCardSkeleton() {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-[14px] border border-white/10 bg-[#0a0a0a]"
      aria-hidden="true"
    >
      <div className="aspect-[16/9] animate-pulse bg-[#111]" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-24 animate-pulse rounded bg-[#141414]" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-[#1a1a1a]" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-[#141414]" />
        <div className="flex items-center justify-between border-t border-white/8 pt-3.5">
          <div className="h-3 w-20 animate-pulse rounded bg-[#141414]" />
          <div className="h-3 w-24 animate-pulse rounded bg-[#141414]" />
        </div>
      </div>
    </div>
  );
}
