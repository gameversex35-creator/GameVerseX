import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Edit3,
  ExternalLink,
  Plus,
  Puzzle,
  RefreshCw,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { resolveMediaUrl } from '../../config/api';
import { fetchMyPluginSubmissions } from '../../services/pluginsApi';
import type {
  PluginCategoryRecord,
  PluginPaginationMeta,
  PluginRecord,
  PluginStatus,
} from '../../types/plugins';

const STATUS_BADGES: Record<PluginStatus, { label: string; className: string }> =
  {
    pending: {
      label: 'Pending Review',
      className: 'border-amber-400/30 bg-amber-500/15 text-amber-200',
    },
    published: {
      label: 'Published',
      className: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200',
    },
    rejected: {
      label: 'Rejected',
      className: 'border-rose-400/30 bg-rose-500/15 text-rose-200',
    },
    archived: {
      label: 'Archived',
      className: 'border-white/15 bg-white/8 text-gray-300',
    },
  };

export const MyPluginSubmissionsPage: React.FC = () => {
  const [plugins, setPlugins] = useState<PluginRecord[]>([]);
  const [pagination, setPagination] = useState<PluginPaginationMeta | null>(
    null
  );
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchMyPluginSubmissions(page, 20);
      setPlugins(res.data ?? []);
      setPagination(res.pagination ?? null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load your plugin submissions.'
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadSubmissions();
  }, [loadSubmissions]);

  return (
    <AppShell searchPlaceholder="Search plugins">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to="/plugins"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Plugin Store</span>
            </Link>
            <h1 className="mt-1.5 text-lg sm:text-xl font-bold text-white">
              My Plugin Submissions
            </h1>
            <p className="mt-0.5 text-xs text-gray-400">
              Track your submitted plugins and manage updates across pending and
              published releases.
            </p>
          </div>

          <Link
            to="/plugins/submit"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#18a0fb] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff]"
          >
            <Plus className="h-4 w-4" />
            <span>Submit Plugin</span>
          </Link>
        </div>

        {loading && (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-xl border border-white/8 bg-[#161920]"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-xs text-rose-200">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadSubmissions()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/15 px-3 py-1.5 font-semibold text-white hover:bg-rose-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {!loading && !error && plugins.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/8 bg-[#161920] p-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#18a0fb]/15 text-[#38bdf8]">
              <Puzzle className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-white">
              You haven&apos;t submitted any plugins yet
            </h2>
            <p className="mt-1 max-w-md text-xs text-gray-400">
              Submit your first plugin to share it with the GameVerseX Website
              community.
            </p>
            <Link
              to="/plugins/submit"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35b2ff]"
            >
              <Plus className="h-3.5 w-3.5" />
              Submit Plugin
            </Link>
          </div>
        )}

        {!loading && !error && plugins.length > 0 && (
          <>
            <div className="flex flex-col gap-3">
              {plugins.map((plugin) => {
                const badge = STATUS_BADGES[plugin.status];
                const catObj =
                  typeof plugin.category === 'object' && plugin.category !== null
                    ? (plugin.category as PluginCategoryRecord)
                    : null;

                return (
                  <article
                    key={plugin._id}
                    className="flex flex-col gap-4 rounded-xl border border-white/8 bg-[#161920] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#101216]">
                        {plugin.icon ? (
                          <img
                            src={resolveMediaUrl(plugin.icon)}
                            alt={plugin.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Puzzle className="h-6 w-6 text-[#38bdf8]" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-sm font-bold text-white">
                            {plugin.name}
                          </h2>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-gray-400">
                          <span>v{plugin.version}</span>
                          {catObj && <span>{catObj.name}</span>}
                          <span>
                            Submitted{' '}
                            {new Date(plugin.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {plugin.status === 'published' && (
                        <Link
                          to={`/plugins/${encodeURIComponent(plugin.slug)}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-[#101216] px-3 py-1.5 text-xs font-medium text-gray-200 hover:border-white/25 hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View
                        </Link>
                      )}
                      <Link
                        to={`/plugins/edit/${encodeURIComponent(plugin._id)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#18a0fb]/40 bg-[#18a0fb]/15 px-3 py-1.5 text-xs font-semibold text-[#5dc1ff] hover:bg-[#18a0fb]/25"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </div>
                  </article>
                );
              })}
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
      </div>
    </AppShell>
  );
};
