import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Eye,
  Loader2,
  Puzzle,
  RefreshCw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { ImageGalleryGrid } from '../guides/ImageGalleryGrid';
import { ApiError, resolveMediaUrl } from '../../config/api';
import { fetchAdminPlugins, moderatePlugin } from '../../services/adminApi';
import type {
  AdminPluginFilterStatus,
  AdminPluginItem,
} from '../../types/admin';
import type { PaginationMeta } from '../../types/maps';

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  pending: {
    label: 'Pending',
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

function isSafeExternalUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

interface PluginModerationSectionProps {
  onStatusChanged?: () => void;
  refreshSignal?: number;
}

export const PluginModerationSection: React.FC<PluginModerationSectionProps> = ({
  onStatusChanged,
  refreshSignal = 0,
}) => {
  const [statusFilter, setStatusFilter] =
    useState<AdminPluginFilterStatus>('pending');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [plugins, setPlugins] = useState<AdminPluginItem[]>([]);
  const [counts, setCounts] = useState({
    pending: 0,
    published: 0,
    rejected: 0,
  });
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [busyPluginId, setBusyPluginId] = useState<string | null>(null);
  const [previewPlugin, setPreviewPlugin] = useState<AdminPluginItem | null>(
    null
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadPlugins = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminPlugins(statusFilter, page, debouncedSearch);
      setPlugins(res.data ?? []);
      setCounts(res.counts ?? { pending: 0, published: 0, rejected: 0 });
      setPagination(res.pagination ?? null);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load plugin submissions for moderation.'
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, debouncedSearch]);

  useEffect(() => {
    void loadPlugins();
  }, [loadPlugins, refreshSignal]);

  const handleModerate = async (
    pluginId: string,
    nextStatus: 'published' | 'rejected'
  ) => {
    setBusyPluginId(pluginId);
    setBanner(null);
    try {
      const res = await moderatePlugin(pluginId, nextStatus);
      setBanner({
        type: 'success',
        message:
          res.message ||
          `Plugin ${nextStatus === 'published' ? 'approved and published' : 'rejected'}.`,
      });
      if (previewPlugin?._id === pluginId) {
        setPreviewPlugin(null);
      }
      await loadPlugins();
      onStatusChanged?.();
    } catch (err) {
      setBanner({
        type: 'error',
        message:
          err instanceof ApiError
            ? err.message
            : 'Unable to update plugin moderation status.',
      });
    } finally {
      setBusyPluginId(null);
    }
  };

  return (
    <section
      aria-labelledby="admin-plugins-heading"
      className="rounded-2xl border border-white/8 bg-[#161920] p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="admin-plugins-heading"
            className="text-sm sm:text-base font-bold text-white"
          >
            Plugin Moderation
          </h2>
          <p className="mt-0.5 text-xs text-gray-400">
            Inspect submitted plugins before approving them to appear publicly
            in the Plugin Store.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['pending', 'published', 'rejected'] as const).map((status) => {
            const active = statusFilter === status;
            const countVal = counts[status];
            return (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                  active
                    ? 'bg-[#18a0fb] text-white'
                    : 'border border-white/10 bg-[#101216] text-gray-300 hover:bg-white/8'
                }`}
              >
                <span>{status}</span>
                <span
                  className={`rounded-full px-1.5 py-0 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-white/8 text-gray-400'
                  }`}
                >
                  {countVal}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Filter plugins by name, description, or version..."
            className="w-full rounded-lg border border-white/10 bg-[#101216] py-1.5 pl-8 pr-3 text-xs text-gray-200 placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => void loadPlugins()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#101216] px-3 py-1.5 text-xs font-semibold text-gray-200 hover:bg-white/8 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {banner && (
        <div
          className={`mt-3 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
            banner.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
          }`}
        >
          <span>{banner.message}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-[11px] font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3">
        {loading ? (
          <div className="flex items-center gap-2 py-8 text-xs text-gray-400">
            <Loader2 className="h-4 w-4 animate-spin text-[#18a0fb]" />
            <span>Loading {statusFilter} plugin submissions...</span>
          </div>
        ) : plugins.length === 0 ? (
          <div className="rounded-xl border border-white/8 bg-[#101216] p-8 text-center text-xs text-gray-400">
            No {statusFilter} plugin submissions found.
          </div>
        ) : (
          plugins.map((plugin) => {
            const badge = STATUS_BADGE[plugin.status] ?? STATUS_BADGE.pending;
            const busy = busyPluginId === plugin._id;

            return (
              <article
                key={plugin._id}
                className="flex flex-col gap-4 rounded-xl border border-white/8 bg-[#101216] p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#161920]">
                    {plugin.icon ? (
                      <img
                        src={resolveMediaUrl(plugin.icon)}
                        alt={`${plugin.name} icon`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Puzzle className="h-6 w-6 text-[#38bdf8]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-white">
                        {plugin.name}
                      </h3>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-gray-400">
                      <span>
                        Developer:{' '}
                        <strong className="font-medium text-gray-200">
                          {plugin.developer?.displayName ||
                            plugin.developer?.username ||
                            'Unknown'}
                        </strong>
                      </span>
                      <span>
                        Category:{' '}
                        <strong className="font-medium text-gray-200">
                          {plugin.category?.name ?? 'Uncategorized'}
                        </strong>
                      </span>
                      <span>
                        Version:{' '}
                        <strong className="font-medium text-gray-200">
                          v{plugin.version}
                        </strong>
                      </span>
                      <span>
                        Submitted:{' '}
                        {new Date(plugin.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {(plugin.shortDescription || plugin.description) && (
                      <p className="mt-1.5 line-clamp-2 text-xs text-gray-400">
                        {plugin.shortDescription || plugin.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewPlugin(plugin)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#161920] px-3 py-1.5 text-xs font-medium text-gray-200 transition hover:bg-white/10 hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </button>

                  {plugin.status !== 'published' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleModerate(plugin._id, 'published')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      <span>Approve</span>
                    </button>
                  )}

                  {plugin.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleModerate(plugin._id, 'rejected')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600/90 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      <span>Reject</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-md border border-white/12 bg-[#101216] px-3 py-1.5 text-xs text-gray-200 disabled:opacity-40"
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
            className="rounded-md border border-white/12 bg-[#101216] px-3 py-1.5 text-xs text-gray-200 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Plugin Preview Modal */}
      {previewPlugin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-plugin-title"
        >
          <div className="gvx-scrollbar max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/12 bg-[#161920] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-white/8 pb-3.5">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#0d0f12]">
                  {previewPlugin.icon ? (
                    <img
                      src={resolveMediaUrl(previewPlugin.icon)}
                      alt={previewPlugin.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Puzzle className="h-6 w-6 text-[#38bdf8]" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      id="preview-plugin-title"
                      className="text-base font-bold text-white"
                    >
                      {previewPlugin.name}
                    </h3>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                        (STATUS_BADGE[previewPlugin.status] ?? STATUS_BADGE.pending)
                          .className
                      }`}
                    >
                      {(STATUS_BADGE[previewPlugin.status] ?? STATUS_BADGE.pending)
                        .label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {previewPlugin.category?.name ?? 'Uncategorized'} · v
                    {previewPlugin.version} · By{' '}
                    {previewPlugin.developer?.displayName ||
                      previewPlugin.developer?.username}
                    {previewPlugin.developer?.email
                      ? ` (${previewPlugin.developer.email})`
                      : ''}{' '}
                    · {new Date(previewPlugin.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPlugin(null)}
                className="rounded-md p-1.5 text-gray-400 hover:bg-white/10 hover:text-white"
                aria-label="Close plugin preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {previewPlugin.coverImage && (
              <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#0d0f12]">
                <img
                  src={resolveMediaUrl(previewPlugin.coverImage)}
                  alt={`${previewPlugin.name} cover`}
                  className="max-h-72 w-full object-contain"
                />
              </div>
            )}

            {previewPlugin.shortDescription && (
              <div className="mt-4 rounded-xl border border-white/8 bg-[#101216] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Short Description
                </p>
                <p className="mt-1 text-xs text-gray-200">
                  {previewPlugin.shortDescription}
                </p>
              </div>
            )}

            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Full Description
              </p>
              <div className="mt-1.5 whitespace-pre-line text-xs sm:text-sm leading-relaxed text-gray-200">
                {previewPlugin.description}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/8 bg-[#101216] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Download URL
              </p>
              {isSafeExternalUrl(previewPlugin.downloadUrl) ? (
                <a
                  href={previewPlugin.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-medium text-[#38bdf8] hover:underline"
                >
                  <span>{previewPlugin.downloadUrl}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              ) : (
                <p className="mt-1 text-xs text-gray-500">
                  {previewPlugin.downloadUrl
                    ? 'Invalid or unsafe URL format'
                    : 'Not provided'}
                </p>
              )}
            </div>

            {previewPlugin.systemRequirements && (
              <div className="mt-4 rounded-xl border border-white/8 bg-[#101216] p-3">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  <Cpu className="h-3.5 w-3.5 text-[#38bdf8]" />
                  <span>System Requirements</span>
                </p>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-gray-200">
                  {previewPlugin.systemRequirements}
                </p>
              </div>
            )}

            {previewPlugin.screenshots &&
              previewPlugin.screenshots.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Screenshots ({previewPlugin.screenshots.length})
                  </p>
                  <ImageGalleryGrid
                    images={previewPlugin.screenshots}
                    altPrefix={`${previewPlugin.name} screenshot`}
                  />
                </div>
              )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-white/8 pt-3.5">
              <button
                type="button"
                onClick={() => setPreviewPlugin(null)}
                className="rounded-lg border border-white/15 px-3.5 py-1.5 text-xs font-medium text-gray-300 hover:bg-white/5"
              >
                Close
              </button>
              {previewPlugin.status !== 'rejected' && (
                <button
                  type="button"
                  disabled={busyPluginId === previewPlugin._id}
                  onClick={() =>
                    void handleModerate(previewPlugin._id, 'rejected')
                  }
                  className="rounded-lg bg-rose-600/90 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                >
                  Reject
                </button>
              )}
              {previewPlugin.status !== 'published' && (
                <button
                  type="button"
                  disabled={busyPluginId === previewPlugin._id}
                  onClick={() =>
                    void handleModerate(previewPlugin._id, 'published')
                  }
                  className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  Approve &amp; Publish
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
