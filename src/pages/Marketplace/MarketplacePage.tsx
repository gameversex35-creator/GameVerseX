import React, { useState } from 'react';
import { ChevronDown, Star, X } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { GameArtwork } from '../../components/common/GameArtwork';
import { ProductCard } from '../../components/cards/ProductCard';
import {
  marketplaceCartPreview,
  marketplaceFilterCounts,
  marketplaceProducts,
  marketplaceTopSellingSidebar,
  marketplaceTopSellersGrid,
} from '../../data/marketplaceData';

const CATEGORY_TABS = [
  'All Items',
  'Weapons',
  'Cosmetics',
  'Currency',
  'Bundles',
] as const;

type CategoryTab = (typeof CATEGORY_TABS)[number];

export const MarketplacePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CategoryTab>('All Items');

  const visibleProducts =
    activeTab === 'All Items'
      ? marketplaceProducts
      : [...marketplaceProducts, ...marketplaceTopSellersGrid].filter(
          (p) => p.category === activeTab
        );

  const rightSidebar = (
    <>
      {/* Cart Panel */}
      <section aria-labelledby="mp-cart-heading">
        <div className="flex items-center justify-between">
          <h2
            id="mp-cart-heading"
            className="text-[13px] font-semibold text-white"
          >
            Cart
          </h2>
          <button
            type="button"
            className="text-[11px] font-semibold text-[#18a0fb] hover:text-[#35b2ff]"
          >
            Manage
          </button>
        </div>

        <div className="mt-3 flex flex-col gap-2">
          {marketplaceCartPreview.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#191d24] p-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <GameArtwork
                  variant={item.art}
                  alt={item.title}
                  className="h-9 w-9 shrink-0 rounded-lg border border-white/10"
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white">
                    {item.title}
                  </div>
                  <div className="truncate text-[10px] text-gray-400">
                    {item.subtitle}
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label={`Remove ${item.title}`}
                className="rounded p-1 text-gray-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="mt-3 w-full rounded-lg bg-[#18a0fb] py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff]"
        >
          Proceed to Checkout
        </button>
      </section>

      {/* Top Selling */}
      <section aria-labelledby="mp-top-selling">
        <h2
          id="mp-top-selling"
          className="text-[13px] font-semibold text-white"
        >
          Top Selling
        </h2>
        <div className="mt-3 flex flex-col gap-2.5">
          {marketplaceTopSellingSidebar.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-2"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <GameArtwork
                  variant={row.art}
                  alt={row.title}
                  className="h-9 w-9 shrink-0 rounded-lg border border-white/10"
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-gray-100">
                    {row.title}
                  </div>
                  <div className="truncate text-[10px] text-gray-400">
                    {row.subtitle}
                  </div>
                </div>
              </div>
              <span className="shrink-0 text-xs font-semibold text-white">
                {row.price}
              </span>
            </div>
          ))}
        </div>
      </section>
    </>
  );

  return (
    <AppShell searchPlaceholder="Search items" rightSidebar={rightSidebar}>
      <div className="flex flex-col gap-5">
        {/* Header & Category Tabs */}
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-white">
            Marketplace
          </h1>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#18a0fb] text-white'
                        : 'border border-white/10 bg-[#171a20] text-gray-300 hover:bg-white/8'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#171a20] px-2.5 py-1 text-xs text-gray-300 hover:border-white/25"
              >
                <span>All Themes</span>
                <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#171a20] px-2.5 py-1 text-xs text-gray-300 hover:border-white/25"
              >
                <span>Filter</span>
                <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
              </button>
            </div>
          </div>
        </div>

        {/* 5-Column Product Grid */}
        <section aria-label="Marketplace Catalog">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Featured Items Banner */}
        <section aria-labelledby="mp-featured-heading">
          <div className="mb-1.5 text-[11px] font-medium text-gray-400">
            Featured Items
          </div>
          <div className="relative flex min-h-[104px] items-center overflow-hidden rounded-xl border border-white/10 bg-[#151726]">
            <GameArtwork
              variant="scifi-vehicle"
              alt="Featured sci-fi pack"
              className="absolute inset-0 h-full w-full"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#121420]/95 via-[#181a30]/78 to-transparent"
              aria-hidden="true"
            />
            <div className="relative z-10 p-4 sm:p-5">
              <h2
                id="mp-featured-heading"
                className="text-base sm:text-lg font-bold text-white"
              >
                Featured Items
              </h2>
              <div className="mt-1 flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Split: Filters Sidebar + Top Sellers */}
        <section
          aria-label="Filters and Top Sellers"
          className="flex flex-col gap-5 md:flex-row"
        >
          {/* Left Filter Column */}
          <div className="w-full shrink-0 md:w-44">
            <h2 className="mb-2.5 text-sm font-bold text-white">Filters</h2>
            <ul className="flex flex-col gap-2 text-xs">
              {marketplaceFilterCounts.map((item) => {
                const selected = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className="flex w-full items-center justify-between rounded-md px-1.5 py-1 text-left transition hover:bg-white/5"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`h-3.5 w-3.5 rounded-full border ${
                            selected
                              ? 'border-[#18a0fb] bg-[#18a0fb]/25 ring-2 ring-[#18a0fb]/40'
                              : 'border-white/25'
                          }`}
                        />
                        <span
                          className={
                            selected
                              ? 'font-semibold text-white'
                              : 'text-gray-300'
                          }
                        >
                          {item.label}
                        </span>
                      </span>
                      <span className="text-[11px] text-gray-500">
                        {item.count}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 border-t border-white/8 pt-3 text-xs font-semibold text-gray-400">
              Cart
            </div>
          </div>

          {/* Top Sellers 4-Column Grid */}
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm sm:text-base font-bold text-white">
                Top Sellers
              </h2>
              <button
                type="button"
                className="text-xs font-semibold text-[#18a0fb] hover:text-[#35b2ff]"
              >
                See all
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {marketplaceTopSellersGrid.map((product) => (
                <ProductCard key={product.id} product={product} compact />
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
};
