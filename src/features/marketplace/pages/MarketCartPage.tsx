import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { MediaFrame } from '../ui/MediaFrame';
import {
  buildMarketplaceProductPath,
  MARKETPLACE_ROUTES as ROUTES,
} from '../marketplaceRoutes';
import { MarketSubNav } from '../components/MarketSubNav';
import {
  FREE_SHIPPING_THRESHOLD_INR,
  MAX_CART_QUANTITY,
  useMarketplace,
} from '../context/MarketplaceContext';
import { getProductById, MARKET_CATEGORY_MAP } from '../data/catalog';
import { formatInr } from '../utils/formatInr';

export function MarketCartPage() {
  const {
    cartItems,
    cartCount,
    subtotalInr,
    shippingInr,
    totalInr,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useMarketplace();

  const resolvedItems = cartItems
    .map((entry) => {
      const product = getProductById(entry.productId);
      return product ? { product, quantity: entry.quantity } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_INR - subtotalInr,
  );

  return (
    <AppShell>
      <div className="gv-enter">
      <section className="border-b border-white/12 py-10 sm:py-12">
        <Container>
          <p className="mb-2 text-xs font-medium tracking-[0.06em] text-white">
            Marketplace · Cart
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Shopping cart
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#b8b8b8]">
            Adjust quantities, review live INR totals, and continue to checkout when you are ready.
          </p>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container className="space-y-10">
          <MarketSubNav />

          {resolvedItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/12 bg-[#0a0a0a]/60 px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/12 bg-[#0a0a0a] text-white">
                <ShoppingCart className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-xl font-semibold text-white">
                Your shopping cart is empty
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#9a9a9a]">
                Explore keyboards, headsets, OLED displays, and desk gear to add items to your cart.
              </p>
              <div className="mt-6">
                <ButtonLink to={ROUTES.marketplaceCategories} variant="primary" size="md">
                  <span>Browse products</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="flex items-center justify-between text-xs text-[#767676]">
                  <span className="tabular-nums">
                    {cartCount} item{cartCount === 1 ? '' : 's'} in cart
                  </span>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="font-medium text-[#b8b8b8] gv-transition hover:text-white cursor-pointer"
                  >
                    Clear cart
                  </button>
                </div>

                <div className="divide-y divide-[#222634] overflow-hidden rounded-xl border border-white/12 bg-[#0a0a0a]">
                  {resolvedItems.map(({ product, quantity }) => (
                    <div
                      key={product._id}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <Link
                        to={buildMarketplaceProductPath(product.slug)}
                        className="w-full shrink-0 sm:w-28"
                      >
                        <MediaFrame
                          src={product.imageUrl}
                          alt={product.imageAlt}
                          aspectClassName="aspect-[4/3]"
                          className="rounded-lg border border-white/12"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-[#767676]">
                          {MARKET_CATEGORY_MAP[product.categorySlug]?.name} · {product.sku}
                        </p>
                        <h3 className="mt-1 truncate font-display text-base font-semibold text-white">
                          <Link
                            to={buildMarketplaceProductPath(product.slug)}
                            className="gv-transition hover:text-white"
                          >
                            {product.name}
                          </Link>
                        </h3>
                        <p className="mt-1 font-mono text-xs text-[#b8b8b8] tabular-nums">
                          {formatInr(product.priceInr)} each
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="flex items-center rounded-lg border border-white/12 bg-[#0a0a0a]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product._id, quantity - 1)}
                            aria-label={`Decrease quantity for ${product.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center text-[#b8b8b8] gv-transition hover:text-white cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs text-white tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            disabled={quantity >= MAX_CART_QUANTITY}
                            onClick={() => updateCartQuantity(product._id, quantity + 1)}
                            aria-label={`Increase quantity for ${product.name}`}
                            title={
                              quantity >= MAX_CART_QUANTITY
                                ? `Maximum quantity (${MAX_CART_QUANTITY}) reached`
                                : undefined
                            }
                            className="inline-flex h-9 w-9 items-center justify-center text-[#b8b8b8] gv-transition hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-[#b8b8b8] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="w-24 text-right font-mono text-sm font-medium text-white tabular-nums">
                          {formatInr(product.priceInr * quantity)}
                        </p>

                        <button
                          type="button"
                          onClick={() => removeFromCart(product._id)}
                          aria-label={`Remove ${product.name} from cart`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#767676] gv-transition hover:bg-[#111318] hover:text-white cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <aside className="rounded-xl border border-white/12 bg-[#0a0a0a] p-6 lg:col-span-4 lg:sticky lg:top-24">
                <h2 className="font-display text-lg font-semibold text-white">
                  Order summary
                </h2>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#9a9a9a]">
                      Subtotal ({cartCount} item{cartCount === 1 ? '' : 's'})
                    </dt>
                    <dd className="font-mono text-white tabular-nums">
                      {formatInr(subtotalInr)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#9a9a9a]">Shipping</dt>
                    <dd className="font-mono text-white tabular-nums">
                      {shippingInr === 0 ? 'Free' : formatInr(shippingInr)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-t border-white/12 pt-4 text-base font-medium">
                    <dt className="text-white">Total</dt>
                    <dd className="font-mono text-white tabular-nums">
                      {formatInr(totalInr)}
                    </dd>
                  </div>
                </dl>

                {remainingForFreeShipping > 0 ? (
                  <p className="mt-4 text-xs text-[#767676]">
                    Add {formatInr(remainingForFreeShipping)} more for free shipping.
                  </p>
                ) : (
                  <p className="mt-4 text-xs text-white">
                    Your order qualifies for free standard delivery.
                  </p>
                )}

                <div className="mt-6">
                  <ButtonLink
                    to={ROUTES.marketplaceCheckout}
                    variant="primary"
                    size="md"
                    className="w-full"
                  >
                    <span>Proceed to checkout</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#767676]">
                  Cart items are saved locally in your browser. Payment via Razorpay is pending integration.
                </p>
              </aside>
            </div>
          )}
        </Container>
      </section>
    </div>
    </AppShell>
  );
}
