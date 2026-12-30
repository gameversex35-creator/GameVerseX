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
    <article className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#181c22]">
      <GameArtwork
        variant={item.art}
        alt={item.title}
        className="aspect-[16/10] w-full transition duration-300 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      {item.hasPlayButton && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white ring-1 ring-white/30 backdrop-blur-xs">
            <Play className="h-4 w-4 fill-white ml-0.5" aria-hidden="true" />
          </span>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 p-3">
        <h3 className="text-xs sm:text-sm font-semibold text-white">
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
    <article className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#191d24] p-2.5 transition hover:border-white/16">
      <div className="flex items-center gap-2.5">
        <GameArtwork
          variant={item.art}
          alt={item.title}
          className="h-12 w-12 shrink-0 rounded-lg border border-white/10"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xs font-semibold text-white">
            {item.title}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-gray-400">
            {item.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-white/6 pt-2 text-[10px] text-gray-400">
        <span className="inline-flex items-center gap-1">
          <UserCheck className="h-3 w-3 text-gray-500" aria-hidden="true" />
          <span>Verified</span>
        </span>
        <span className="inline-flex items-center gap-1 text-gray-300">
          <ThumbsUp className="h-3 w-3 text-[#18a0fb]" aria-hidden="true" />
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
    <article
      className={`flex h-full flex-col justify-between rounded-xl border bg-[#191d24] p-3 transition ${
        item.to
          ? 'border-[#18a0fb]/35 hover:border-[#18a0fb] hover:bg-[#1e2430]'
          : 'border-white/8 hover:border-white/16'
      }`}
    >
      <div className="flex items-center gap-3">
        <GameArtwork
          variant={item.art}
          alt={item.title}
          className="h-12 w-12 shrink-0 rounded-lg border border-white/10"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xs sm:text-[13px] font-semibold text-white">
            {item.title}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-gray-400">
            {item.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/6 pt-2 text-[11px] text-gray-400">
        <span className="inline-flex items-center gap-1">
          <Award className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          <span>Creator Badges</span>
        </span>
        {item.to ? (
          <span className="inline-flex items-center gap-1 font-semibold text-[#38bdf8]">
            <span>Explore</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-gray-400">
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
        className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
      >
        {cardBody}
      </Link>
    );
  }

  return cardBody;
};
