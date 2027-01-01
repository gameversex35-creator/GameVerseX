import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Gamepad2, Loader2, Puzzle, Search, X } from 'lucide-react';
import { resolveMediaUrl } from '../../config/api';
import { fetchGamesCatalog, type GameCatalogItem } from '../../services/gamesApi';
import { fetchPublishedGuides, type GuideHubType } from '../../services/guidesApi';
import { fetchPlugins } from '../../services/pluginsApi';
import type { MapGuideRecord } from '../../types/maps';
import type { PluginRecord } from '../../types/plugins';

const GUIDE_SEARCH_TYPES: Array<{
  type: GuideHubType;
  label: string;
  routeSegment: string;
}> = [
  { type: 'maps', label: 'Maps & Locations', routeSegment: 'maps' },
  { type: 'levels', label: 'Game Levels', routeSegment: 'levels' },
  {
    type: 'optimization_guides',
    label: 'Settings & Optimization',
    routeSegment: 'optimization',
  },
  { type: 'tips_tricks', label: 'Tips & Tricks', routeSegment: 'tips' },
];

interface GuideSearchResult {
  guide: MapGuideRecord;
  label: string;
  routeSegment: string;
}

export const HomeGlobalSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [games, setGames] = useState<GameCatalogItem[]>([]);
  const [guides, setGuides] = useState<GuideSearchResult[]>([]);
  const [plugins, setPlugins] = useState<PluginRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setGames([]);
      setGuides([]);
      setPlugins([]);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const [gamesRes, pluginsRes, ...guideResponses] = await Promise.all([
          fetchGamesCatalog({ q: trimmed }).catch(() => ({
            ok: false,
            data: [] as GameCatalogItem[],
          })),
          fetchPlugins({ q: trimmed, limit: 4 }).catch(() => ({
            ok: false,
            data: [] as PluginRecord[],
          })),
          ...GUIDE_SEARCH_TYPES.map((cfg) =>
            fetchPublishedGuides(cfg.type, trimmed, 1, 3)
              .then((res) =>
                (res.data ?? []).map((guide) => ({
                  guide,
                  label: cfg.label,
                  routeSegment: cfg.routeSegment,
                }))
              )
              .catch(() => [] as GuideSearchResult[])
          ),
        ]);

        if (cancelled) return;
        setGames((gamesRes.data ?? []).slice(0, 4));
        setPlugins((pluginsRes.data ?? []).slice(0, 4));
        setGuides(guideResponses.flat().slice(0, 6));
      } catch {
        if (!cancelled) {
          setError('Search is temporarily unavailable. Please try again.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const hasResults = games.length > 0 || guides.length > 0 || plugins.length > 0;
  const showDropdown = open && query.trim().length >= 2;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9a9a]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search games, game guides, and plugins..."
          aria-label="Global search for games, guides, and plugins"
          className="w-full rounded-xl border border-white/16 bg-[#0a0a0a] py-3 pl-11 pr-10 text-xs sm:text-sm text-white placeholder:text-[#767676] transition focus:border-white/45 focus:bg-[#111111] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#9a9a9a] hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="gvx-scrollbar absolute left-0 right-0 z-30 mt-2 max-h-[420px] overflow-y-auto rounded-2xl border border-white/16 bg-[#0a0a0a]/95 p-3 shadow-2xl backdrop-blur-xl">
          {loading ? (
            <div className="flex items-center gap-2 px-2 py-4 text-xs text-[#9a9a9a]">
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Searching GameVerseX catalog...</span>
            </div>
          ) : error ? (
            <p className="px-2 py-3 text-xs text-rose-300">{error}</p>
          ) : !hasResults ? (
            <p className="px-2 py-3 text-xs text-[#9a9a9a]">
              No games, guides, or plugins matched &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <div className="space-y-4">
              {games.length > 0 && (
                <div>
                  <h3 className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-medium uppercase tracking-wider text-[#9a9a9a]">
                    <Gamepad2 className="h-3.5 w-3.5 text-white" />
                    Games
                  </h3>
                  <div className="space-y-1">
                    {games.map((game) => (
                      <Link
                        key={game._id}
                        to="/discovery"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition hover:bg-white/8"
                      >
                        {game.coverImage ? (
                          <img
                            src={resolveMediaUrl(game.coverImage)}
                            alt={game.name}
                            className="h-8 w-8 rounded object-cover"
                          />
                        ) : (
                          <span className="flex h-8 w-8 items-center justify-center rounded bg-white/8">
                            <Gamepad2 className="h-4 w-4 text-[#9a9a9a]" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-white">
                            {game.name}
                          </div>
                          {game.genres?.[0] && (
                            <div className="truncate text-[10px] text-[#9a9a9a]">
                              {game.genres[0]}
                            </div>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {guides.length > 0 && (
                <div>
                  <h3 className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-medium uppercase tracking-wider text-[#9a9a9a]">
                    <BookOpen className="h-3.5 w-3.5 text-white" />
                    Game Guides
                  </h3>
                  <div className="space-y-1">
                    {guides.map(({ guide, label, routeSegment }) => (
                      <Link
                        key={`${routeSegment}-${guide._id}`}
                        to={`/guides/${routeSegment}/guide/${encodeURIComponent(guide._id)}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition hover:bg-white/8"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-white">
                            {guide.title}
                          </div>
                          <div className="truncate text-[10px] text-[#9a9a9a]">
                            {label}
                            {typeof guide.game === 'object' && guide.game?.name
                              ? ` · ${guide.game.name}`
                              : ''}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {plugins.length > 0 && (
                <div>
                  <h3 className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-medium uppercase tracking-wider text-[#9a9a9a]">
                    <Puzzle className="h-3.5 w-3.5 text-white" />
                    Plugins
                  </h3>
                  <div className="space-y-1">
                    {plugins.map((plugin) => (
                      <Link
                        key={plugin._id}
                        to={`/plugins/${encodeURIComponent(plugin.slug)}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition hover:bg-white/8"
                      >
                        {plugin.icon ? (
                          <img
                            src={resolveMediaUrl(plugin.icon)}
                            alt={plugin.name}
                            className="h-8 w-8 rounded object-cover"
                          />
                        ) : (
                          <span className="flex h-8 w-8 items-center justify-center rounded bg-white/8">
                            <Puzzle className="h-4 w-4 text-[#9a9a9a]" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-white">
                            {plugin.name}
                          </div>
                          <div className="truncate text-[10px] text-[#9a9a9a]">
                            v{plugin.version}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
