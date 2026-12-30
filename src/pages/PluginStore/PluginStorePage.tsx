import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpDown,
  Clock,
  Flame,
  FolderOpen,
  Plus,
  Puzzle,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { PluginCard } from '../../components/cards/PluginCard';
import { useAuth } from '../../context/AuthContext';
import { resolveMediaUrl } from '../../config/api';
import {
  fetchDiscoverPlugins,
  fetchPluginCategories,
  fetchPlugins,
} from '../../services/pluginsApi';
import type {
  PluginCategoryRecord,
  PluginDiscoverData,
  PluginPaginationMeta,
  PluginRecord,
  PluginSortOption,
} from '../../types/plugins';

const SORT_OPTIONS: Array<{ value: PluginSortOption; label: string }> = [
  { value: 'newest', label: 'Newest First' },
  { value: 'highest_rated', label: 'Highest Rated' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'name', label: 'Name (A–Z)' },
];

interface DiscoverySectionProps {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  plugins: PluginRecord[];
  emptyMessage: string;
  loading: boolean;
}

const DiscoverySection: React.FC<DiscoverySectionProps> = ({
  id,
  title,
  subtitle,
  icon,
  plugins,
  emptyMessage,
  loading,
}) => {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#18a0fb]/12 text-[#38bdf8]">
            {icon}
          </span>
          <div>
            <h2 id={id} className="text-sm sm:text-base font-bold text-white">
              {title}
            </h2>
            <p className="text-[11px] text-gray-400">{subtitle}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-xl border border-white/8 bg-[#171a20] p-4"
            />
          ))}
        </div>
      ) : plugins.length === 0 ? (
        <div className="rounded-xl border border-white/8 bg-[#171a20]/80 px-4 py-5 text-xs text-gray-400">
          {emptyMessage}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {plugins.map((plugin) => (
            <PluginCard key={plugin._id} plugin={plugin} />
          ))}
        </div>
      )}
    </section>
  );
};

