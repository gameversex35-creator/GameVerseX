import React from 'react';
import { Star } from 'lucide-react';
import { GameArtwork } from '../common/GameArtwork';
import type { TrendingGame } from '../../types';

interface TrendingGameCardProps {
  game: TrendingGame;
}

export const TrendingGameCard: React.FC<TrendingGameCardProps> = ({ game }) => {
  return (
    <article className="flex items-center gap-3 rounded-xl border border-white/8 bg-[#1e222a] p-2.5 transition hover:border-white/15 hover:bg-[#232832]">
      <GameArtwork
        variant={game.art}
        alt={game.title}
        className="h-14 w-16 shrink-0 rounded-lg border border-white/10"
      />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[13px] font-semibold text-white leading-snug">
          {game.title}
        </h3>
        {game.subtitle && (
          <p className="mt-0.5 truncate text-[11px] text-gray-400">
            {game.subtitle}
          </p>
        )}
        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-gray-400">
          <Star className="h-3 w-3 fill-gray-400 text-gray-400 shrink-0" aria-hidden="true" />
          <span className="font-medium text-gray-300">{game.rating}</span>
          {game.votes && <span className="text-gray-500">{game.votes}</span>}
        </div>
      </div>
    </article>
  );
};
