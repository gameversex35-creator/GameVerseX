import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Download,
  Gamepad2,
  GitFork,
  Lightbulb,
  MapPin,
  Puzzle,
  Settings,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { HomeGlobalSearch } from '../../components/home/HomeGlobalSearch';
import { HomeHeroSpotlight } from '../../components/home/HomeHeroSpotlight';
import { HomeQuickAccess } from '../../components/home/HomeQuickAccess';
import { HomeGamesSection } from '../../components/home/HomeGamesSection';
import {
  HomeRecentGuidesSection,
  type HomeGuideFeedItem,
} from '../../components/home/HomeRecentGuidesSection';
import { HomePluginsSection } from '../../components/home/HomePluginsSection';
import { fetchGamesCatalog, type GameCatalogItem } from '../../services/gamesApi';
import { fetchPublishedGuides, type GuideHubType } from '../../services/guidesApi';
import { fetchPlugins } from '../../services/pluginsApi';
import type { PluginRecord } from '../../types/plugins';

const GUIDE_FEED_SOURCES: Array<{
  type: GuideHubType;
  categoryLabel: string;
  routeSegment: HomeGuideFeedItem['routeSegment'];
}> = [
  { type: 'maps', categoryLabel: 'Maps & Locations', routeSegment: 'maps' },
  { type: 'levels', categoryLabel: 'Game Levels', routeSegment: 'levels' },
  {
    type: 'optimization_guides',
    categoryLabel: 'Settings & Optimization',
    routeSegment: 'optimization',
  },
  { type: 'tips_tricks', categoryLabel: 'Tips & Tricks', routeSegment: 'tips' },
];

