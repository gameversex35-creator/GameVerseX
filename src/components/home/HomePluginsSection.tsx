import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { PluginCard } from '../cards/PluginCard';
import type { PluginRecord } from '../../types/plugins';

interface HomePluginsSectionProps {
  plugins: PluginRecord[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export const HomePluginsSection: React.FC<HomePluginsSectionProps> = ({
  plugins,
  loading,
  error,
  onRetry,
}) => {
  return (
    <section aria-labelledby="home-plugins-heading" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="home-plugins-heading"
            className="text-base sm:text-lg font-bold text-white"
          >
            Featured Plugins &amp; Gaming Tools
          </h2>
          <p className="text-xs text-gray-400">
            Approved community plugins from the GameVerseX Website Store
          </p>
        </div>
        <Link
          to="/plugins"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#38bdf8] transition hover:text-[#5dc1ff]"
        >
          <span>Explore Plugin Store</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-xl border border-white/8 bg-[#171a20]"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs text-rose-200">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-400/30 bg-rose-500/15 px-3 py-1 font-semibold text-white hover:bg-rose-500/25"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {!loading && !error && plugins.length === 0 && (
        <div className="rounded-xl border border-white/8 bg-[#171a20] p-6 text-center text-xs text-gray-400">
          No published plugins are available yet. Visit the{' '}
          <Link to="/plugins" className="text-[#38bdf8] hover:underline">
            Plugin Store
          </Link>{' '}
          to submit or explore upcoming tools.
        </div>
      )}

      {!loading && !error && plugins.length > 0 && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {plugins.slice(0, 6).map((plugin) => (
            <PluginCard key={plugin._id} plugin={plugin} />
          ))}
        </div>
      )}
    </section>
  );
};
