import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { MediaFrame } from '../ui/MediaFrame';
import {
  buildMarketplaceProductPath,
  MARKETPLACE_ROUTES as ROUTES,
} from '../marketplaceRoutes';
import { MarketSubNav } from '../components/MarketSubNav';
import { useMarketplace } from '../context/MarketplaceContext';
import { getProductById, MARKET_CATEGORY_MAP } from '../data/catalog';
import { AVAILABILITY_LABELS, formatInr } from '../utils/formatInr';

export function MarketWishlistPage() {
  const { wishlistIds, removeFromWishlist, moveWishlistItemToCart } = useMarketplace();

  const savedProducts = wishlistIds
    .map((id) => getProductById(id))
    .filter((product): product is NonNullable<typeof product> => product !== undefined);

  return (
    <AppShell>
      <div className="gv-enter">
      <section className="border-b border-white/12 py-10 sm:py-12">
        <Container>
          <p className="mb-2 text-xs font-medium tracking-[0.06em] text-white">
            Marketplace · Wishlist
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Saved wishlist
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#b8b8b8]">
            Bookmark gear you are planning to pick up next and move items directly into your cart.
          </p>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container className="space-y-10">
          <MarketSubNav />

          {savedProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/12 bg-[#0a0a0a]/60 px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/12 bg-[#0a0a0a] text-white">
                <Heart className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-xl font-semibold text-white">
                Your wishlist is empty
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#9a9a9a]">
                Tap the heart icon on any Marketplace product to save it here for quick access.
              </p>
              <div className="mt-6">
                <ButtonLink to={ROUTES.marketplaceCategories} variant="primary" size="md">
                  <span>Browse products</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {savedProducts.map((product) => {
                const isOutOfStock = product.availability === 'out_of_stock';
                return (
                  <article
                    key={product._id}
                    className="flex h-full flex-col overflow-hidden rounded-xl border border-white/12 bg-[#0a0a0a]"
                  >
                    <Link to={buildMarketplaceProductPath(product.slug)}>
                      <MediaFrame
                        src={product.imageUrl}
                        alt={product.imageAlt}
                        aspectClassName="aspect-[4/3]"
                        className="border-b border-white/12"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs text-[#767676]">
                        {MARKET_CATEGORY_MAP[product.categorySlug]?.name} ·{' '}
                        {AVAILABILITY_LABELS[product.availability]}
                      </p>
                      <h3 className="mt-2 font-display text-base font-semibold text-white">
                        <Link
                          to={buildMarketplaceProductPath(product.slug)}
                          className="gv-transition hover:text-white"
                        >
                          {product.name}
                        </Link>
                      </h3>
                      <p className="mt-2 mb-5 font-mono text-sm font-medium text-white tabular-nums">
                        {formatInr(product.priceInr)}
                      </p>

                      <div className="mt-auto flex items-center gap-2 border-t border-white/12 pt-4">
                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => moveWishlistItemToCart(product._id)}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-white px-3 text-xs font-medium text-black whitespace-nowrap shrink-0 gv-transition hover:bg-[#e5e5e5] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isOutOfStock ? 'Unavailable' : 'Move to cart'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(product._id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#0a0a0a] text-[#9a9a9a] gv-transition hover:border-white/30 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Container>
      </section>
    </div>
    </AppShell>
  );
}