export const HomePage: React.FC = () => {
  const [games, setGames] = useState<GameCatalogItem[]>([]);
  const [gamesLoading, setGamesLoading] = useState(true);
  const [gamesError, setGamesError] = useState<string | null>(null);

  const [guideItems, setGuideItems] = useState<HomeGuideFeedItem[]>([]);
  const [guidesTotal, setGuidesTotal] = useState(0);
  const [guidesLoading, setGuidesLoading] = useState(true);
  const [guidesError, setGuidesError] = useState<string | null>(null);

  const [plugins, setPlugins] = useState<PluginRecord[]>([]);
  const [pluginsTotal, setPluginsTotal] = useState(0);
  const [pluginsLoading, setPluginsLoading] = useState(true);
  const [pluginsError, setPluginsError] = useState<string | null>(null);

  const loadGames = useCallback(async () => {
    setGamesLoading(true);
    setGamesError(null);
    try {
      const res = await fetchGamesCatalog();
      setGames(res.data ?? []);
    } catch (err) {
      setGamesError(
        err instanceof Error ? err.message : 'Unable to load games catalog.'
      );
    } finally {
      setGamesLoading(false);
    }
  }, []);

  const loadRecentGuides = useCallback(async () => {
    setGuidesLoading(true);
    setGuidesError(null);
    try {
      const responses = await Promise.all(
        GUIDE_FEED_SOURCES.map(async (source) => {
          const res = await fetchPublishedGuides(source.type, '', 1, 6);
          return {
            source,
            total: res.pagination?.total ?? (res.data?.length ?? 0),
            items: (res.data ?? []).map((guide) => ({
              guide,
              categoryLabel: source.categoryLabel,
              routeSegment: source.routeSegment,
            })),
          };
        })
      );

      const merged = responses
        .flatMap((r) => r.items)
        .sort(
          (a, b) =>
            new Date(b.guide.createdAt).getTime() -
            new Date(a.guide.createdAt).getTime()
        )
        .slice(0, 6);

      const totalCount = responses.reduce((sum, r) => sum + r.total, 0);
      setGuideItems(merged);
      setGuidesTotal(totalCount);
    } catch (err) {
      setGuidesError(
        err instanceof Error
          ? err.message
          : 'Unable to load recently published guides.'
      );
    } finally {
      setGuidesLoading(false);
    }
  }, []);

  const loadPlugins = useCallback(async () => {
    setPluginsLoading(true);
    setPluginsError(null);
    try {
      const res = await fetchPlugins({ sort: 'newest', page: 1, limit: 6 });
      setPlugins(res.data ?? []);
      setPluginsTotal(res.pagination?.total ?? (res.data?.length ?? 0));
    } catch (err) {
      setPluginsError(
        err instanceof Error ? err.message : 'Unable to load published plugins.'
      );
    } finally {
      setPluginsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGames();
    void loadRecentGuides();
    void loadPlugins();
  }, [loadGames, loadRecentGuides, loadPlugins]);

  const totalPluginDownloads = plugins.reduce(
    (sum, p) => sum + (p.downloadsCount ?? 0),
    0
  );

  const rightSidebar = (
    <>
      {/* Real Platform Stats */}
      <section aria-labelledby="home-platform-stats">
        <h2
          id="home-platform-stats"
          className="text-[13px] font-semibold text-white"
        >
          Platform Snapshot
        </h2>
        <div className="mt-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between rounded-xl border border-white/8 bg-[#181c23] p-3">
            <div className="flex items-center gap-2.5">
              <Gamepad2 className="h-4 w-4 text-[#38bdf8]" aria-hidden="true" />
              <span className="text-xs text-gray-300">Catalog Games</span>
            </div>
            <span className="text-sm font-bold text-white">
              {gamesLoading ? '—' : games.length}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/8 bg-[#181c23] p-3">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span className="text-xs text-gray-300">Published Guides</span>
            </div>
            <span className="text-sm font-bold text-white">
              {guidesLoading ? '—' : guidesTotal}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/8 bg-[#181c23] p-3">
            <div className="flex items-center gap-2.5">
              <Puzzle className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <span className="text-xs text-gray-300">Published Plugins</span>
            </div>
            <span className="text-sm font-bold text-white">
              {pluginsLoading ? '—' : pluginsTotal}
            </span>
          </div>

          {totalPluginDownloads > 0 && (
            <div className="flex items-center justify-between rounded-xl border border-white/8 bg-[#181c23] p-3">
              <div className="flex items-center gap-2.5">
                <Download className="h-4 w-4 text-[#38bdf8]" aria-hidden="true" />
                <span className="text-xs text-gray-300">Plugin Downloads</span>
              </div>
              <span className="text-sm font-bold text-white">
                {totalPluginDownloads}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Guide Categories Shortcut */}
      <section aria-labelledby="home-guide-categories">
        <h2
          id="home-guide-categories"
          className="text-[13px] font-semibold text-white"
        >
          Game Guide Categories
        </h2>
        <nav className="mt-3 flex flex-col gap-1.5">
          <Link
            to="/guides/maps"
            className="flex items-center gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-xs text-gray-300 transition hover:border-white/10 hover:bg-[#181c23] hover:text-white"
          >
            <MapPin className="h-4 w-4 text-[#38bdf8]" />
            <span>Maps &amp; Locations</span>
          </Link>
          <Link
            to="/guides/levels"
            className="flex items-center gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-xs text-gray-300 transition hover:border-white/10 hover:bg-[#181c23] hover:text-white"
          >
            <GitFork className="h-4 w-4 text-indigo-300" />
            <span>Game Levels</span>
          </Link>
          <Link
            to="/guides/optimization"
            className="flex items-center gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-xs text-gray-300 transition hover:border-white/10 hover:bg-[#181c23] hover:text-white"
          >
            <Settings className="h-4 w-4 text-emerald-300" />
            <span>Settings &amp; Optimization</span>
          </Link>
          <Link
            to="/guides/tips"
            className="flex items-center gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-xs text-gray-300 transition hover:border-white/10 hover:bg-[#181c23] hover:text-white"
          >
            <Lightbulb className="h-4 w-4 text-amber-300" />
            <span>Tips &amp; Tricks</span>
          </Link>
        </nav>
      </section>

      {/* Developer Callout */}
      <section className="rounded-xl border border-[#18a0fb]/25 bg-gradient-to-br from-[#18a0fb]/12 to-transparent p-3.5">
        <h3 className="text-xs font-bold text-white">Build for GameVerseX</h3>
        <p className="mt-1 text-[11px] leading-relaxed text-gray-300">
          Share your own gaming utilities, overlays, or audio plugins with the
          community.
        </p>
        <Link
          to="/plugins/submit"
          className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-[#18a0fb] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#35b2ff]"
        >
          Submit a Plugin
        </Link>
      </section>
    </>
  );

  return (
    <AppShell isHome rightSidebar={rightSidebar}>
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8">
        <HomeGlobalSearch />

        <HomeHeroSpotlight games={games} loading={gamesLoading} />

        <HomeQuickAccess />

        <HomeGamesSection
          games={games}
          loading={gamesLoading}
          error={gamesError}
          onRetry={() => void loadGames()}
        />

        <HomeRecentGuidesSection
          items={guideItems}
          loading={guidesLoading}
          error={guidesError}
          onRetry={() => void loadRecentGuides()}
        />

        <HomePluginsSection
          plugins={plugins}
          loading={pluginsLoading}
          error={pluginsError}
          onRetry={() => void loadPlugins()}
        />
      </div>
    </AppShell>
  );
};
