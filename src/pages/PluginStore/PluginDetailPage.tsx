import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Cpu,
  Download,
  Edit3,
  ExternalLink,
  Loader2,
  MessageSquare,
  Puzzle,
  RefreshCw,
  Send,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { ImageGalleryGrid } from '../../components/guides/ImageGalleryGrid';
import {
  StarRatingDisplay,
  StarRatingInput,
} from '../../components/plugins/StarRating';
import { resolveMediaUrl } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import {
  deletePluginReview,
  fetchPluginBySlug,
  fetchPluginReviews,
  submitPluginReview,
  trackPluginDownload,
  updatePluginReview,
} from '../../services/pluginsApi';
import type {
  PluginCategoryRecord,
  PluginDeveloperSummary,
  PluginPaginationMeta,
  PluginRecord,
  PluginReviewRecord,
} from '../../types/plugins';

export const PluginDetailPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  const [plugin, setPlugin] = useState<PluginRecord | null>(null);
  const [viewerReview, setViewerReview] = useState<PluginReviewRecord | null>(
    null
  );
  const [reviews, setReviews] = useState<PluginReviewRecord[]>([]);
  const [reviewsPagination, setReviewsPagination] =
    useState<PluginPaginationMeta | null>(null);
  const [reviewsPage, setReviewsPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [iconError, setIconError] = useState(false);

  // Download state
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  // Review form state
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [editingReview, setEditingReview] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewDeleting, setReviewDeleting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);

  const loadPlugin = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    setIconError(false);
    try {
      const [detailRes, reviewsRes] = await Promise.all([
        fetchPluginBySlug(slug),
        fetchPluginReviews(slug, 1, 20),
      ]);
      setPlugin(detailRes.data);
      setViewerReview(detailRes.viewerReview ?? null);
      setReviews(reviewsRes.data ?? []);
      setReviewsPagination(reviewsRes.pagination ?? null);
      setReviewsPage(1);

      if (detailRes.viewerReview) {
        setRating(detailRes.viewerReview.rating);
        setComment(detailRes.viewerReview.comment ?? '');
      } else {
        setRating(0);
        setComment('');
      }
      setEditingReview(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load plugin details.'
      );
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadPlugin();
  }, [loadPlugin]);

  const loadMoreReviews = async (nextPage: number) => {
    if (!slug) return;
    try {
      const res = await fetchPluginReviews(slug, nextPage, 20);
      setReviews(res.data ?? []);
      setReviewsPagination(res.pagination ?? null);
      setReviewsPage(nextPage);
    } catch {
      // keep existing reviews visible
    }
  };

  const handleDownload = async () => {
    if (!plugin) return;
    setDownloadError(null);
    setDownloadNotice(null);

    if (!plugin.downloadUrl) {
      setDownloadError('This plugin does not have a download URL configured.');
      return;
    }

    setDownloading(true);
    try {
      const res = await trackPluginDownload(plugin.slug);
      setPlugin((prev) =>
        prev ? { ...prev, downloadsCount: res.data.downloadsCount } : prev
      );
      window.open(res.data.downloadUrl, '_blank', 'noopener,noreferrer');
      setDownloadNotice(
        'Opening the developer’s configured download URL in a new tab.'
      );
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : 'Unable to process download request.'
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plugin) return;
    setReviewError(null);
    setReviewSuccess(null);

    if (!isAuthenticated) {
      setReviewError('Please sign in to submit a review.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setReviewError('Please select a star rating between 1 and 5.');
      return;
    }

    setReviewSubmitting(true);
    try {
      if (viewerReview && editingReview) {
        const res = await updatePluginReview(plugin.slug, viewerReview._id, {
          rating,
          comment: comment.trim(),
        });
        setViewerReview(res.data);
        setReviews((prev) =>
          prev.map((r) => (r._id === res.data._id ? res.data : r))
        );
        setPlugin((prev) =>
          prev
            ? {
                ...prev,
                averageRating: res.stats.averageRating,
                reviewsCount: res.stats.reviewsCount,
              }
            : prev
        );
        setEditingReview(false);
        setReviewSuccess('Your review has been updated.');
      } else {
        const res = await submitPluginReview(plugin.slug, {
          rating,
          comment: comment.trim(),
        });
        setViewerReview(res.data);
        setReviews((prev) => [res.data, ...prev]);
        setPlugin((prev) =>
          prev
            ? {
                ...prev,
                averageRating: res.stats.averageRating,
                reviewsCount: res.stats.reviewsCount,
              }
            : prev
        );
        setReviewSuccess('Thank you! Your review has been posted.');
      }
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : 'Failed to save review.'
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!plugin || !viewerReview) return;
    setReviewError(null);
    setReviewSuccess(null);
    setReviewDeleting(true);

    try {
      const res = await deletePluginReview(plugin.slug, viewerReview._id);
      const removedId = viewerReview._id;
      setViewerReview(null);
      setReviews((prev) => prev.filter((r) => r._id !== removedId));
      setRating(0);
      setComment('');
      setEditingReview(false);
      setPlugin((prev) =>
        prev
          ? {
              ...prev,
              averageRating: res.stats.averageRating,
              reviewsCount: res.stats.reviewsCount,
            }
          : prev
      );
      setReviewSuccess('Your review has been deleted.');
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : 'Failed to delete review.'
      );
    } finally {
      setReviewDeleting(false);
    }
  };

  const categoryObj =
    plugin && typeof plugin.category === 'object' && plugin.category !== null
      ? (plugin.category as PluginCategoryRecord)
      : null;

  const developerObj =
    plugin && typeof plugin.developer === 'object' && plugin.developer !== null
      ? (plugin.developer as PluginDeveloperSummary)
      : null;

  const isOwner = Boolean(
    user?._id && developerObj?._id && user._id === developerObj._id
  );

  return (
    <AppShell searchPlaceholder="Search plugins">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/plugins"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Plugin Store</span>
          </Link>

          {isOwner && plugin && (
            <Link
              to={`/plugins/edit/${encodeURIComponent(plugin._id)}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#18a0fb]/40 bg-[#18a0fb]/15 px-3.5 py-2 text-xs font-semibold text-[#5dc1ff] transition hover:bg-[#18a0fb]/25"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit Plugin</span>
            </Link>
          )}
        </div>

        {loading && (
          <div className="space-y-4">
            <div className="h-56 animate-pulse rounded-2xl border border-white/10 bg-[#161920]" />
            <div className="h-40 animate-pulse rounded-2xl border border-white/10 bg-[#161920]" />
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-xs text-rose-200">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4" />
              <span>{error}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void loadPlugin()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/15 px-3 py-1.5 font-semibold text-white hover:bg-rose-500/25"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
              <Link
                to="/plugins"
                className="rounded-lg border border-white/15 px-3 py-1.5 font-semibold text-gray-200 hover:bg-white/5"
              >
                Return to Store
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && plugin && (
          <>
            {/* Hero Header */}
            <header className="overflow-hidden rounded-2xl border border-white/10 bg-[#161920]">
              {plugin.coverImage && (
                <div className="max-h-72 w-full overflow-hidden border-b border-white/10 bg-[#0d1015]">
                  <img
                    src={resolveMediaUrl(plugin.coverImage)}
                    alt={`${plugin.name} banner`}
                    className="h-full max-h-72 w-full object-cover"
                  />
                </div>
              )}

              <div className="flex flex-col gap-5 p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/12 bg-[#101216]">
                      {plugin.icon && !iconError ? (
                        <img
                          src={resolveMediaUrl(plugin.icon)}
                          alt={`${plugin.name} icon`}
                          onError={() => setIconError(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Puzzle className="h-8 w-8 text-[#38bdf8]" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl sm:text-2xl font-bold text-white">
                          {plugin.name}
                        </h1>
                        {categoryObj && (
                          <span className="rounded-md border border-[#18a0fb]/30 bg-[#18a0fb]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#5dc1ff]">
                            {categoryObj.name}
                          </span>
                        )}
                      </div>

                      {plugin.shortDescription && (
                        <p className="mt-1.5 text-sm text-gray-300">
                          {plugin.shortDescription}
                        </p>
                      )}

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-400">
                        <span className="font-medium text-gray-200">
                          Version {plugin.version}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Download className="h-3.5 w-3.5 text-[#38bdf8]" />
                          {plugin.downloadsCount}{' '}
                          {plugin.downloadsCount === 1
                            ? 'download'
                            : 'downloads'}
                        </span>
                        {plugin.reviewsCount > 0 ? (
                          <span className="inline-flex items-center gap-1.5 text-amber-300">
                            <StarRatingDisplay rating={plugin.averageRating} />
                            <span className="font-semibold">
                              {plugin.averageRating.toFixed(1)}
                            </span>
                            <span className="text-gray-400">
                              ({plugin.reviewsCount}{' '}
                              {plugin.reviewsCount === 1 ? 'review' : 'reviews'}
                              )
                            </span>
                          </span>
                        ) : (
                          <span className="text-gray-500">No ratings yet</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Download Action */}
                  <div className="flex shrink-0 flex-col items-stretch gap-1.5 sm:items-end">
                    <button
                      type="button"
                      disabled={downloading || !plugin.downloadUrl}
                      onClick={() => void handleDownload()}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#18a0fb] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#35b2ff] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {downloading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Preparing...</span>
                        </>
                      ) : (
                        <>
                          <ExternalLink className="h-4 w-4" />
                          <span>
                            {plugin.downloadUrl
                              ? 'Download Plugin'
                              : 'No Download URL'}
                          </span>
                        </>
                      )}
                    </button>
                    {plugin.downloadUrl && (
                      <p className="text-[10px] text-gray-500 sm:text-right">
                        Opens the developer’s external download link.
                      </p>
                    )}
                  </div>
                </div>

                {downloadError && (
                  <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {downloadError}
                  </p>
                )}
                {downloadNotice && (
                  <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                    {downloadNotice}
                  </p>
                )}

                {/* Developer Info Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-gray-400">
                  <div className="flex items-center gap-2.5">
                    {developerObj?.profileImage ? (
                      <img
                        src={resolveMediaUrl(developerObj.profileImage)}
                        alt={developerObj.displayName}
                        className="h-8 w-8 rounded-full border border-white/15 object-cover"
                      />
                    ) : (
                      <UserCircle2 className="h-8 w-8 text-gray-500" />
                    )}
                    <div>
                      <p className="font-semibold text-gray-200">
                        {developerObj?.displayName ||
                          developerObj?.username ||
                          'Developer'}
                      </p>
                      {developerObj?.bio && (
                        <p className="line-clamp-1 text-[11px] text-gray-400">
                          {developerObj.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      Published {new Date(plugin.createdAt).toLocaleDateString()}
                    </span>
                  </span>
                </div>
              </div>
            </header>

            {/* Full Description */}
            <section className="rounded-2xl border border-white/10 bg-[#161920] p-5 sm:p-6">
              <h2 className="text-sm sm:text-base font-bold text-white">
                About This Plugin
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-300">
                {plugin.description}
              </p>
            </section>

            {/* System Requirements */}
            {plugin.systemRequirements && (
              <section className="rounded-2xl border border-white/10 bg-[#161920] p-5 sm:p-6">
                <h2 className="flex items-center gap-2 text-sm sm:text-base font-bold text-white">
                  <Cpu className="h-4 w-4 text-[#18a0fb]" />
                  <span>System Requirements</span>
                </h2>
                <p className="mt-3 whitespace-pre-line text-xs sm:text-sm leading-relaxed text-gray-300">
                  {plugin.systemRequirements}
                </p>
              </section>
            )}

            {/* Screenshots Gallery */}
            {plugin.screenshots && plugin.screenshots.length > 0 && (
              <section className="rounded-2xl border border-white/10 bg-[#161920] p-5 sm:p-6">
                <h2 className="mb-3 text-sm sm:text-base font-bold text-white">
                  Screenshots ({plugin.screenshots.length})
                </h2>
                <ImageGalleryGrid
                  images={plugin.screenshots}
                  altPrefix={`${plugin.name} screenshot`}
                />
              </section>
            )}

            {/* Ratings & Reviews */}
            <section
              id="reviews"
              className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-[#161920] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-sm sm:text-base font-bold text-white">
                  <MessageSquare className="h-4 w-4 text-[#18a0fb]" />
                  <span>Ratings & Reviews ({plugin.reviewsCount})</span>
                </h2>

                {plugin.reviewsCount > 0 && (
                  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#111318] px-3 py-1.5">
                    <StarRatingDisplay
                      rating={plugin.averageRating}
                      size="md"
                    />
                    <span className="text-sm font-bold text-white">
                      {plugin.averageRating.toFixed(1)}
                    </span>
                    <span className="text-xs text-gray-400">/ 5</span>
                  </div>
                )}
              </div>

              {reviewError && (
                <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                  {reviewError}
                </div>
              )}
              {reviewSuccess && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                  {reviewSuccess}
                </div>
              )}

              {/* Authenticated Review Form or Existing Viewer Review */}
              {!isAuthenticated ? (
                <div className="rounded-xl border border-white/10 bg-[#111318] p-4 text-xs text-gray-300">
                  <span>Want to rate or review this plugin?</span>{' '}
                  <Link
                    to="/signin"
                    state={{ from: location }}
                    className="font-semibold text-[#38bdf8] hover:underline"
                  >
                    Sign in to leave a review
                  </Link>
                </div>
              ) : viewerReview && !editingReview ? (
                <div className="rounded-xl border border-[#18a0fb]/30 bg-[#18a0fb]/8 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">
                        Your Review
                      </span>
                      <StarRatingDisplay rating={viewerReview.rating} />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRating(viewerReview.rating);
                          setComment(viewerReview.comment ?? '');
                          setEditingReview(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#161920] px-2.5 py-1 text-[11px] font-semibold text-gray-200 hover:bg-white/10"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={reviewDeleting}
                        onClick={() => void handleDeleteReview()}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        {reviewDeleting ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                  {viewerReview.comment && (
                    <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-gray-200">
                      {viewerReview.comment}
                    </p>
                  )}
                </div>
              ) : (
                <form
                  onSubmit={(e) => void handleSubmitReview(e)}
                  className="space-y-3 rounded-xl border border-white/10 bg-[#111318] p-4"
                >
                  <div>
                    <span className="mb-1.5 block text-xs font-semibold text-gray-200">
                      {editingReview ? 'Update Your Rating' : 'Your Rating'}{' '}
                      <span className="text-rose-400">*</span>
                    </span>
                    <StarRatingInput
                      value={rating}
                      onChange={setRating}
                      disabled={reviewSubmitting}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="plugin-review-comment"
                      className="mb-1.5 block text-xs font-semibold text-gray-200"
                    >
                      Review (optional)
                    </label>
                    <textarea
                      id="plugin-review-comment"
                      rows={3}
                      maxLength={2000}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share how this plugin performed in your setup..."
                      disabled={reviewSubmitting}
                      className="w-full rounded-lg border border-white/10 bg-[#161920] p-3 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    {editingReview && (
                      <button
                        type="button"
                        onClick={() => setEditingReview(false)}
                        className="rounded-lg border border-white/10 px-3.5 py-2 text-xs font-medium text-gray-300 hover:bg-white/5"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {reviewSubmitting
                          ? 'Saving...'
                          : editingReview
                            ? 'Save Review'
                            : 'Submit Review'}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {/* Reviews List */}
              <div className="flex flex-col gap-3">
                {reviews.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No reviews yet. Be the first to review this plugin!
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <article
                      key={rev._id}
                      className="rounded-xl border border-white/8 bg-[#111318] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          {rev.user?.profileImage ? (
                            <img
                              src={resolveMediaUrl(rev.user.profileImage)}
                              alt={rev.user.displayName}
                              className="h-7 w-7 rounded-full object-cover"
                            />
                          ) : (
                            <UserCircle2 className="h-7 w-7 text-gray-500" />
                          )}
                          <div>
                            <div className="text-xs font-semibold text-gray-200">
                              {rev.user?.displayName ||
                                rev.user?.username ||
                                'User'}
                            </div>
                            <StarRatingDisplay rating={rev.rating} />
                          </div>
                        </div>

                        <span className="text-[11px] text-gray-500">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {rev.comment && (
                        <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-gray-300">
                          {rev.comment}
                        </p>
                      )}
                    </article>
                  ))
                )}

                {reviewsPagination && reviewsPagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <button
                      type="button"
                      disabled={reviewsPage <= 1}
                      onClick={() => void loadMoreReviews(reviewsPage - 1)}
                      className="rounded-md border border-white/12 bg-[#111318] px-3 py-1.5 text-xs text-gray-200 disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-gray-400">
                      Page {reviewsPagination.page} of{' '}
                      {reviewsPagination.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={reviewsPage >= reviewsPagination.totalPages}
                      onClick={() => void loadMoreReviews(reviewsPage + 1)}
                      className="rounded-md border border-white/12 bg-[#111318] px-3 py-1.5 text-xs text-gray-200 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
};
