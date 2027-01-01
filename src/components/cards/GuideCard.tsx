import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Award, Play, ThumbsUp, UserCheck } from 'lucide-react';
import { GameArtwork } from '../common/GameArtwork';
import type {
  CommunityGuideItem,
  GuideCategoryItem,
  WalkthroughItem,
} from '../../types';

export const WalkthroughCard: React.FC<{ item: WalkthroughItem }> = ({ item }) => {
  return (
    <article className="gvx-card group overflow-hidden">
      <GameArtwork
        variant={item.art}
        alt={item.title}
        className="aspect-[16/10] w-full transition duration-300 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
      {item.hasPlayButton && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-black/65 text-white backdrop-blur-md">
            <Play className="ml-0.5 h-4 w-4 fill-white" aria-hidden="true" />
          </span>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 p-3.5">
        <h3 className="text-xs font-medium tracking-[-0.01em] text-white sm:text-sm">
          {item.title}
        </h3>
      </div>
    </article>
  );
};

export const CommunityGuideCard: React.FC<{ item: CommunityGuideItem }> = ({
  item,
}) => {
  return (
    <article className="gvx-card flex flex-col justify-between p-3">
      <div className="flex items-center gap-2.5">
        <GameArtwork
          variant={item.art}
          alt={item.title}
          className="h-12 w-12 shrink-0 rounded-lg border border-white/12"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xs font-medium text-white">
            {item.title}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-[#9a9a9a]">
            {item.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-white/8 pt-2 text-[10px] text-[#9a9a9a]">
        <span className="inline-flex items-center gap-1">
          <UserCheck className="h-3 w-3 text-[#767676]" aria-hidden="true" />
          <span>Verified</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[#d8d8d8]">
          <ThumbsUp className="h-3 w-3 text-white" aria-hidden="true" />
          <span>{item.views}</span>
        </span>
      </div>
    </article>
  );
};

export const GuideCategoryCard: React.FC<{ item: GuideCategoryItem }> = ({
  item,
}) => {
  const cardBody = (
    <article className="gvx-card flex h-full flex-col justify-between p-3.5">
      <div className="flex items-center gap-3">
        <GameArtwork
          variant={item.art}
          alt={item.title}
          className="h-12 w-12 shrink-0 rounded-lg border border-white/12"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xs font-medium text-white sm:text-[13px]">
            {item.title}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-[#9a9a9a]">
            {item.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/8 pt-2.5 text-[11px] text-[#9a9a9a]">
        <span className="inline-flex items-center gap-1">
          <Award className="h-3.5 w-3.5 text-[#d8d8d8]" aria-hidden="true" />
          <span>Creator Badges</span>
        </span>
        {item.to ? (
          <span className="inline-flex items-center gap-1 font-medium text-white">
            <span>Explore</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[#9a9a9a]">
            <ThumbsUp className="h-3 w-3" aria-hidden="true" />
            <span>Upvote</span>
          </span>
        )}
      </div>
    </article>
  );

  if (item.to) {
    return (
      <Link
        to={item.to}
        className="block rounded-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      >
        {cardBody}
      </Link>
    );
  }

  return cardBody;
};
