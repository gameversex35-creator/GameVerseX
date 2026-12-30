import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  FileX2,
  Loader2,
  Puzzle,
  RefreshCw,
  Search,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { PluginModerationSection } from '../../components/admin/PluginModerationSection';
import { ApiError, resolveMediaUrl } from '../../config/api';
import {
  fetchAdminMapGuides,
  fetchAdminOverview,
  fetchAdminUsers,
  moderateMapGuide,
  updateAdminUserRole,
} from '../../services/adminApi';
import {
  USER_ROLE_OPTIONS,
  type AdminGuideItem,
  type AdminOverviewStats,
  type AdminUserRecord,
  type UserRole,
} from '../../types/admin';

type GuideFilterStatus = 'pending' | 'published' | 'rejected' | 'all';
type AdminTab = 'dashboard' | 'plugins';

export const AdminDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [pluginRefreshSignal, setPluginRefreshSignal] = useState(0);
  const [overview, setOverview] = useState<AdminOverviewStats | null>(null);
  const [guides, setGuides] = useState<AdminGuideItem[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);

  const [guideStatus, setGuideStatus] = useState<GuideFilterStatus>('pending');
  const [guideSearch, setGuideSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [busyGuideId, setBusyGuideId] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [previewGuide, setPreviewGuide] = useState<AdminGuideItem | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewRes, guidesRes, usersRes] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminMapGuides(guideStatus, 1, guideSearch),
        fetchAdminUsers(1, userSearch),
      ]);
      setOverview(overviewRes.data);
      setGuides(guidesRes.data ?? []);
      setUsers(usersRes.data ?? []);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load admin dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, [guideStatus, guideSearch, userSearch]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleModerate = async (
    guideId: string,
    status: 'published' | 'rejected'
  ) => {
    setBusyGuideId(guideId);
    setActionBanner(null);
    try {
      const res = await moderateMapGuide(guideId, status);
      setActionBanner({
        type: 'success',
        message: res.message || `Guide marked as ${status}.`,
      });
      if (previewGuide?._id === guideId) {
        setPreviewGuide(null);
      }
      await loadAll();
    } catch (err) {
      setActionBanner({
        type: 'error',
        message:
          err instanceof ApiError ? err.message : 'Unable to update guide status.',
      });
    } finally {
      setBusyGuideId(null);
    }
  };

  const handleRoleChange = async (userId: string, nextRole: UserRole) => {
    setBusyUserId(userId);
    setActionBanner(null);
    try {
      const res = await updateAdminUserRole(userId, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? res.data : u))
      );
      setActionBanner({
        type: 'success',
        message: res.message || `Updated role to ${nextRole}.`,
      });
    } catch (err) {
      setActionBanner({
        type: 'error',
        message:
          err instanceof ApiError ? err.message : 'Unable to update user role.',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const statCards = [
    {
      label: 'Total Users',
      value: overview?.totalUsers ?? 0,
      icon: Users,
      tone: 'text-[#38bdf8]',
    },
    {
      label: 'Total Guides',
      value: overview?.totalGuides ?? 0,
      icon: BookOpen,
      tone: 'text-gray-200',
    },
    {
      label: 'Pending Guides',
      value: overview?.pendingGuides ?? 0,
      icon: Clock,
      tone: 'text-amber-400',
    },
    {
      label: 'Published Guides',
      value: overview?.publishedGuides ?? 0,
      icon: FileCheck2,
      tone: 'text-emerald-400',
    },
    {
      label: 'Rejected Guides',
      value: overview?.rejectedGuides ?? 0,
      icon: FileX2,
      tone: 'text-rose-400',
    },
  ];

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#18a0fb]/15 text-[#38bdf8]">
              <Shield className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white">
                Admin Dashboard
              </h1>
              <p className="text-xs text-gray-400">
                Moderate Maps &amp; Locations submissions and manage GameVerseX
                user roles.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              void loadAll();
              setPluginRefreshSignal((n) => n + 1);
            }}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#171a20] px-3.5 py-2 text-xs font-semibold text-gray-200 transition hover:bg-white/8 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Admin Section Tabs */}
        <div
          className="flex flex-wrap items-center gap-2 border-b border-white/8 pb-3"
          role="tablist"
          aria-label="Admin Dashboard Sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'dashboard'
                ? 'border-[#18a0fb] bg-[#18a0fb]/15 text-white'
                : 'border-white/10 bg-[#171a20] text-gray-300 hover:bg-white/8 hover:text-white'
            }`}
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Overview, Guides &amp; Users</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'plugins'}
            onClick={() => setActiveTab('plugins')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'plugins'
                ? 'border-[#18a0fb] bg-[#18a0fb]/15 text-white'
                : 'border-white/10 bg-[#171a20] text-gray-300 hover:bg-white/8 hover:text-white'
            }`}
          >
            <Puzzle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Plugin Moderation</span>
            {(overview?.pendingPlugins ?? 0) > 0 && (
              <span className="rounded-full bg-amber-500/20 px-1.5 py-0 text-[10px] font-bold text-amber-300">
                {overview?.pendingPlugins}
              </span>
            )}
          </button>
        </div>

        {actionBanner && (
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              actionBanner.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
            }`}
          >
            <span>{actionBanner.message}</span>
            <button
              type="button"
              onClick={() => setActionBanner(null)}
              className="text-[11px] font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {activeTab === 'plugins' ? (
          <PluginModerationSection
            refreshSignal={pluginRefreshSignal}
            onStatusChanged={() => void loadAll()}
          />
        ) : (
        <>
        {/* 1. Overview Section */}
        <section aria-labelledby="admin-overview-heading">
          <h2
            id="admin-overview-heading"
            className="mb-3 text-sm font-bold text-white"
          >
            Overview
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-xl border border-white/8 bg-[#161920] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-gray-400">
                      {card.label}
                    </span>
                    <Icon className={`h-4 w-4 ${card.tone}`} aria-hidden="true" />
                  </div>
                  <div className="mt-2 text-2xl font-bold text-white">
                    {loading && !overview ? '—' : card.value}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. Guide Management Section */}
        <section
          aria-labelledby="admin-guides-heading"
          className="rounded-2xl border border-white/8 bg-[#161920] p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="admin-guides-heading"
                className="text-sm sm:text-base font-bold text-white"
              >
                Guide Management — Maps &amp; Locations
              </h2>
              <p className="mt-0.5 text-xs text-gray-400">
                Review submissions before they appear publicly in Maps &amp;
                Locations.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['pending', 'published', 'rejected', 'all'] as const).map(
                (status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setGuideStatus(status)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                      guideStatus === status
                        ? 'bg-[#18a0fb] text-white'
                        : 'border border-white/10 bg-[#101216] text-gray-300 hover:bg-white/8'
                    }`}
                  >
                    {status}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={guideSearch}
              onChange={(e) => setGuideSearch(e.target.value)}
              placeholder="Filter map guides by title or description..."
              className="w-full rounded-lg border border-white/10 bg-[#101216] py-1.5 pl-8 pr-3 text-xs text-gray-200 placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {loading ? (
              <div className="flex items-center gap-2 py-6 text-xs text-gray-400">
                <Loader2 className="h-4 w-4 animate-spin text-[#18a0fb]" />
                <span>Loading map guide submissions...</span>
              </div>
            ) : guides.length === 0 ? (
              <div className="rounded-xl border border-white/8 bg-[#101216] p-6 text-center text-xs text-gray-400">
                No {guideStatus === 'all' ? '' : guideStatus} map guides found.
              </div>
            ) : (
              guides.map((guide) => (
                <article
                  key={guide._id}
                  className="flex flex-col gap-3 rounded-xl border border-white/8 bg-[#101216] p-3.5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start">
                    <img
                      src={resolveMediaUrl(guide.image)}
                      alt={guide.title}
                      className="h-24 w-full shrink-0 rounded-lg border border-white/10 object-cover sm:w-36"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            guide.status === 'published'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : guide.status === 'rejected'
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {guide.status}
                        </span>
                        <span className="text-[11px] font-medium text-[#38bdf8]">
                          {guide.game?.name ?? 'Unknown Game'}
                        </span>
                        <span className="text-[11px] text-gray-500">
                          · {new Date(guide.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <h3 className="mt-1 truncate text-sm font-bold text-white">
                        {guide.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-gray-400">
                        Author:{' '}
                        <span className="text-gray-200">
                          {guide.author?.displayName ||
                            guide.author?.username ||
                            'Unknown'}
                        </span>
                        {guide.author?.username
                          ? ` (@${guide.author.username})`
                          : ''}
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-xs text-gray-300">
                        {guide.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewGuide(guide)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#191d24] px-3 py-1.5 text-xs font-medium text-gray-200 transition hover:bg-white/10"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                    {guide.status !== 'published' && (
                      <button
                        type="button"
                        disabled={busyGuideId === guide._id}
                        onClick={() =>
                          void handleModerate(guide._id, 'published')
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Publish</span>
                      </button>
                    )}
                    {guide.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={busyGuideId === guide._id}
                        onClick={() =>
                          void handleModerate(guide._id, 'rejected')
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600/90 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50"
                      >
                        <FileX2 className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        {/* 3. User Management Section */}
        <section
          aria-labelledby="admin-users-heading"
          className="rounded-2xl border border-white/8 bg-[#161920] p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="admin-users-heading"
                className="text-sm sm:text-base font-bold text-white"
              >
                User Management
              </h2>
              <p className="mt-0.5 text-xs text-gray-400">
                Manage website user roles. Demoting the last remaining
                administrator is blocked.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name or email..."
                className="w-full rounded-lg border border-white/10 bg-[#101216] py-1.5 pl-8 pr-3 text-xs text-gray-200 placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/8 text-[11px] uppercase tracking-wider text-gray-400">
                  <th className="py-2.5 pr-4">User</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Registered</th>
                  <th className="py-2.5">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-white/3">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-white">
                        {u.displayName || u.username}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        @{u.username}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-gray-300">{u.email}</td>
                    <td className="py-3 pr-4 text-gray-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3">
                      <select
                        aria-label={`Role for ${u.username}`}
                        value={u.role}
                        disabled={busyUserId === u._id}
                        onChange={(e) =>
                          void handleRoleChange(
                            u._id,
                            e.target.value as UserRole
                          )
                        }
                        className="rounded-lg border border-white/15 bg-[#101216] px-2.5 py-1.5 text-xs font-medium text-white focus:border-[#18a0fb] focus:outline-none disabled:opacity-50"
                      >
                        {USER_ROLE_OPTIONS.map((roleOpt) => (
                          <option key={roleOpt} value={roleOpt}>
                            {roleOpt}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        </>
        )}
      </div>

      {/* Preview Modal */}
      {previewGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-guide-title"
        >
          <div className="gvx-scrollbar max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/12 bg-[#161920] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-white/8 pb-3">
              <div>
                <span className="text-[11px] font-semibold text-[#38bdf8]">
                  {previewGuide.game?.name ?? 'Unknown Game'}
                </span>
                <h3
                  id="preview-guide-title"
                  className="mt-0.5 text-base font-bold text-white"
                >
                  {previewGuide.title}
                </h3>
                <p className="mt-0.5 text-xs text-gray-400">
                  By {previewGuide.author?.displayName || previewGuide.author?.username} ·{' '}
                  {new Date(previewGuide.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewGuide(null)}
                className="rounded-md p-1.5 text-gray-400 hover:bg-white/10 hover:text-white"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#0d0f12]">
              <img
                src={resolveMediaUrl(previewGuide.image)}
                alt={previewGuide.title}
                className="max-h-80 w-full object-contain"
              />
            </div>

            <div className="mt-4 whitespace-pre-line text-xs sm:text-sm leading-relaxed text-gray-200">
              {previewGuide.description}
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 border-t border-white/8 pt-3.5">
              <button
                type="button"
                onClick={() => setPreviewGuide(null)}
                className="rounded-lg border border-white/15 px-3.5 py-1.5 text-xs font-medium text-gray-300 hover:bg-white/5"
              >
                Close
              </button>
              {previewGuide.status !== 'rejected' && (
                <button
                  type="button"
                  disabled={busyGuideId === previewGuide._id}
                  onClick={() =>
                    void handleModerate(previewGuide._id, 'rejected')
                  }
                  className="rounded-lg bg-rose-600/90 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                >
                  Reject
                </button>
              )}
              {previewGuide.status !== 'published' && (
                <button
                  type="button"
                  disabled={busyGuideId === previewGuide._id}
                  onClick={() =>
                    void handleModerate(previewGuide._id, 'published')
                  }
                  className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  Publish
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
