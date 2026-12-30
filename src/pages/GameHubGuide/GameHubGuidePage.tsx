import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Flame,
  GitFork,
  Lightbulb,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minus,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Volume2,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { GameArtwork } from '../../components/common/GameArtwork';
import { TerrainMapArtwork } from '../../components/maps/TerrainMapArtwork';
import { gameLevelChapters, tipsTricksCards } from '../../data/guidesData';

type HubTab =
  | 'maps'
  | 'levels'
  | 'settings'
  | 'tips';

export const GameHubGuidePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HubTab>('maps');
  const [searchQuery, setSearchQuery] = useState('');

  const rightSidebar = (
    <nav aria-label="Guide Hub Quick Filters" className="flex flex-col gap-5">
      <div>
        <h2 className="text-xs font-semibold text-white">Trending Guides</h2>
      </div>
      <div>
        <h2 className="text-xs font-semibold text-white">
          Popular Contributors
        </h2>
      </div>
      <div>
        <h2 className="text-xs font-semibold text-white">Saved Bookmarks</h2>
      </div>
      <div>
        <h2 className="text-xs font-semibold text-white">Filter by Game</h2>
      </div>
    </nav>
  );

  return (
    <AppShell searchPlaceholder="Search guides, levels, maps, tips..." rightSidebar={rightSidebar}>
      <div className="flex flex-col gap-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
          <span>Game Guide Hub</span>
          <ChevronRight className="h-3 w-3 text-gray-500" aria-hidden="true" />
          <span className="text-gray-300">Overview</span>
        </div>

        {/* Title + Inline Search Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-wide text-white uppercase">
            GAME GUIDE HUB
          </h1>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guides, levels, maps, tips..."
              aria-label="Search guides, levels, maps, tips"
              className="w-full rounded-lg border border-white/10 bg-[#171a21] py-1.5 pl-8 pr-3 text-xs text-gray-200 placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
            />
          </div>
        </div>

        {/* Four Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/8 pb-3">
          <Link
            to="/guides/maps"
            onClick={() => setActiveTab('maps')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === 'maps'
                ? 'border-[#18a0fb] bg-[#18a0fb]/12 text-white shadow-[inset_0_-2px_0_#18a0fb]'
                : 'border-white/10 bg-[#171a21] text-gray-300 hover:border-white/20 hover:text-white'
            }`}
          >
            <MapPin className="h-3.5 w-3.5 text-[#38bdf8]" aria-hidden="true" />
            <span>Maps &amp; Locations</span>
          </Link>

          <Link
            to="/guides/levels"
            onClick={() => setActiveTab('levels')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === 'levels'
                ? 'border-[#18a0fb] bg-[#18a0fb]/12 text-white shadow-[inset_0_-2px_0_#18a0fb]'
                : 'border-white/10 bg-[#171a21] text-gray-300 hover:border-white/20 hover:text-white'
            }`}
          >
            <GitFork className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
            <span>Game Levels</span>
          </Link>

          <Link
            to="/guides/optimization"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === 'settings'
                ? 'border-[#18a0fb] bg-[#18a0fb]/12 text-white shadow-[inset_0_-2px_0_#18a0fb]'
                : 'border-white/10 bg-[#171a21] text-gray-300 hover:border-white/20 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
            <span>Settings &amp; Optimizations</span>
          </Link>

          <Link
            to="/guides/tips"
            onClick={() => setActiveTab('tips')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === 'tips'
                ? 'border-[#18a0fb] bg-[#18a0fb]/12 text-white shadow-[inset_0_-2px_0_#18a0fb]'
                : 'border-white/10 bg-[#171a21] text-gray-300 hover:border-white/20 hover:text-white'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
            <span>Tips &amp; Tricks</span>
          </Link>
        </div>

        {/* 2x2 Quadrant Feature Panels */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {/* 1. MAPS & LOCATIONS (Clickable -> /guides/maps) */}
          <Link
            to="/guides/maps"
            aria-label="Open Maps & Locations"
            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#161920] p-4 transition hover:border-[#18a0fb]/70 hover:bg-[#191e27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapIcon className="h-4.5 w-4.5 text-[#38bdf8]" aria-hidden="true" />
                  <h2 className="text-sm sm:text-[15px] font-bold tracking-wide text-white uppercase">
                    MAPS &amp; LOCATIONS
                  </h2>
                </div>
                <span className="text-[11px] font-semibold text-[#38bdf8] opacity-90 transition group-hover:translate-x-0.5">
                  Explore →
                </span>
              </div>

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-400">
                <span>• Interactive Game Maps</span>
                <span>• Landmarks &amp; Collectibles</span>
                <span>• Hidden Chests &amp; Boss Locations</span>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              {/* Left large map card */}
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#101318] sm:col-span-7 min-h-[168px]">
                <TerrainMapArtwork variant="poi" className="h-full w-full" />
                <div className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                  <MapPin className="h-3 w-3 text-[#38bdf8]" />
                  <span>Point of Interest</span>
                </div>
                <div
                  className="absolute bottom-2 left-2 flex flex-col overflow-hidden rounded-md border border-white/15 bg-black/75 text-gray-200 backdrop-blur-xs"
                  aria-hidden="true"
                >
                  <span className="flex h-5 w-5 items-center justify-center border-b border-white/15">
                    <Plus className="h-3 w-3" />
                  </span>
                  <span className="flex h-5 w-5 items-center justify-center">
                    <Minus className="h-3 w-3" />
                  </span>
                </div>
              </div>

              {/* Right 2 stacked map cards */}
              <div className="flex flex-col gap-2.5 sm:col-span-5">
                <div className="relative flex-1 overflow-hidden rounded-xl border border-white/10 bg-[#101318] min-h-[78px]">
                  <TerrainMapArtwork variant="regional" className="h-full w-full" />
                  <div className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                    <MapIcon className="h-3 w-3 text-[#38bdf8]" />
                    <span>Regional</span>
                  </div>
                </div>

                <div className="relative flex-1 overflow-hidden rounded-xl border border-white/10 bg-[#101318] min-h-[78px]">
                  <TerrainMapArtwork variant="location" className="h-full w-full" />
                  <div className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                    <MapPin className="h-3 w-3 text-[#38bdf8]" />
                    <span>Location</span>
                  </div>
                  <div className="absolute inset-x-2 bottom-2 flex items-center gap-1.5 rounded-md border border-white/15 bg-black/75 px-2 py-1 text-[10px] text-gray-300 backdrop-blur-xs">
                    <Search className="h-3 w-3 text-gray-400" />
                    <span className="truncate">Search by location</span>
                  </div>
                </div>
              </div>
            </div>
          </Link>

          {/* 2. GAME LEVELS (Clickable -> /guides/levels) */}
          <Link
            id="game-levels"
            to="/guides/levels"
            aria-label="Open Game Levels"
            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#161920] p-4 transition hover:border-[#18a0fb]/70 hover:bg-[#191e27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <GitFork className="h-4.5 w-4.5 text-[#38bdf8]" aria-hidden="true" />
                  <h2
                    id="hub-game-levels"
                    className="text-sm sm:text-[15px] font-bold tracking-wide text-white uppercase"
                  >
                    GAME LEVELS
                  </h2>
                </div>
                <span className="text-[11px] font-semibold text-[#38bdf8] opacity-90 transition group-hover:translate-x-0.5">
                  Explore →
                </span>
              </div>

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-400">
                <span>• Level-by-Level Walkthroughs</span>
                <span>• Campaign Stages &amp; Chapters</span>
                <span>• Boss Dungeon Guides</span>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  Quest Progression
                </span>
                <span className="text-[11px] font-semibold text-[#38bdf8]">
                  View All
                </span>
              </div>

              {/* Horizontal Stepper Track */}
              <div className="relative my-2.5 flex items-center justify-between px-1">
                <div className="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 bg-white/12" />
                <div className="absolute left-2 top-1/2 h-0.5 w-[42%] -translate-y-1/2 bg-[#18a0fb]" />
                {[0, 1, 2, 3, 4, 5].map((step) => (
                  <span
                    key={step}
                    className={`relative z-10 h-2.5 w-2.5 rounded-full border ${
                      step <= 2
                        ? 'border-[#38bdf8] bg-[#18a0fb] shadow-[0_0_8px_rgba(24,160,251,0.75)]'
                        : 'border-white/25 bg-[#1c2028]'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="mt-1 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {gameLevelChapters.map((chapter) => (
                <article
                  key={chapter.id}
                  className="overflow-hidden rounded-xl border border-white/8 bg-[#1c2028] transition hover:border-white/16"
                >
                  <div className="relative">
                    <GameArtwork
                      variant={chapter.art}
                      alt={chapter.title}
                      className="aspect-[16/11] w-full"
                    />
                    <span
                      className={`absolute top-1.5 left-1.5 rounded px-1.5 py-0.5 text-[9px] font-bold ${
                        chapter.badgeTone === 'cyan'
                          ? 'bg-[#18a0fb] text-white'
                          : 'bg-[#2a3140] text-gray-200'
                      }`}
                    >
                      {chapter.levelBadge}
                    </span>
                  </div>
                  <div className="p-2">
                    <h3 className="truncate text-[11px] font-semibold text-white">
                      {chapter.title}
                    </h3>
                    <div
                      className={`mt-0.5 flex items-center gap-1 text-[10px] ${chapter.metaColor}`}
                    >
                      <Flame className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{chapter.meta}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </Link>

          {/* 3. SETTINGS & OPTIMIZATIONS (Clickable -> /guides/optimization) */}
          <Link
            id="settings-optimizations"
            to="/guides/optimization"
            aria-label="Open Settings & Optimizations"
            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#161920] p-4 transition hover:border-[#18a0fb]/70 hover:bg-[#191e27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Settings className="h-4.5 w-4.5 text-[#38bdf8]" aria-hidden="true" />
                  <h2
                    id="hub-settings-opt"
                    className="text-sm sm:text-[15px] font-bold tracking-wide text-white uppercase"
                  >
                    SETTINGS &amp; OPTIMIZATIONS
                  </h2>
                </div>
                <span className="text-[11px] font-semibold text-[#38bdf8] opacity-90 transition group-hover:translate-x-0.5">
                  Explore →
                </span>
              </div>

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-400">
                <span>• PC Graphic &amp; FPS Optimization</span>
                <span>• Pro Keybinds &amp; Sensitivity</span>
                <span>• Steam Deck &amp; Console Presets</span>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {/* Tile 1 */}
              <div className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#1b1f27] p-2.5">
                <div>
                  <h3 className="text-[11px] font-semibold text-white">
                    Hardware Benchmark
                  </h3>
                  <p className="mt-0.5 text-[10px] text-gray-400">
                    High precision benchmark
                  </p>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[10px]">
                  <div>
                    <div className="text-gray-400">Graphics</div>
                    <div className="font-bold text-emerald-400">200 MB</div>
                  </div>
                  <div className="text-right">
                    <div className="text-gray-400">Opening</div>
                    <div className="font-bold text-amber-400">30 MB</div>
                  </div>
                </div>
              </div>

              {/* Tile 2 */}
              <div className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#1b1f27] p-2.5">
                <div>
                  <h3 className="text-[11px] font-semibold text-white">
                    Performance Tuning
                  </h3>
                  <p className="mt-0.5 text-[10px] text-gray-400">
                    Advanced performance settings
                  </p>
                </div>
                <div className="mt-2.5 inline-flex items-center gap-1.5 text-[10px] text-gray-300">
                  <Sparkles className="h-3 w-3 text-emerald-400" />
                  <span>Performance first</span>
                </div>
              </div>

              {/* Tile 3 */}
              <div className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#1b1f27] p-2.5">
                <div>
                  <h3 className="text-[11px] font-semibold text-white">
                    Steam Settings
                  </h3>
                  <p className="mt-0.5 text-[10px] text-gray-400">
                    Curated console settings
                  </p>
                </div>
                <div className="mt-2.5">
                  <div className="mb-1 flex justify-between text-[10px] font-semibold text-gray-300">
                    <span>60fps</span>
                    <span>144fps</span>
                  </div>
                  <div className="relative h-1.5 w-full rounded-full bg-white/10">
                    <div className="h-full w-[68%] rounded-full bg-[#18a0fb]" />
                    <span className="absolute top-1/2 left-[68%] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow" />
                  </div>
                </div>
              </div>

              {/* Tile 4 */}
              <div className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#1b1f27] p-2.5">
                <div>
                  <h3 className="text-[11px] font-semibold text-white">
                    Settings
                  </h3>
                  <p className="mt-0.5 text-[10px] text-gray-400">
                    Adjust battery profiles
                  </p>
                </div>
                <div className="mt-2.5 flex items-center justify-between rounded-md border border-white/10 bg-[#12151b] px-2 py-1 text-[10px] text-gray-200">
                  <span>VRR · 120Hz</span>
                  <ChevronDown className="h-3 w-3 text-[#38bdf8]" />
                </div>
              </div>

              {/* Tile 5 */}
              <div className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#1b1f27] p-2.5">
                <div>
                  <h3 className="text-[11px] font-semibold text-white">
                    Audio Guide
                  </h3>
                  <p className="mt-0.5 text-[10px] text-gray-400">
                    Audio &amp; spatial settings
                  </p>
                </div>
                <div className="mt-2.5 flex items-center gap-2 text-gray-400">
                  <Volume2 className="h-3.5 w-3.5 shrink-0" />
                  <div className="relative h-1.5 flex-1 rounded-full bg-white/10">
                    <div className="h-full w-[55%] rounded-full bg-[#18a0fb]" />
                    <span className="absolute top-1/2 left-[55%] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
                  </div>
                </div>
              </div>

              {/* Tile 6 */}
              <div className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#1b1f27] p-2.5">
                <div>
                  <h3 className="text-[11px] font-semibold text-white">
                    FOV Guide
                  </h3>
                  <p className="mt-0.5 text-[10px] text-gray-400">
                    Adjust FOV guides for clarity
                  </p>
                </div>
                <div className="mt-2.5 flex items-center gap-2 text-gray-400">
                  <Sun className="h-3.5 w-3.5 shrink-0" />
                  <div className="relative h-1.5 flex-1 rounded-full bg-white/10">
                    <div className="h-full w-[72%] rounded-full bg-[#18a0fb]" />
                    <span className="absolute top-1/2 left-[72%] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
                  </div>
                  <Maximize2 className="h-3 w-3 shrink-0" />
                </div>
              </div>
            </div>
          </Link>

          {/* 4. TIPS & TRICKS (Clickable -> /guides/tips) */}
          <Link
            id="tips-tricks"
            to="/guides/tips"
            aria-label="Open Tips & Tricks"
            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#161920] p-4 transition hover:border-[#18a0fb]/70 hover:bg-[#191e27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4.5 w-4.5 text-[#38bdf8]" aria-hidden="true" />
                  <h2
                    id="hub-tips-tricks"
                    className="text-sm sm:text-[15px] font-bold tracking-wide text-white uppercase"
                  >
                    TIPS &amp; TRICKS
                  </h2>
                </div>
                <span className="text-[11px] font-semibold text-[#38bdf8] opacity-90 transition group-hover:translate-x-0.5">
                  Explore →
                </span>
              </div>

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-400">
                <span>• Pro Combat Tactics</span>
                <span>• Beginner Survival Guide</span>
                <span>• Farming &amp; Economy Tips</span>
                <span>• Secrets &amp; Easter Eggs</span>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {tipsTricksCards.map((tip) => (
                <article
                  key={tip.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/8 bg-[#1c2028] transition hover:border-white/16"
                >
                  <div>
                    <div className="relative">
                      <GameArtwork
                        variant={tip.art}
                        alt={tip.title}
                        className="aspect-[16/11] w-full"
                      />
                      <span className="absolute top-1.5 left-1.5 rounded bg-[#18a0fb] px-1.5 py-0.5 text-[9px] font-bold text-white">
                        {tip.badge}
                      </span>
                    </div>
                    <div className="p-2">
                      <h3 className="line-clamp-2 text-[11px] font-semibold leading-snug text-white">
                        {tip.title}
                      </h3>
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-gray-300">
                        <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                        <span>{tip.rating}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 border-t border-white/6 px-2 py-1.5 text-[9.5px] text-gray-400">
                    <GameArtwork
                      variant={tip.avatar}
                      alt={tip.author}
                      className="h-4 w-4 shrink-0 rounded-full"
                    />
                    <span className="truncate">{tip.author}</span>
                    <span>·</span>
                    <span className="shrink-0">{tip.readTime}</span>
                  </div>
                </article>
              ))}
            </div>
          </Link>
        </div>
      </div>
    </AppShell>
  );
};
