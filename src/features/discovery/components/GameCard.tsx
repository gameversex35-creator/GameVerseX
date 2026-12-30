import { Link } from 'react-router-dom';
import { Bookmark, Heart, Star } from 'lucide-react';
import { MediaFrame } from '../ui/MediaFrame';
import { buildDiscoveryDetailPath } from '../discoveryRoutes';
import type { GameSummary } from '../types/discovery.types';

export interface GameCardProps {
  game: GameSummary;
  isFavourite: boolean;
  inCollection: boolean;
  onToggleFavourite: (game: GameSummary) => void;
  onToggleCollection: (game: GameSummary) => void;
}

function formatReleaseDate(value: string | null): string {
  if (!value) {
    return 'Release TBA';
  }
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function GameCard({
  game,
  isFavourite,
  inCollection,
  onToggleFavourite,
  onToggleCollection,
}: GameCardProps) {
  const detailPath = buildDiscoveryDetailPath(game.slug);
  const genreLine =
    game.genres.length > 0 ? game.genres.slice(0, 2).join(' · ') : 'Genre uncategorized';
  const platformLine =
    game.platforms.length > 0
      ? game.platforms.slice(0, 3).join(' · ')
      : 'Platform TBA';

  return (
    <article className="gv-lift group flex flex-col overflow-hidden rounded-xl border border-[#222634] bg-[#11131A] hover:border-[#3B82F6]/60">
      <Link
        to={detailPath}
        className="block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3B82F6]"
      >
        <MediaFrame
          src={game.coverImageUrl ?? ''}
          alt={`${game.title} cover artwork`}
          aspectClassName="aspect-[16/9]"
          overlayClassName="bg-gradient-to-t from-[#11131A]/85 via-transparent to-transparent"
          imgClassName="gv-transition group-hover:scale-[1.02]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="truncate text-xs text-[#8B93A9]">{genreLine}</p>

        <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-[#F1F5F9]">
          <Link
            to={detailPath}
            className="line-clamp-1 gv-transition hover:text-[#60A5FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
          >
            {game.title}
          </Link>
        </h3>

        <p className="mt-1.5 truncate text-xs text-[#6E768E]">
          {formatReleaseDate(game.releaseDate)} · {platformLine}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#222634] pt-4">
          <div className="flex items-center gap-3 text-xs text-[#A1A8BC] tabular-nums">
            {game.rating !== null ? (
              <span
                className="inline-flex items-center gap-1"
                title="RAWG user rating out of 5"
              >
                <Star
                  className="h-3.5 w-3.5 text-[#60A5FA]"
                  aria-hidden="true"
                />
                <span>
                  {game.rating.toFixed(1)}/{game.ratingTop}
                </span>
              </span>
            ) : (
              <span className="text-[#6E768E]">Unrated</span>
            )}
            {game.metacriticScore !== null ? (
              <span
                className="font-mono text-[#A1A8BC]"
                title="Metacritic score"
              >
                MC {game.metacriticScore}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleFavourite(game)}
              aria-pressed={isFavourite}
              aria-label={
                isFavourite
                  ? `Remove ${game.title} from favourites`
                  : `Add ${game.title} to favourites`
              }
              title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border gv-transition cursor-pointer ${
                isFavourite
                  ? 'border-[#3B82F6]/60 bg-[#3B82F6]/15 text-[#60A5FA]'
                  : 'border-[#222634] bg-[#090A0F] text-[#8B93A9] hover:border-[#31374A] hover:text-[#F1F5F9]'
              }`}
            >
              <Heart
                className="h-4 w-4"
                fill={isFavourite ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => onToggleCollection(game)}
              aria-pressed={inCollection}
              aria-label={
                inCollection
                  ? `Remove ${game.title} from collection`
                  : `Save ${game.title} to collection`
              }
              title={inCollection ? 'In collection (click to remove)' : 'Save to collection'}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border gv-transition cursor-pointer ${
                inCollection
                  ? 'border-[#8B5CF6]/60 bg-[#8B5CF6]/15 text-[#A78BFA]'
                  : 'border-[#222634] bg-[#090A0F] text-[#8B93A9] hover:border-[#31374A] hover:text-[#F1F5F9]'
              }`}
            >
              <Bookmark
                className="h-4 w-4"
                fill={inCollection ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function GameCardSkeleton() {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-xl border border-[#222634] bg-[#11131A]"
      aria-hidden="true"
    >
      <div className="aspect-[16/9] animate-pulse bg-[#161923]" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-28 animate-pulse rounded bg-[#161923]" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-[#1C202D]" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-[#161923]" />
        <div className="flex items-center justify-between border-t border-[#222634] pt-4">
          <div className="h-4 w-20 animate-pulse rounded bg-[#161923]" />
          <div className="flex gap-1.5">
            <div className="h-9 w-9 animate-pulse rounded-lg bg-[#161923]" />
            <div className="h-9 w-9 animate-pulse rounded-lg bg-[#161923]" />
          </div>
        </div>
      </div>
    </div>
  );
}
