import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { MediaFrame } from '../ui/MediaFrame';
import { buildMarketplaceProductPath } from '../marketplaceRoutes';
import { MARKET_CATEGORY_MAP } from '../data/catalog';
import { useMarketplace } from '../context/MarketplaceContext';
import { AVAILABILITY_LABELS, formatInr } from '../utils/formatInr';
import type { MarketProduct } from '../types/marketplace.types';

export interface MarketProductCardProps {
  product: MarketProduct;
}

export function MarketProductCard({ product }: MarketProductCardProps) {
  const { addToCart, getCartQuantity, isInWishlist, toggleWishlist } =
    useMarketplace();
  const inWishlist = isInWishlist(product._id);
  const cartQty = getCartQuantity(product._id);
  const categoryName =
    MARKET_CATEGORY_MAP[product.categorySlug]?.name ?? product.categorySlug;
  const detailPath = buildMarketplaceProductPath(product.slug);
  const isOutOfStock = product.availability === 'out_of_stock';

  return (
    <article className="gvx-card flex h-full flex-col overflow-hidden">
      <Link
        to={detailPath}
        className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
      >
        <MediaFrame
          src={product.imageUrl}
          alt={product.imageAlt}
          aspectClassName="aspect-[4/3]"
          className="border-b border-white/10"
          imgClassName="gv-transition hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="truncate text-xs text-[#9a9a9a]">
          <span>{categoryName}</span>
          <span className="mx-1.5 text-white/25" aria-hidden="true">
            ·
          </span>
          <span
            className={
              product.availability === 'out_of_stock'
                ? 'text-[#767676]'
                : product.availability === 'low_stock'
                  ? 'text-[#F59E0B]'
                  : 'text-[#d8d8d8]'
            }
          >
            {AVAILABILITY_LABELS[product.availability]}
          </span>
        </p>

        <h3 className="mt-2 font-display text-base font-medium leading-snug tracking-[-0.02em] text-white">
          <Link
            to={detailPath}
            className="gv-transition hover:text-[#d8d8d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-2 mb-5 line-clamp-2 text-xs leading-relaxed text-[#9a9a9a]">
          {product.shortDescription}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="font-mono text-sm font-medium text-white tabular-nums">
            {formatInr(product.priceInr)}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleWishlist(product._id)}
              aria-pressed={inWishlist}
              aria-label={
                inWishlist
                  ? `Remove ${product.name} from wishlist`
                  : `Add ${product.name} to wishlist`
              }
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border gv-transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50 ${
                inWishlist
                  ? 'border-white/45 bg-white/12 text-white'
                  : 'border-white/14 bg-black text-[#9a9a9a] hover:border-white/40 hover:text-white'
              }`}
            >
              <Heart
                className="h-4 w-4"
                fill={inWishlist ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => addToCart(product._id, 1)}
              aria-label={
                isOutOfStock
                  ? `${product.name} is out of stock`
                  : `Add ${product.name} to cart`
              }
              className="gvx-btn gvx-btn-solid h-9 px-3 text-xs whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                {isOutOfStock
                  ? 'Unavailable'
                  : cartQty > 0
                    ? `In cart (${cartQty})`
                    : 'Add'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
