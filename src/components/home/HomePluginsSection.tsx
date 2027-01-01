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
    <section aria-labelledby="home-plugins-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="home-plugins-heading"
            className="text-lg font-medium tracking-[-0.03em] text-white sm:text-xl"
          >
            Featured Plugins &amp;{' '}
            <em className="gvx-serif-em text-[1.08em]">Gaming Tools</em>
          </h2>
          <p className="mt-0.5 text-xs text-[#9a9a9a]">
            Approved community plugins from the GameVerseX Website Store
          </p>
        </div>
        <Link
          to="/plugins"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#d8d8d8] transition hover:text-white"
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
              className="h-36 animate-pulse rounded-[14px] border border-white/10 bg-[#0a0a0a]"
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
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-400/30 bg-rose-500/15 px-3 py-1 font-medium text-white hover:bg-rose-500/25"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {!loading && !error && plugins.length === 0 && (
        <div className="gvx-card p-6 text-center text-xs text-[#9a9a9a]">
          No published plugins are available yet. Visit the{' '}
          <Link to="/plugins" className="text-white underline underline-offset-4">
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
