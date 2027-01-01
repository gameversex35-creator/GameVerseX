import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Newspaper, RefreshCw, Search } from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell';
import { Button } from '../../discovery/ui/Button';
import type { GameSummary } from '../../discovery/types/discovery.types';
import {
  FeaturedNewsCard,
  NewsArticleCard,
  NewsArticleCardSkeleton,
} from '../components/NewsArticleCard';
import { NewsHubTabs } from '../components/NewsHubTabs';
import {
  SteamUpdateCard,
  SteamUpdateCardSkeleton,
} from '../components/SteamUpdateCard';
import {
  UpcomingGameCard,
  UpcomingGameCardSkeleton,
} from '../components/UpcomingGameCard';
import {
  fetchNewsArticles,
  fetchNewsHubSources,
  fetchSteamUpdates,
  fetchUpcomingGames,
} from '../services/newsHubApi';
import type {
  NewsArticle,
  NewsHubReleaseWindow,
  NewsHubSourcesResponse,
  NewsHubTabId,
  SourceFetchStatus,
  SteamGameUpdate,
} from '../types/newsHub.types';

const VALID_TABS = new Set<NewsHubTabId>([
  'gaming-news',
  'game-updates',
  'upcoming-games',
]);

function resolveTab(raw: string | null): NewsHubTabId {
  if (raw && VALID_TABS.has(raw as NewsHubTabId)) {
    return raw as NewsHubTabId;
  }
  return 'gaming-news';
}

const UPCOMING_GENRE_OPTIONS = [
  { value: 'all', label: 'All Genres' },
  { value: 'action', label: 'Action' },
  { value: 'rpg', label: 'RPG' },
  { value: 'strategy', label: 'Strategy' },
  { value: 'simulation', label: 'Simulation' },
  { value: 'indie', label: 'Indie' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'shooter', label: 'Shooter' },
] as const;

const RELEASE_WINDOW_OPTIONS: readonly {
  value: NewsHubReleaseWindow;
  label: string;
}[] = [
  { value: 'upcoming', label: 'Upcoming Releases' },
  { value: 'this-year', label: 'Released This Year' },
  { value: 'past-12-months', label: 'Past 12 Months' },
] as const;

const FALLBACK_STEAM_APPS = [
  { appId: 730, name: 'Counter-Strike 2', slug: 'counter-strike-2', imageUrl: '' },
  { appId: 570, name: 'Dota 2', slug: 'dota-2', imageUrl: '' },
  { appId: 1091500, name: 'Cyberpunk 2077', slug: 'cyberpunk-2077', imageUrl: '' },
  { appId: 1245620, name: 'Elden Ring', slug: 'elden-ring', imageUrl: '' },
  { appId: 1086940, name: "Baldur's Gate 3", slug: 'baldurs-gate-3', imageUrl: '' },
  { appId: 553850, name: 'Helldivers 2', slug: 'helldivers-2', imageUrl: '' },
  { appId: 1172470, name: 'Apex Legends', slug: 'apex-legends', imageUrl: '' },
  { appId: 252490, name: 'Rust', slug: 'rust', imageUrl: '' },
  { appId: 2357570, name: 'Overwatch 2', slug: 'overwatch-2', imageUrl: '' },
  { appId: 271590, name: 'Grand Theft Auto V', slug: 'grand-theft-auto-v', imageUrl: '' },
] as const;

const DEFAULT_PAGE_SIZE = 12;

function formatCount(count: number, singular: string, plural: string): string {
  return `${count.toLocaleString('en-US')} ${count === 1 ? singular : plural}`;
}

