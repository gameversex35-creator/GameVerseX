import React from 'react';
import { GameArtwork } from '../common/GameArtwork';
import type { StoreMiniItem } from '../../types';

interface StoreMiniCardProps {
  item: StoreMiniItem;
}

export const StorePortraitCard: React.FC<StoreMiniCardProps> = ({ item }) => {
  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-white/8 bg-[#1c2028] p-2.5 transition hover:border-white/15">
      <div className="flex flex-1 flex-col">
        <div className="relative overflow-hidden rounded-lg border border-white/8">
          <GameArtwork
            variant={item.art}
            alt={item.title}
            className="aspect-[1/1] w-full"
          />
          {item.badge && (
            <span className="absolute top-1.5 left-1.5 rounded bg-[#18a0fb] px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {item.badge}
            </span>
          )}
        </div>
        <h4 className="mt-2 line-clamp-2 text-xs font-semibold text-white leading-snug">
          {item.title}
        </h4>
      </div>

      <div className="mt-2.5">
        {item.actionVariant === 'solid' ? (
          <button
            type="button"
            className="w-full rounded-md bg-[#18a0fb] py-1.5 text-center text-[11px] font-semibold text-white transition hover:bg-[#35b2ff]"
          >
            {item.actionLabel}
          </button>
        ) : (
          <div className="flex items-baseline gap-1.5 text-xs">
            <span className="font-semibold text-white">{item.price}</span>
            {item.originalPrice && (
              <span className="text-[11px] text-gray-500 line-through">
                {item.originalPrice}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export const StoreRowCard: React.FC<StoreMiniCardProps> = ({ item }) => {
  return (
    <article className="flex items-center gap-3 rounded-xl border border-white/8 bg-[#1c2028] p-2.5 transition hover:border-white/15">
      <GameArtwork
        variant={item.art}
        alt={item.title}
        className="h-14 w-14 shrink-0 rounded-lg border border-white/10"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
        <div className="min-w-0">
          <h4 className="truncate text-xs font-semibold text-white">
            {item.title}
          </h4>
          {item.subtitle && (
            <p className="truncate text-[11px] text-gray-400">
              {item.subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 text-xs">
            <span className="font-semibold text-white">{item.price}</span>
            {item.originalPrice && (
              <span className="text-[11px] text-gray-500 line-through">
                {item.originalPrice}
              </span>
            )}
          </div>
          <button
            type="button"
            className={
              item.actionVariant === 'solid'
                ? 'shrink-0 rounded-md bg-[#18a0fb] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#35b2ff]'
                : 'shrink-0 rounded-md border border-[#18a0fb]/60 bg-transparent px-2.5 py-1 text-[11px] font-semibold text-[#38bdf8] transition hover:bg-[#18a0fb]/10'
            }
          >
            {item.actionLabel}
          </button>
        </div>
      </div>
    </article>
  );
};
