import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { MediaFrame } from '../ui/MediaFrame';
import { SectionHeading } from '../ui/SectionHeading';
import {
  buildMarketplaceCategoryPath,
  MARKETPLACE_ROUTES as ROUTES,
} from '../marketplaceRoutes';
import { MarketProductCard } from '../components/MarketProductCard';
import { MarketSubNav } from '../components/MarketSubNav';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  getProductBySlug,
  getRelatedProducts,
  MARKET_CATEGORY_MAP,
} from '../data/catalog';
import { AVAILABILITY_LABELS, formatInr } from '../utils/formatInr';

export function MarketProductDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const product = getProductBySlug(slug);
  const { addToCart, getCartQuantity, isInWishlist, toggleWishlist } = useMarketplace();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedImage(0);
    setQuantity(1);
  }, [slug]);

  if (!product) {
    return (
      <AppShell>
      <section className="py-20 sm:py-28">
        <Container size="narrow" className="text-center">
          <p className="font-mono text-xs text-white">404</p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-white">
            Product not found
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#b8b8b8]">
            The requested product could not be found in the GameVerse X Marketplace catalog.
          </p>
          <div className="mt-7">
            <ButtonLink to={ROUTES.marketplace} variant="primary" size="md">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Marketplace</span>
            </ButtonLink>
          </div>
        </Container>
      </section>
      </AppShell>
    );
  }

  const category = MARKET_CATEGORY_MAP[product.categorySlug];
  const relatedProducts = getRelatedProducts(product, 3);
  const inWishlist = isInWishlist(product._id);
  const cartQty = getCartQuantity(product._id);
  const isOutOfStock = product.availability === 'out_of_stock';
  const activeImage = product.gallery[selectedImage] ?? product.imageUrl;

  return (
    <AppShell>
      <div className="gv-enter">
      <section className="py-10 sm:py-14">
        <Container className="space-y-12">
          <MarketSubNav />

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#9a9a9a]">
            <Link to={ROUTES.marketplace} className="gv-transition hover:text-white">
              Marketplace
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to={buildMarketplaceCategoryPath(category.slug)}
              className="gv-transition hover:text-white"
            >
              {category.name}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-white">{product.name}</span>
          </div>

          <div className="grid items-start gap-10 lg:grid-cols-12">
            {/* Gallery */}
            <div className="space-y-4 lg:col-span-7 lg:sticky lg:top-24">
              <MediaFrame
                src={activeImage}
                alt={product.imageAlt}
                aspectClassName="aspect-[16/10]"
                className="rounded-xl border border-white/12"
                priority
              />

              {product.gallery.length > 1 ? (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {product.gallery.map((src, idx) => (
                    <button
                      key={`${product._id}-img-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      aria-label={`View image ${idx + 1} of ${product.name}`}
                      className={`overflow-hidden rounded-lg border gv-transition cursor-pointer ${
                        selectedImage === idx
                          ? 'border-white/55'
                          : 'border-white/12 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <MediaFrame
                        src={src}
                        alt={`${product.name} view ${idx + 1}`}
                        aspectClassName="aspect-[4/3]"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Purchase module */}
            <div className="space-y-6 rounded-xl border border-white/12 bg-[#0a0a0a] p-6 sm:p-8 lg:col-span-5">
              <div>
                <p className="text-xs text-[#9a9a9a]">
                  <span className="text-white">{category.name}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{product.sku}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span
                    className={
                      product.availability === 'low_stock'
                        ? 'text-[#F59E0B]'
                        : product.availability === 'out_of_stock'
                          ? 'text-[#9a9a9a]'
                          : 'text-[#b8b8b8]'
                    }
                  >
                    {AVAILABILITY_LABELS[product.availability]}
                  </span>
                </p>

                <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {product.name}
                </h1>

                <p className="mt-4 font-mono text-2xl font-medium text-white tabular-nums">
                  {formatInr(product.priceInr)}
                </p>
                <p className="mt-1 text-xs text-[#767676]">
                  Inclusive of all taxes · Free delivery above ₹4,999
                </p>

                <p className="mt-5 text-sm leading-relaxed text-[#b8b8b8]">
                  {product.description}
                </p>
              </div>

              <div className="space-y-4 border-t border-white/12 pt-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex w-fit shrink-0 items-center rounded-lg border border-white/12 bg-[#0a0a0a]">
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="inline-flex h-11 w-10 items-center justify-center text-[#b8b8b8] gv-transition hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center font-mono text-sm text-white tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity >= 10}
                      onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                      aria-label="Increase quantity"
                      className="inline-flex h-11 w-10 items-center justify-center text-[#b8b8b8] gv-transition hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => addToCart(product._id, quantity)}
                    className="inline-flex h-11 w-full min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-black gv-transition hover:bg-[#e5e5e5] disabled:opacity-45 disabled:cursor-not-allowed sm:w-auto sm:px-5 cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate tabular-nums">
                      {isOutOfStock
                        ? 'Out of stock'
                        : cartQty > 0
                          ? `Add to cart (${cartQty} in bag)`
                          : 'Add to cart'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product._id)}
                  aria-pressed={inWishlist}
                  className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium gv-transition cursor-pointer ${
                    inWishlist
                      ? 'border-white/45 bg-white/12 text-white'
                      : 'border-white/12 bg-[#0a0a0a] text-white hover:border-white/30'
                  }`}
                >
                  <Heart
                    className="h-4 w-4"
                    fill={inWishlist ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span>{inWishlist ? 'Saved in wishlist' : 'Add to wishlist'}</span>
                </button>
              </div>

              <div className="border-t border-white/12 pt-6">
                <h2 className="font-display text-sm font-semibold text-white">
                  Product specifications
                </h2>
                <dl className="mt-4 divide-y divide-[#222634]/80 text-sm">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-baseline justify-between gap-4 py-2.5"
                    >
                      <dt className="text-[#767676]">{spec.label}</dt>
                      <dd className="text-right text-[#b8b8b8]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          <section aria-label="Related products" className="border-t border-white/12 pt-12">
            <SectionHeading
              kicker="Explore more"
              title="Related products"
              description="Complementary gear from the same department and setup lineup."
            />
            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {relatedProducts.map((item) => (
                <MarketProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        </Container>
      </section>
    </div>
    </AppShell>
  );
}
