import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell';
import { Container } from '../ui/Container';
import {
  buildMarketplaceCategoryPath,
  MARKETPLACE_ROUTES as ROUTES,
} from '../marketplaceRoutes';
import { MarketProductCard } from '../components/MarketProductCard';
import { MarketSubNav } from '../components/MarketSubNav';
import {
  isValidCategorySlug,
  MARKET_CATEGORIES,
  MARKET_PRODUCTS,
} from '../data/catalog';
import type { MarketCategorySlug, MarketSortOption } from '../types/marketplace.types';

export function MarketCategoriesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<MarketSortOption>('featured');

  const activeCategory: MarketCategorySlug | 'all' = isValidCategorySlug(slug)
    ? slug
    : 'all';

  const activeCategoryObj = useMemo(
    () => MARKET_CATEGORIES.find((cat) => cat.slug === activeCategory),
    [activeCategory],
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = MARKET_PRODUCTS.filter((product) => {
      if (activeCategory !== 'all' && product.categorySlug !== activeCategory) {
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
  }, [activeCategory, query, sort]);

  const handleCategoryChange = (next: MarketCategorySlug | 'all') => {
    navigate(
      next === 'all'
        ? ROUTES.marketplaceCategories
        : buildMarketplaceCategoryPath(next),
    );
  };

  const hasFilters = activeCategory !== 'all' || query.trim().length > 0 || sort !== 'featured';

  return (
    <AppShell>
      <div className="gv-enter">
      <section className="border-b border-white/12 py-10 sm:py-12">
        <Container>
          <p className="mb-2 text-xs font-medium tracking-[0.06em] text-white">
            Marketplace · Categories
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {activeCategoryObj ? activeCategoryObj.name : 'All product categories'}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#b8b8b8]">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Browse Gaming Accessories, Gaming Setup, Gaming Merchandise, and Gaming Gear with instant search and INR price sorting.'}
          </p>
        </Container>
      </section>

      <section className="py-10 sm:py-12">
        <Container className="space-y-8">
          <MarketSubNav />

          <div className="space-y-4 rounded-xl border border-white/12 bg-[#0a0a0a] p-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCategoryChange('all')}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 gv-transition cursor-pointer ${
                  activeCategory === 'all'
                    ? 'bg-white text-black'
                    : 'border border-white/12 bg-[#0a0a0a] text-[#b8b8b8] hover:border-white/30 hover:text-white'
                }`}
              >
                All Categories
              </button>
              {MARKET_CATEGORIES.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  onClick={() => handleCategoryChange(category.slug)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 gv-transition cursor-pointer ${
                    activeCategory === category.slug
                      ? 'bg-white text-black'
                      : 'border border-white/12 bg-[#0a0a0a] text-[#b8b8b8] hover:border-white/30 hover:text-white'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#767676]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search within category"
                  placeholder="Search by product name, SKU, or description…"
                  className="h-10 w-full rounded-lg border border-white/12 bg-black pr-4 pl-10 text-sm text-white placeholder-[#6E768E] focus:border-white/55 focus:outline-none"
                />
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as MarketSortOption)}
                aria-label="Sort category products"
                className="h-10 rounded-lg border border-white/12 bg-black px-3.5 text-sm text-white focus:border-white/55 focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Sort: Price Low to High</option>
                <option value="price_desc">Sort: Price High to Low</option>
                <option value="name_asc">Sort: Name A–Z</option>
              </select>

              {hasFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSort('featured');
                    handleCategoryChange('all');
                  }}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-[#0a0a0a] px-3.5 text-xs font-medium text-[#b8b8b8] whitespace-nowrap shrink-0 gv-transition hover:border-white/30 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              ) : null}
            </div>
          </div>

          <p className="text-xs text-[#767676] tabular-nums">
            Showing {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
          </p>

          {filteredProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/12 bg-[#0a0a0a]/60 px-6 py-16 text-center">
              <p className="font-display text-lg font-semibold text-white">
                No matching products found
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#9a9a9a]">
                Clear your search keyword or switch to another department.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <MarketProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </Container>
      </section>
    </div>
    </AppShell>
  );
}
