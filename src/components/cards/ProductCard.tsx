import React from 'react';
import { Star } from 'lucide-react';
import { GameArtwork } from '../common/GameArtwork';
import type { MarketplaceProduct } from '../../types';

interface ProductCardProps {
  product: MarketplaceProduct;
  compact?: boolean;
}

const RARITY_STYLES: Record<NonNullable<MarketplaceProduct['rarityColor']>, string> = {
  cyan: 'bg-[#18a0fb]/90 text-white',
  purple: 'bg-purple-600/90 text-white',
  amber: 'bg-amber-500/90 text-slate-950',
  slate: 'bg-slate-700/90 text-white',
};

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  compact = false,
}) => {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#1a1e25] p-2.5 transition hover:border-white/16">
      <div>
        <div className="relative overflow-hidden rounded-lg border border-white/8">
          <GameArtwork
            variant={product.art}
            alt={product.title}
            className={compact ? 'aspect-[4/3] w-full' : 'aspect-square w-full'}
          />
          {product.rarity && (
            <span
              className={`absolute bottom-1.5 left-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                RARITY_STYLES[product.rarityColor ?? 'slate']
              }`}
            >
              {product.rarity}
            </span>
          )}
        </div>

        <div className="mt-2.5">
          {compact && (
            <h3 className="truncate text-xs font-bold tracking-wide text-white uppercase">
              {product.title}
            </h3>
          )}
          {!compact && (
            <h3 className="truncate text-[11px] font-medium text-gray-300">
              {product.title}
            </h3>
          )}
          <div className="mt-0.5 text-sm font-bold text-white">
            {product.price}
          </div>
          <div className="mt-1 flex items-center gap-0.5" aria-label={`${product.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`h-3 w-3 ${
                  idx < product.rating
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-gray-600'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>
      </div>

      {!compact && (
        <button
          type="button"
          className={`mt-2.5 w-full whitespace-nowrap rounded-md px-1.5 py-1.5 text-[10.5px] font-semibold transition ${
            product.featuredAction
              ? 'bg-[#18a0fb] text-white hover:bg-[#35b2ff]'
              : 'border border-white/15 bg-[#222730] text-gray-200 hover:border-white/25 hover:bg-[#2a303b]'
          }`}
        >
          Buy &amp; add to Cart
        </button>
      )}
    </article>
  );
};