export function NewsHubPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = resolveTab(searchParams.get('tab'));

  const [sourcesMeta, setSourcesMeta] = useState<NewsHubSourcesResponse | null>(null);

  // ---- Gaming News state ----
  const [newsQueryInput, setNewsQueryInput] = useState('');
  const [newsQuery, setNewsQuery] = useState('');
  const [newsSource, setNewsSource] = useState('all');
  const [newsCategory, setNewsCategory] = useState('all');
  const [newsPage, setNewsPage] = useState(1);
  const [newsItems, setNewsItems] = useState<NewsArticle[]>([]);
  const [newsCategories, setNewsCategories] = useState<string[]>([]);
  const [newsSourcesStatus, setNewsSourcesStatus] = useState<SourceFetchStatus[]>([]);
  const [newsHasNext, setNewsHasNext] = useState(false);
  const [newsTotal, setNewsTotal] = useState(0);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsLoadingMore, setNewsLoadingMore] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [newsLoadMoreError, setNewsLoadMoreError] = useState<string | null>(null);
  const [newsRetryTick, setNewsRetryTick] = useState(0);
  const newsFetchedKeyRef = useRef<string | null>(null);

  // ---- Game Updates state ----
  const [updatesQueryInput, setUpdatesQueryInput] = useState('');
  const [updatesQuery, setUpdatesQuery] = useState('');
  const [updatesAppId, setUpdatesAppId] = useState('all');
  const [updatesType, setUpdatesType] = useState('all');
  const [updatesPage, setUpdatesPage] = useState(1);
  const [updatesItems, setUpdatesItems] = useState<SteamGameUpdate[]>([]);
  const [updatesSourcesStatus, setUpdatesSourcesStatus] = useState<SourceFetchStatus[]>([]);
  const [updatesHasNext, setUpdatesHasNext] = useState(false);
  const [updatesTotal, setUpdatesTotal] = useState(0);
  const [updatesLoading, setUpdatesLoading] = useState(false);
  const [updatesLoadingMore, setUpdatesLoadingMore] = useState(false);
  const [updatesError, setUpdatesError] = useState<string | null>(null);
  const [updatesLoadMoreError, setUpdatesLoadMoreError] = useState<string | null>(null);
  const [updatesRetryTick, setUpdatesRetryTick] = useState(0);
  const updatesFetchedKeyRef = useRef<string | null>(null);

  // ---- Upcoming Games state (reuses Game Discovery RAWG proxy) ----
  const [upcomingQueryInput, setUpcomingQueryInput] = useState('');
  const [upcomingQuery, setUpcomingQuery] = useState('');
  const [upcomingWindow, setUpcomingWindow] =
    useState<NewsHubReleaseWindow>('upcoming');
  const [upcomingGenre, setUpcomingGenre] = useState('all');
  const [upcomingPage, setUpcomingPage] = useState(1);
  const [upcomingItems, setUpcomingItems] = useState<GameSummary[]>([]);
  const [upcomingHasNext, setUpcomingHasNext] = useState(false);
  const [upcomingTotal, setUpcomingTotal] = useState(0);
  const [upcomingLoading, setUpcomingLoading] = useState(false);
  const [upcomingLoadingMore, setUpcomingLoadingMore] = useState(false);
  const [upcomingError, setUpcomingError] = useState<string | null>(null);
  const [upcomingLoadMoreError, setUpcomingLoadMoreError] = useState<string | null>(null);
  const [upcomingRetryTick, setUpcomingRetryTick] = useState(0);
  const upcomingFetchedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'News Hub — GameVerseX';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchNewsHubSources(controller.signal)
      .then((meta) => setSourcesMeta(meta))
      .catch(() => {
        // Non-blocking: tabs fall back gracefully if sources metadata fails
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const trimmed = newsQueryInput.trim();
    if (trimmed === newsQuery) return;
    const id = window.setTimeout(() => {
      setNewsQuery(trimmed);
      setNewsPage(1);
    }, 300);
    return () => window.clearTimeout(id);
  }, [newsQueryInput, newsQuery]);

  useEffect(() => {
    const trimmed = updatesQueryInput.trim();
    if (trimmed === updatesQuery) return;
    const id = window.setTimeout(() => {
      setUpdatesQuery(trimmed);
      setUpdatesPage(1);
    }, 300);
    return () => window.clearTimeout(id);
  }, [updatesQueryInput, updatesQuery]);

  useEffect(() => {
    const trimmed = upcomingQueryInput.trim();
    if (trimmed === upcomingQuery) return;
    const id = window.setTimeout(() => {
      setUpcomingQuery(trimmed);
      setUpcomingPage(1);
    }, 300);
    return () => window.clearTimeout(id);
  }, [upcomingQueryInput, upcomingQuery]);

  const handleTabChange = useCallback(
    (tab: NewsHubTabId) => {
      const next = new URLSearchParams(searchParams);
      if (tab === 'gaming-news') {
        next.delete('tab');
      } else {
        next.set('tab', tab);
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  // Fetch Gaming News (RSS)
  useEffect(() => {
    if (activeTab !== 'gaming-news') return;
    const requestKey = `${newsSource}|${newsCategory}|${newsQuery}|${newsPage}|${newsRetryTick}`;
    if (newsFetchedKeyRef.current === requestKey) return;

    const controller = new AbortController();
    const isLoadMore = newsPage > 1;
    if (isLoadMore) {
      setNewsLoadingMore(true);
      setNewsLoadMoreError(null);
    } else {
      setNewsLoading(true);
      setNewsError(null);
      setNewsLoadMoreError(null);
    }

    void fetchNewsArticles(
      {
        source: newsSource,
        category: newsCategory,
        query: newsQuery,
        page: newsPage,
        pageSize: DEFAULT_PAGE_SIZE,
      },
      controller.signal,
    )
      .then((res) => {
        newsFetchedKeyRef.current = requestKey;
        setNewsItems((prev) =>
          isLoadMore
            ? [...prev, ...res.items.filter((n) => !prev.some((p) => p.id === n.id))]
            : res.items,
        );
        setNewsCategories(res.availableCategories);
        setNewsSourcesStatus(res.sourcesStatus);
        setNewsHasNext(res.hasNextPage);
        setNewsTotal(res.total);
        if (
          newsCategory !== 'all' &&
          res.availableCategories.length > 0 &&
          !res.availableCategories.some(
            (cat) => cat.toLowerCase() === newsCategory.toLowerCase(),
          )
        ) {
          setNewsCategory('all');
          setNewsPage(1);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to load gaming news right now. Please try again.';
        if (isLoadMore) {
          setNewsLoadMoreError(message);
        } else {
          setNewsError(message);
        }
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setNewsLoading(false);
        setNewsLoadingMore(false);
      });

    return () => controller.abort();
  }, [activeTab, newsSource, newsCategory, newsQuery, newsPage, newsRetryTick]);

  // Fetch Game Updates (Steam)
  useEffect(() => {
    if (activeTab !== 'game-updates') return;
    const requestKey = `${updatesAppId}|${updatesType}|${updatesQuery}|${updatesPage}|${updatesRetryTick}`;
    if (updatesFetchedKeyRef.current === requestKey) return;

    const controller = new AbortController();
    const isLoadMore = updatesPage > 1;
    if (isLoadMore) {
      setUpdatesLoadingMore(true);
      setUpdatesLoadMoreError(null);
    } else {
      setUpdatesLoading(true);
      setUpdatesError(null);
      setUpdatesLoadMoreError(null);
    }

    void fetchSteamUpdates(
      {
        appId: updatesAppId,
        type: updatesType,
        query: updatesQuery,
        page: updatesPage,
        pageSize: DEFAULT_PAGE_SIZE,
      },
      controller.signal,
    )
      .then((res) => {
        updatesFetchedKeyRef.current = requestKey;
        setUpdatesItems((prev) =>
          isLoadMore
            ? [...prev, ...res.items.filter((n) => !prev.some((p) => p.id === n.id))]
            : res.items,
        );
        setUpdatesSourcesStatus(res.sourcesStatus);
        setUpdatesHasNext(res.hasNextPage);
        setUpdatesTotal(res.total);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to load Steam game updates right now. Please try again.';
        if (isLoadMore) {
          setUpdatesLoadMoreError(message);
        } else {
          setUpdatesError(message);
        }
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setUpdatesLoading(false);
        setUpdatesLoadingMore(false);
      });

    return () => controller.abort();
  }, [
    activeTab,
    updatesAppId,
    updatesType,
    updatesQuery,
    updatesPage,
    updatesRetryTick,
  ]);

  // Fetch Upcoming Games (existing RAWG Discovery proxy)
  useEffect(() => {
    if (activeTab !== 'upcoming-games') return;
    const requestKey = `${upcomingWindow}|${upcomingGenre}|${upcomingQuery}|${upcomingPage}|${upcomingRetryTick}`;
    if (upcomingFetchedKeyRef.current === requestKey) return;

    const controller = new AbortController();
    const isLoadMore = upcomingPage > 1;
    if (isLoadMore) {
      setUpcomingLoadingMore(true);
      setUpcomingLoadMoreError(null);
    } else {
      setUpcomingLoading(true);
      setUpcomingError(null);
      setUpcomingLoadMoreError(null);
    }

    void fetchUpcomingGames(
      {
        releaseWindow: upcomingWindow,
        genre: upcomingGenre,
        query: upcomingQuery,
        page: upcomingPage,
        pageSize: DEFAULT_PAGE_SIZE,
      },
      controller.signal,
    )
      .then((res) => {
        upcomingFetchedKeyRef.current = requestKey;
        setUpcomingItems((prev) =>
          isLoadMore
            ? [...prev, ...res.items.filter((g) => !prev.some((p) => p.id === g.id))]
            : res.items,
        );
        setUpcomingHasNext(Boolean(res.hasNextPage));
        setUpcomingTotal(res.total);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to load upcoming games right now. Please try again.';
        if (isLoadMore) {
          setUpcomingLoadMoreError(message);
        } else {
          setUpcomingError(message);
        }
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setUpcomingLoading(false);
        setUpcomingLoadingMore(false);
      });

    return () => controller.abort();
  }, [
    activeTab,
    upcomingWindow,
    upcomingGenre,
    upcomingQuery,
    upcomingPage,
    upcomingRetryTick,
  ]);

  const unavailableNewsSources = useMemo(
    () => newsSourcesStatus.filter((s) => s.status !== 'ok'),
    [newsSourcesStatus],
  );
  const unavailableUpdateSources = useMemo(
    () => updatesSourcesStatus.filter((s) => s.status !== 'ok'),
    [updatesSourcesStatus],
  );

  const featuredArticle =
    newsItems.length > 0 &&
    !newsQuery &&
    newsSource === 'all' &&
    newsCategory === 'all'
      ? newsItems[0]
      : null;
  const rawGridArticles = featuredArticle ? newsItems.slice(1) : newsItems;
  const gridArticles =
    featuredArticle && newsHasNext && rawGridArticles.length >= 3
      ? rawGridArticles.slice(0, rawGridArticles.length - (rawGridArticles.length % 3))
      : rawGridArticles;
  const visibleNewsCount = (featuredArticle ? 1 : 0) + gridArticles.length;
  const steamAppsOptions =
    sourcesMeta?.steamApps && sourcesMeta.steamApps.length > 0
      ? sourcesMeta.steamApps
      : FALLBACK_STEAM_APPS;

  return (
    <AppShell>
      <div className="gv-enter space-y-8">
        {/* Page header matching GameVerseX monochrome obsidian-chrome system */}
        <section className="border-b border-white/12 pb-8 pt-2">
          <div className="gvx-badge mb-4">
            <svg
              className="gvx-badge-star"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 2.6C12.55 2.6 12.88 3.15 13.08 4.7c.62 4.7 1.52 5.6 6.22 6.22 1.55.2 2.1.53 2.1 1.08s-.55.88-2.1 1.08c-4.7.62-5.6 1.52-6.22 6.22-.2 1.55-.53 2.1-1.08 2.1s-.88-.55-1.08-2.1c-.62-4.7-1.52-5.6-6.22-6.22C3.15 12.88 2.6 12.55 2.6 12s.55-.88 2.1-1.08c4.7-.62 5.6-1.52 6.22-6.22C11.12 3.15 11.45 2.6 12 2.6Z" />
            </svg>
            <span>GameVerseX Live Feed</span>
          </div>
          <h1 className="font-display text-3xl font-medium tracking-[-0.04em] text-white sm:text-4xl lg:text-5xl">
            <em className="gvx-serif-em text-[1.08em]">News Hub</em>
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#9a9a9a] sm:text-base">
            Your destination for the latest gaming news, official game updates,
            and upcoming game releases.
          </p>
        </section>

        <div className="space-y-8">
          <NewsHubTabs activeTab={activeTab} onChange={handleTabChange} />

          {/* TAB 1: GAMING NEWS (RSS) */}
          {activeTab === 'gaming-news' ? (
            <div
              role="tabpanel"
              id="newshub-panel-gaming-news"
              aria-labelledby="newshub-tab-gaming-news"
              className="space-y-8"
            >
              <div className="grid gap-3 md:grid-cols-12">
                <div className="relative md:col-span-6">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#767676]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={newsQueryInput}
                    onChange={(e) => setNewsQueryInput(e.target.value)}
                    placeholder="Search gaming news titles or publishers..."
                    aria-label="Search gaming news"
                    className="h-11 w-full rounded-lg border border-white/14 bg-[#0a0a0a] pr-4 pl-10 text-sm text-white placeholder-[#767676] transition focus:border-white/45 focus:outline-none"
                  />
                </div>

                <select
                  value={newsSource}
                  onChange={(e) => {
                    setNewsSource(e.target.value);
                    setNewsCategory('all');
                    setNewsPage(1);
                  }}
                  aria-label="Filter by publisher"
                  className="h-11 rounded-lg border border-white/14 bg-[#0a0a0a] px-3.5 text-sm text-white transition focus:border-white/45 focus:outline-none md:col-span-3"
                >
                  <option value="all">All publishers</option>
                  {(sourcesMeta?.publishers ?? [
                    { slug: 'pc-gamer', name: 'PC Gamer', siteUrl: '' },
                    { slug: 'ign', name: 'IGN', siteUrl: '' },
                    { slug: 'eurogamer', name: 'Eurogamer', siteUrl: '' },
                    { slug: 'gamespot', name: 'GameSpot', siteUrl: '' },
                  ]).map((pub) => (
                    <option key={pub.slug} value={pub.slug}>
                      {pub.name}
                    </option>
                  ))}
                </select>

                <select
                  value={newsCategory}
                  onChange={(e) => {
                    setNewsCategory(e.target.value);
                    setNewsPage(1);
                  }}
                  aria-label="Filter by news category"
                  className="h-11 rounded-lg border border-white/14 bg-[#0a0a0a] px-3.5 text-sm text-white transition focus:border-white/45 focus:outline-none md:col-span-3"
                >
                  <option value="all">All categories</option>
                  {newsCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9a9a9a] tabular-nums">
                <p>
                  {newsLoading
                    ? 'Loading latest stories…'
                    : visibleNewsCount < newsItems.length
                      ? `Showing ${visibleNewsCount.toLocaleString('en-US')} of ${formatCount(newsTotal, 'story', 'stories')} · Newest first`
                      : `${formatCount(newsTotal, 'story', 'stories')} · Newest first`}
                </p>
                {unavailableNewsSources.length > 0 ? (
                  <p className="text-[#F59E0B]">
                    Partial feed notice:{' '}
                    {unavailableNewsSources
                      .map(
                        (s) =>
                          `${s.name} (${s.status === 'stale' ? 'cached' : 'unavailable'})`,
                      )
                      .join(', ')}
                  </p>
                ) : null}
              </div>

              {newsError ? (
                <div className="gvx-card px-6 py-12 text-center">
                  <AlertCircle
                    className="mx-auto h-7 w-7 text-[#F59E0B]"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 font-display text-lg font-medium text-white">
                    Unable to load gaming news
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#9a9a9a]">
                    {newsError}
                  </p>
                  <div className="mt-5">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setNewsRetryTick((t) => t + 1)}
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>Retry</span>
                    </Button>
                  </div>
                </div>
              ) : newsLoading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <NewsArticleCardSkeleton key={idx} />
                  ))}
                </div>
              ) : newsItems.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-white/20 bg-[#0a0a0a] px-6 py-16 text-center">
                  <Newspaper
                    className="mx-auto h-7 w-7 text-[#767676]"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 font-display text-lg font-medium text-white">
                    No matching news stories
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#9a9a9a]">
                    Try adjusting your search query, publisher filter, or
                    category selection.
                  </p>
                  <div className="mt-5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setNewsQueryInput('');
                        setNewsQuery('');
                        setNewsSource('all');
                        setNewsCategory('all');
                        setNewsPage(1);
                      }}
                    >
                      Clear filters
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  {featuredArticle ? (
                    <FeaturedNewsCard article={featuredArticle} />
                  ) : null}

                  {gridArticles.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {gridArticles.map((article) => (
                        <NewsArticleCard key={article.id} article={article} />
                      ))}
                    </div>
                  ) : null}

                  {newsLoadMoreError ? (
                    <div className="flex flex-col items-center justify-between gap-3 rounded-lg border border-white/16 bg-[#0a0a0a] px-4 py-3 text-sm sm:flex-row">
                      <p className="flex items-center gap-2 text-[#F59E0B]">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{newsLoadMoreError}</span>
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={newsLoadingMore}
                        onClick={() => setNewsRetryTick((t) => t + 1)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Retry</span>
                      </Button>
                    </div>
                  ) : null}

                  {newsHasNext && !newsLoadMoreError ? (
                    <div className="flex justify-center pt-2">
                      <Button
                        variant="secondary"
                        size="md"
                        disabled={newsLoadingMore}
                        onClick={() => setNewsPage((p) => p + 1)}
                      >
                        {newsLoadingMore ? 'Loading more…' : 'Load more news'}
                      </Button>
                    </div>
                  ) : null}
                </div>
              )}

              <p className="text-xs text-[#767676]">
                Excerpts link directly to the original publisher websites.
                GameVerseX does not reproduce full articles.
              </p>
            </div>
          ) : null}

          {/* TAB 2: GAME UPDATES (STEAM) */}
          {activeTab === 'game-updates' ? (
            <div
              role="tabpanel"
              id="newshub-panel-game-updates"
              aria-labelledby="newshub-tab-game-updates"
              className="space-y-8"
            >
              <div className="grid gap-3 md:grid-cols-12">
                <div className="relative md:col-span-6">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#767676]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={updatesQueryInput}
                    onChange={(e) => setUpdatesQueryInput(e.target.value)}
                    placeholder="Search patch notes, updates, or game titles..."
                    aria-label="Search game updates"
                    className="h-11 w-full rounded-lg border border-white/14 bg-[#0a0a0a] pr-4 pl-10 text-sm text-white placeholder-[#767676] transition focus:border-white/45 focus:outline-none"
                  />
                </div>

                <select
                  value={updatesAppId}
                  onChange={(e) => {
                    setUpdatesAppId(e.target.value);
                    setUpdatesPage(1);
                  }}
                  aria-label="Filter by game"
                  className="h-11 rounded-lg border border-white/14 bg-[#0a0a0a] px-3.5 text-sm text-white transition focus:border-white/45 focus:outline-none md:col-span-3"
                >
                  <option value="all">All curated games</option>
                  {steamAppsOptions.map((app) => (
                    <option key={app.appId} value={String(app.appId)}>
                      {app.name}
                    </option>
                  ))}
                </select>

                <select
                  value={updatesType}
                  onChange={(e) => {
                    setUpdatesType(e.target.value);
                    setUpdatesPage(1);
                  }}
                  aria-label="Filter by update type"
                  className="h-11 rounded-lg border border-white/14 bg-[#0a0a0a] px-3.5 text-sm text-white transition focus:border-white/45 focus:outline-none md:col-span-3"
                >
                  <option value="all">All announcement types</option>
                  {(sourcesMeta?.updateCategories ?? [
                    'Patch Notes',
                    'Major Update',
                    'DLC',
                    'Developer Announcement',
                    'Announcement',
                  ]).map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9a9a9a] tabular-nums">
                <p>
                  {updatesLoading
                    ? 'Loading official Steam announcements…'
                    : `${formatCount(updatesTotal, 'official announcement', 'official announcements')} · Newest first`}
                </p>
                {unavailableUpdateSources.length > 0 ? (
                  <p className="text-[#F59E0B]">
                    Some game feeds are using cached or unavailable responses (
                    {unavailableUpdateSources.length}).
                  </p>
                ) : null}
              </div>

              {updatesError ? (
                <div className="gvx-card px-6 py-12 text-center">
                  <AlertCircle
                    className="mx-auto h-7 w-7 text-[#F59E0B]"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 font-display text-lg font-medium text-white">
                    Unable to load Steam game updates
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#9a9a9a]">
                    {updatesError}
                  </p>
                  <div className="mt-5">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setUpdatesRetryTick((t) => t + 1)}
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>Retry</span>
                    </Button>
                  </div>
                </div>
              ) : updatesLoading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <SteamUpdateCardSkeleton key={idx} />
                  ))}
                </div>
              ) : updatesItems.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-white/20 bg-[#0a0a0a] px-6 py-16 text-center">
                  <Newspaper
                    className="mx-auto h-7 w-7 text-[#767676]"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 font-display text-lg font-medium text-white">
                    No matching announcements
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#9a9a9a]">
                    Try clearing the search query or choosing a different game
                    or update type.
                  </p>
                  <div className="mt-5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setUpdatesQueryInput('');
                        setUpdatesQuery('');
                        setUpdatesAppId('all');
                        setUpdatesType('all');
                        setUpdatesPage(1);
                      }}
                    >
                      Clear filters
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {updatesItems.map((update) => (
                      <SteamUpdateCard key={update.id} update={update} />
                    ))}
                  </div>

                  {updatesLoadMoreError ? (
                    <div className="flex flex-col items-center justify-between gap-3 rounded-lg border border-white/16 bg-[#0a0a0a] px-4 py-3 text-sm sm:flex-row">
                      <p className="flex items-center gap-2 text-[#F59E0B]">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{updatesLoadMoreError}</span>
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={updatesLoadingMore}
                        onClick={() => setUpdatesRetryTick((t) => t + 1)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Retry</span>
                      </Button>
                    </div>
                  ) : null}

                  {updatesHasNext && !updatesLoadMoreError ? (
                    <div className="flex justify-center pt-2">
                      <Button
                        variant="secondary"
                        size="md"
                        disabled={updatesLoadingMore}
                        onClick={() => setUpdatesPage((p) => p + 1)}
                      >
                        {updatesLoadingMore ? 'Loading more…' : 'Load more updates'}
                      </Button>
                    </div>
                  ) : null}
                </div>
              )}

              <p className="text-xs text-[#767676]">
                Official community announcements retrieved from the public Steam
                Web API.
              </p>
            </div>
          ) : null}

          {/* TAB 3: UPCOMING GAMES (EXISTING RAWG PROXY) */}
          {activeTab === 'upcoming-games' ? (
            <div
              role="tabpanel"
              id="newshub-panel-upcoming-games"
              aria-labelledby="newshub-tab-upcoming-games"
              className="space-y-8"
            >
              <div className="grid gap-3 md:grid-cols-12">
                <div className="relative md:col-span-6">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#767676]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={upcomingQueryInput}
                    onChange={(e) => setUpcomingQueryInput(e.target.value)}
                    placeholder="Search upcoming or recent PC games..."
                    aria-label="Search upcoming games"
                    className="h-11 w-full rounded-lg border border-white/14 bg-[#0a0a0a] pr-4 pl-10 text-sm text-white placeholder-[#767676] transition focus:border-white/45 focus:outline-none"
                  />
                </div>

                <select
                  value={upcomingWindow}
                  onChange={(e) => {
                    setUpcomingWindow(e.target.value as NewsHubReleaseWindow);
                    setUpcomingPage(1);
                  }}
                  aria-label="Filter by release window"
                  className="h-11 rounded-lg border border-white/14 bg-[#0a0a0a] px-3.5 text-sm text-white transition focus:border-white/45 focus:outline-none md:col-span-3"
                >
                  {RELEASE_WINDOW_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <select
                  value={upcomingGenre}
                  onChange={(e) => {
                    setUpcomingGenre(e.target.value);
                    setUpcomingPage(1);
                  }}
                  aria-label="Filter by genre"
                  className="h-11 rounded-lg border border-white/14 bg-[#0a0a0a] px-3.5 text-sm text-white transition focus:border-white/45 focus:outline-none md:col-span-3"
                >
                  {UPCOMING_GENRE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9a9a9a] tabular-nums">
                <p>
                  {upcomingLoading
                    ? 'Loading games from RAWG…'
                    : `${formatCount(upcomingTotal, 'PC title', 'PC titles')} · Sorted by popularity`}
                </p>
              </div>

              {upcomingError ? (
                <div className="gvx-card px-6 py-12 text-center">
                  <AlertCircle
                    className="mx-auto h-7 w-7 text-[#F59E0B]"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 font-display text-lg font-medium text-white">
                    Unable to load upcoming games
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#9a9a9a]">
                    {upcomingError}
                  </p>
                  <div className="mt-5">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setUpcomingRetryTick((t) => t + 1)}
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>Retry</span>
                    </Button>
                  </div>
                </div>
              ) : upcomingLoading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <UpcomingGameCardSkeleton key={idx} />
                  ))}
                </div>
              ) : upcomingItems.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-white/20 bg-[#0a0a0a] px-6 py-16 text-center">
                  <Newspaper
                    className="mx-auto h-7 w-7 text-[#767676]"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 font-display text-lg font-medium text-white">
                    No matching games found
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#9a9a9a]">
                    Try a different genre, release window, or search term.
                  </p>
                  <div className="mt-5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setUpcomingQueryInput('');
                        setUpcomingQuery('');
                        setUpcomingWindow('upcoming');
                        setUpcomingGenre('all');
                        setUpcomingPage(1);
                      }}
                    >
                      Clear filters
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {upcomingItems.map((game) => (
                      <UpcomingGameCard key={game.id} game={game} />
                    ))}
                  </div>

                  {upcomingLoadMoreError ? (
                    <div className="flex flex-col items-center justify-between gap-3 rounded-lg border border-white/16 bg-[#0a0a0a] px-4 py-3 text-sm sm:flex-row">
                      <p className="flex items-center gap-2 text-[#F59E0B]">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{upcomingLoadMoreError}</span>
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={upcomingLoadingMore}
                        onClick={() => setUpcomingRetryTick((t) => t + 1)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Retry</span>
                      </Button>
                    </div>
                  ) : null}

                  {upcomingHasNext && !upcomingLoadMoreError ? (
                    <div className="flex justify-center pt-2">
                      <Button
                        variant="secondary"
                        size="md"
                        disabled={upcomingLoadingMore}
                        onClick={() => setUpcomingPage((p) => p + 1)}
                      >
                        {upcomingLoadingMore ? 'Loading more…' : 'Load more games'}
                      </Button>
                    </div>
                  ) : null}
                </div>
              )}

              <p className="text-xs text-[#767676]">
                Data provided by RAWG (rawg.io) via the existing Game Discovery
                proxy. Click any title to view full details, screenshots, and PC
                requirements.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </AppShell>
  );
}
