import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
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
import { MARKET_CATEGORIES, MARKET_IMAGES, MARKET_PRODUCTS } from '../data/catalog';
import type { MarketCategorySlug, MarketSortOption } from '../types/marketplace.types';

export function MarketHomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const [categoryFilter, setCategoryFilter] = useState<MarketCategorySlug | 'all'>('all');
  const [sort, setSort] = useState<MarketSortOption>('featured');

  const updateQuery = (nextValue: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextValue.length > 0) {
          next.set('q', nextValue);
        } else {
          next.delete('q');
        }
        return next;
      },
      { replace: true },
    );
  };

  const featuredProducts = useMemo(
    () => MARKET_PRODUCTS.filter((product) => product.isFeatured).slice(0, 3),
    [],
  );
  const trendingProducts = useMemo(
    () => MARKET_PRODUCTS.filter((product) => product.isTrending).slice(0, 3),
    [],
  );
  const newArrivals = useMemo(
    () =>
      MARKET_PRODUCTS.filter((product) => product.isNewArrival)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, 3),
    [],
  );

  const allFilteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = MARKET_PRODUCTS.filter((product) => {
      if (categoryFilter !== 'all' && product.categorySlug !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.subcategory.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    switch (sort) {
      case 'price_asc':
        sorted.sort((a, b) => a.priceInr - b.priceInr);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.priceInr - a.priceInr);
        break;
      case 'newest':
        sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        break;
      case 'name_asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
      default:
        sorted.sort(
          (a, b) =>
            (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) ||
            Date.parse(b.createdAt) - Date.parse(a.createdAt),
        );
        break;
    }
    return sorted;
  }, [query, categoryFilter, sort]);

  return (
    <AppShell>
      <div className="gv-enter">
      {/* Hero Banner */}
      <section className="border-b border-white/12 py-12 sm:py-16">
        <Container>
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="mb-3 text-xs font-medium tracking-[0.06em] text-white">
                GameVerse X Marketplace
              </p>
              <h1 className="font-display text-[clamp(2.1rem,3.6vw,3.1rem)] leading-[1.08] font-semibold tracking-tight text-white">
                Precision gaming hardware and desk gear
              </h1>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#b8b8b8] sm:text-base">
                Shop curated mechanical keyboards, OLED displays, audio gear, minimalist apparel, and desk essentials priced transparently in INR.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <ButtonLink to={ROUTES.marketplaceCategories} variant="primary" size="md">
                  <span>Shop categories</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink to={ROUTES.marketplaceCart} variant="secondary" size="md">
                  <span>View cart</span>
                </ButtonLink>
              </div>

              <p className="mt-5 text-xs text-[#767676]">
                Free delivery over ₹4,999 · Prices in INR (₹) · Razorpay integration pending
              </p>
            </div>

            <div className="lg:col-span-7">
              <MediaFrame
                src={MARKET_IMAGES.keyboardMouse}
                alt="Anodized black mechanical gaming keyboard and ultralight wireless mouse on dark honed basalt"
                aspectClassName="aspect-[16/9] lg:h-full"
                className="rounded-xl border border-white/12"
                overlayClassName="bg-gradient-to-tr from-[#090A0F]/45 via-transparent to-transparent"
                priority
              />
            </div>
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container className="space-y-16">
          <MarketSubNav />

          {/* Product Categories */}
          <section aria-label="Product categories">
            <SectionHeading
              kicker="Departments"
              title="Product categories"
              description="Four curated departments covering peripherals, workstation setups, apparel, and desk accessories."
              action={
                <Link
                  to={ROUTES.marketplaceCategories}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-white whitespace-nowrap shrink-0 gv-transition hover:text-white"
                >
                  <span>Explore all</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {MARKET_CATEGORIES.map((category) => (
                <Link
                  key={category._id}
                  to={buildMarketplaceCategoryPath(category.slug)}
                  className="gv-lift group flex flex-col overflow-hidden rounded-xl border border-white/12 bg-[#0a0a0a] hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
                >
                  <MediaFrame
                    src={category.imageUrl}
                    alt={category.imageAlt}
                    aspectClassName="aspect-[4/3]"
                    className="border-b border-white/12"
                    imgClassName="gv-transition group-hover:scale-[1.03]"
                  />
                  <div className="p-5">
                    <h3 className="font-display text-base font-semibold text-white gv-transition group-hover:text-white">
                      {category.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#767676]">
                      {category.subcategories.length} product types
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Featured Products */}
          <section aria-label="Featured products">
            <SectionHeading
              kicker="Spotlight"
              title="Featured products"
              description="Flagship peripherals and displays selected for dark minimalist gaming desks."
            />
            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {featuredProducts.map((product) => (
                <MarketProductCard key={product._id} product={product} />
              ))}
            </div>
          </section>

          {/* Trending Products */}
          <section aria-label="Trending products">
            <SectionHeading
              kicker="Popular"
              title="Trending products"
              description="Top-requested gear across keyboards, headsets, monitors, and heavyweight apparel."
            />
            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {trendingProducts.map((product) => (
                <MarketProductCard key={product._id} product={product} />
              ))}
            </div>
          </section>

          {/* New Arrivals */}
          <section aria-label="New arrivals">
            <SectionHeading
              kicker="Latest"
              title="New arrivals"
              description="Recently added hardware, lighting, streaming cameras, and desk mats."
            />
            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {newArrivals.map((product) => (
                <MarketProductCard key={product._id} product={product} />
              ))}
            </div>
          </section>

          {/* All Products with working search, category filter, and sorting */}
          <section aria-label="All products" className="border-t border-white/12 pt-14">
            <SectionHeading
              kicker="Full Catalog"
              title="All products"
              description="Search, filter by department, and sort all 20 items in the GameVerse X Marketplace."
            />

            <div className="mt-6 flex flex-col gap-3 rounded-xl border border-white/12 bg-[#0a0a0a] p-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#767676]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => updateQuery(e.target.value)}
                  aria-label="Search marketplace products"
                  placeholder="Search keyboards, monitors, headsets, hoodies…"
                  className="h-10 w-full rounded-lg border border-white/12 bg-black pr-4 pl-10 text-sm text-white placeholder-[#6E768E] focus:border-white/55 focus:outline-none"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as MarketCategorySlug | 'all')
                }
                aria-label="Filter by category"
                className="h-10 rounded-lg border border-white/12 bg-black px-3.5 text-sm text-white focus:border-white/55 focus:outline-none cursor-pointer"
              >
                <option value="all">All categories</option>
                {MARKET_CATEGORIES.map((category) => (
                  <option key={category._id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as MarketSortOption)}
                aria-label="Sort products"
                className="h-10 rounded-lg border border-white/12 bg-black px-3.5 text-sm text-white focus:border-white/55 focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Sort: Price Low to High</option>
                <option value="price_desc">Sort: Price High to Low</option>
                <option value="name_asc">Sort: Name A–Z</option>
              </select>
            </div>

            <p className="mt-4 text-xs text-[#767676] tabular-nums">
              Showing {allFilteredProducts.length} of {MARKET_PRODUCTS.length} products
            </p>

            {allFilteredProducts.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-white/12 bg-[#0a0a0a]/60 px-6 py-14 text-center">
                <p className="font-display text-lg font-semibold text-white">
                  No products match your search
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#9a9a9a]">
                  Try another keyword or reset your category filter to browse the complete lineup.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    updateQuery('');
                    setCategoryFilter('all');
                    setSort('featured');
                  }}
                  className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-white/12 bg-[#0a0a0a] px-4 text-sm font-medium text-white gv-transition hover:border-white/30 cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {allFilteredProducts.map((product) => (
                  <MarketProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </section>
        </Container>
      </section>
    </div>
    </AppShell>
  );
}