export const PluginStorePage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const [categories, setCategories] = useState<PluginCategoryRecord[]>([]);
  const [discover, setDiscover] = useState<PluginDiscoverData | null>(null);
  const [discoverLoading, setDiscoverLoading] = useState(true);
  const [discoverError, setDiscoverError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sortBy, setSortBy] = useState<PluginSortOption>('newest');
  const [page, setPage] = useState(1);

  const [catalogPlugins, setCatalogPlugins] = useState<PluginRecord[]>([]);
  const [pagination, setPagination] = useState<PluginPaginationMeta | null>(
    null
  );
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadCategoriesAndDiscover = useCallback(async () => {
    setDiscoverLoading(true);
    setDiscoverError(null);
    try {
      const [catRes, discRes] = await Promise.all([
        fetchPluginCategories(),
        fetchDiscoverPlugins(),
      ]);
      setCategories(catRes.data ?? []);
      setDiscover(discRes.data ?? null);
    } catch (err) {
      setDiscoverError(
        err instanceof Error
          ? err.message
          : 'Failed to load Plugin Store discovery data.'
      );
    } finally {
      setDiscoverLoading(false);
    }
  }, []);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const res = await fetchPlugins({
        q: debouncedQuery,
        category: selectedCategory,
        sort: sortBy,
        page,
        limit: 12,
      });
      setCatalogPlugins(res.data ?? []);
      setPagination(res.pagination ?? null);
    } catch (err) {
      setCatalogError(
        err instanceof Error
          ? err.message
          : 'Failed to load published plugins.'
      );
    } finally {
      setCatalogLoading(false);
    }
  }, [debouncedQuery, selectedCategory, sortBy, page]);

  useEffect(() => {
    void loadCategoriesAndDiscover();
  }, [loadCategoriesAndDiscover]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const isFiltered =
    selectedCategory !== 'all' ||
    debouncedQuery.trim().length > 0 ||
    sortBy !== 'newest';

  const clearFilters = () => {
    setSelectedCategory('all');
    setSearchInput('');
    setDebouncedQuery('');
    setSortBy('newest');
    setPage(1);
  };

  const popularSidebar = discover?.popular ?? [];
  const topRatedSidebar = discover?.highestRated ?? [];

  const rightSidebar = (
    <>
      {/* Store Overview (real MongoDB counts only) */}
      <section aria-labelledby="plg-overview-heading">
        <h2
          id="plg-overview-heading"
          className="text-[13px] font-semibold text-white"
        >
          Store Overview
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-white/8 bg-[#181c23] p-2.5">
            <div className="text-base font-bold text-white">
              {discoverLoading ? '—' : (discover?.totals.publishedCount ?? 0)}
            </div>
            <div className="text-[10px] text-gray-400">Published Plugins</div>
          </div>
          <div className="rounded-lg border border-white/8 bg-[#181c23] p-2.5">
            <div className="text-base font-bold text-white">
              {discoverLoading
                ? '—'
                : (discover?.totals.categoriesCount ?? categories.length)}
            </div>
            <div className="text-[10px] text-gray-400">Categories</div>
          </div>
          <div className="rounded-lg border border-white/8 bg-[#181c23] p-2.5">
            <div className="text-base font-bold text-[#38bdf8]">
              {discoverLoading ? '—' : (discover?.totals.totalDownloads ?? 0)}
            </div>
            <div className="text-[10px] text-gray-400">Downloads</div>
          </div>
          <div className="rounded-lg border border-white/8 bg-[#181c23] p-2.5">
            <div className="text-base font-bold text-amber-300">
              {discoverLoading ? '—' : (discover?.totals.totalReviews ?? 0)}
            </div>
            <div className="text-[10px] text-gray-400">Reviews</div>
          </div>
        </div>
      </section>

      {/* Most Popular Sidebar */}
      <section aria-labelledby="plg-most-popular">
        <h2
          id="plg-most-popular"
          className="text-[13px] font-semibold text-white"
        >
          Most Popular Plugins
        </h2>
        <div className="mt-3 flex flex-col gap-2.5">
          {discoverLoading ? (
            <div className="h-14 animate-pulse rounded-lg bg-[#181c23]" />
          ) : popularSidebar.length === 0 ? (
            <p className="rounded-lg border border-white/8 bg-[#181c23] p-3 text-[11px] text-gray-400">
              No download activity recorded yet.
            </p>
          ) : (
            popularSidebar.slice(0, 5).map((plugin) => (
              <Link
                key={plugin._id}
                to={`/plugins/${encodeURIComponent(plugin.slug)}`}
                className="flex items-center gap-2.5 rounded-lg border border-transparent p-1.5 transition hover:border-white/10 hover:bg-[#181c23]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#111318]">
                  {plugin.icon ? (
                    <img
                      src={resolveMediaUrl(plugin.icon)}
                      alt={plugin.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Puzzle className="h-4 w-4 text-[#38bdf8]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-gray-100">
                    {plugin.name}
                  </div>
                  <div className="truncate text-[11px] text-gray-400">
                    {plugin.downloadsCount}{' '}
                    {plugin.downloadsCount === 1 ? 'download' : 'downloads'}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* Highest Rated Sidebar */}
      <section aria-labelledby="plg-top-rated">
        <h2
          id="plg-top-rated"
          className="text-[13px] font-semibold text-white"
        >
          Highest Rated
        </h2>
        <div className="mt-3 flex flex-col gap-2.5">
          {discoverLoading ? (
            <div className="h-14 animate-pulse rounded-lg bg-[#181c23]" />
          ) : topRatedSidebar.length === 0 ? (
            <p className="rounded-lg border border-white/8 bg-[#181c23] p-3 text-[11px] text-gray-400">
              No user ratings submitted yet.
            </p>
          ) : (
            topRatedSidebar.slice(0, 5).map((plugin) => (
              <Link
                key={plugin._id}
                to={`/plugins/${encodeURIComponent(plugin.slug)}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-transparent p-1.5 transition hover:border-white/10 hover:bg-[#181c23]"
              >
                <span className="truncate text-xs font-semibold text-gray-100">
                  {plugin.name}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-amber-300">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {plugin.averageRating.toFixed(1)}
                </span>
              </Link>
            ))
          )}
        </div>
      </section>
    </>
  );

  return (
    <AppShell searchPlaceholder="Search plugins" rightSidebar={rightSidebar}>
      <div className="flex flex-col gap-6">
        {/* Header & Developer Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white">
              Plugin Store
            </h1>
            <p className="mt-0.5 text-xs text-gray-400">
              Discover community-built performance tools, overlays, audio
              utilities, and customization plugins.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAuthenticated && (
              <Link
                to="/plugins/my-submissions"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#171a20] px-3 py-2 text-xs font-semibold text-gray-200 transition hover:border-white/25 hover:text-white"
              >
                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>My Submissions</span>
              </Link>
            )}
            <Link
              to="/plugins/submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#35b2ff]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Submit Plugin</span>
            </Link>
          </div>
        </div>

        {/* Search, Categories & Sort Controls */}
        <section className="space-y-3 rounded-2xl border border-white/8 bg-[#161920] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search plugins by name or description..."
                aria-label="Search plugins"
                className="w-full rounded-lg border border-white/10 bg-[#101216] py-2 pl-9 pr-4 text-xs sm:text-[13px] text-gray-100 placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown
                className="h-3.5 w-3.5 shrink-0 text-gray-400"
                aria-hidden="true"
              />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as PluginSortOption);
                  setPage(1);
                }}
                aria-label="Sort plugins"
                className="rounded-lg border border-white/10 bg-[#101216] px-3 py-2 text-xs font-medium text-gray-200 focus:border-[#18a0fb] focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setPage(1);
              }}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedCategory === 'all'
                  ? 'bg-[#18a0fb] text-white'
                  : 'border border-white/10 bg-[#101216] text-gray-300 hover:border-white/25 hover:text-white'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.slug);
                    setPage(1);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#18a0fb] text-white'
                      : 'border border-white/10 bg-[#101216] text-gray-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span>{cat.name}</span>
                  {typeof cat.pluginCount === 'number' && (
                    <span
                      className={`ml-1.5 text-[10px] ${
                        active ? 'text-white/80' : 'text-gray-500'
                      }`}
                    >
                      {cat.pluginCount}
                    </span>
                  )}
                </button>
              );
            })}
            {isFiltered && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto text-[11px] font-semibold text-[#38bdf8] hover:underline"
              >
                Clear Filters
              </button>
            )}
          </div>
        </section>

        {/* Discover Error State */}
        {discoverError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs text-rose-200">
            <span className="inline-flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {discoverError}
            </span>
            <button
              type="button"
              onClick={() => {
                void loadCategoriesAndDiscover();
                void loadCatalog();
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-400/30 bg-rose-500/15 px-3 py-1 font-semibold text-white hover:bg-rose-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Default Curated Discovery Sections (hidden while actively filtering/searching) */}
        {!isFiltered && (
          <div className="flex flex-col gap-6">
            <DiscoverySection
              id="plg-featured-heading"
              title="Featured Plugins"
              subtitle="Highlighted plugins curated from published community releases."
              icon={<Sparkles className="h-4 w-4" />}
              plugins={discover?.featured ?? []}
              loading={discoverLoading}
              emptyMessage="No plugins are featured yet. Published plugins flagged as featured will appear here."
            />

            <DiscoverySection
              id="plg-trending-heading"
              title="Trending Plugins"
              subtitle="Plugins gaining real downloads and review activity."
              icon={<TrendingUp className="h-4 w-4" />}
              plugins={discover?.trending ?? []}
              loading={discoverLoading}
              emptyMessage="Not enough download or review activity yet to determine trending plugins."
            />

            <DiscoverySection
              id="plg-popular-heading"
              title="Most Popular Plugins"
              subtitle="Ranked by verified download requests."
              icon={<Flame className="h-4 w-4" />}
              plugins={discover?.popular ?? []}
              loading={discoverLoading}
              emptyMessage="No download counts recorded yet. Once users download published plugins, the most popular ones will appear here."
            />

            <DiscoverySection
              id="plg-rated-heading"
              title="Highest Rated Plugins"
              subtitle="Top-scoring plugins based on authentic community reviews."
              icon={<Star className="h-4 w-4" />}
              plugins={discover?.highestRated ?? []}
              loading={discoverLoading}
              emptyMessage="No rated plugins yet. Ratings appear here after users submit reviews."
            />

            <DiscoverySection
              id="plg-recent-heading"
              title="Recently Added Plugins"
              subtitle="Latest published plugins in the GameVerseX Website Store."
              icon={<Clock className="h-4 w-4" />}
              plugins={discover?.recent ?? []}
              loading={discoverLoading}
              emptyMessage="No published plugins yet. Developers can submit a plugin for review using the Submit Plugin button above."
            />
          </div>
        )}

        {/* Discover All / Filtered Search Results Grid */}
        <section aria-labelledby="plg-discover-all" className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="plg-discover-all"
                className="text-sm sm:text-base font-bold text-white"
              >
                {isFiltered ? 'Filtered Results' : 'Discover Plugins'}
              </h2>
              <p className="text-[11px] text-gray-400">
                {pagination
                  ? `${pagination.total} published ${
                      pagination.total === 1 ? 'plugin' : 'plugins'
                    } found`
                  : 'Browse all published plugins'}
              </p>
            </div>
          </div>

          {catalogLoading && (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-36 animate-pulse rounded-xl border border-white/8 bg-[#171a20] p-4"
                />
              ))}
            </div>
          )}

          {!catalogLoading && catalogError && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/25 bg-[#171a20] p-8 text-center">
              <AlertTriangle className="h-7 w-7 text-rose-400" />
              <p className="mt-2 text-xs text-gray-300">{catalogError}</p>
              <button
                type="button"
                onClick={() => void loadCatalog()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#20242c] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2a2f3a]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          {!catalogLoading && !catalogError && catalogPlugins.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/8 bg-[#171a20] p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#18a0fb]/15 text-[#38bdf8]">
                <Puzzle className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-white">
                {isFiltered
                  ? 'No plugins match your filters'
                  : 'No published plugins available yet'}
              </h3>
              <p className="mt-1 max-w-md text-xs text-gray-400">
                {isFiltered
                  ? 'Try adjusting your search keywords, selecting another category, or clearing filters.'
                  : 'Submit the first plugin to the GameVerseX Website Store. Newly submitted plugins are reviewed before becoming publicly visible.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {isFiltered && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-lg border border-white/15 bg-[#20242c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2a2f3a]"
                  >
                    Clear Filters
                  </button>
                )}
                <Link
                  to="/plugins/submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35b2ff]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Submit Plugin
                </Link>
              </div>
            </div>
          )}

          {!catalogLoading && !catalogError && catalogPlugins.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {catalogPlugins.map((plugin) => (
                  <PluginCard key={plugin._id} plugin={plugin} />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-md border border-white/12 bg-[#171a20] px-3 py-1.5 text-xs text-gray-200 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-gray-400">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-md border border-white/12 bg-[#171a20] px-3 py-1.5 text-xs text-gray-200 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </AppShell>
  );
};
