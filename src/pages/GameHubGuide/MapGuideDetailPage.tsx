import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calendar,
  Eye,
  Lock,
  MessageSquare,
  RefreshCw,
  Send,
  ThumbsUp,
  UserCircle2,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { ApiError, resolveMediaUrl } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import {
  bookmarkMapGuide,
  fetchMapGuideComments,
  fetchPublishedMapGuideById,
  likeMapGuide,
  postMapGuideComment,
  removeMapGuideBookmark,
  unlikeMapGuide,
} from '../../services/mapsApi';
import type {
  ApiGameSummary,
  MapGuideComment,
  MapGuideRecord,
} from '../../types/maps';

export const MapGuideDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const [guide, setGuide] = useState<MapGuideRecord | null>(null);
  const [comments, setComments] = useState<MapGuideComment[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [guideRes, commentsRes] = await Promise.all([
        fetchPublishedMapGuideById(id),
        fetchMapGuideComments(id).catch(() => ({
          ok: false,
          data: [] as MapGuideComment[],
        })),
      ]);
      setGuide(guideRes.data);
      setLiked(Boolean(guideRes.data.viewerHasLiked));
      setBookmarked(Boolean(guideRes.data.viewerHasBookmarked));
      setComments(commentsRes.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load published map guide details.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleToggleLike = async () => {
    if (!guide) return;
    setActionMessage(null);
    if (!isAuthenticated) {
      setActionMessage('Please sign in to like this map guide.');
      return;
    }

    try {
      if (liked) {
        const res = await unlikeMapGuide(guide._id);
        setLiked(false);
        setGuide({ ...guide, likesCount: res.likesCount });
      } else {
        const res = await likeMapGuide(guide._id);
        setLiked(true);
        setGuide({ ...guide, likesCount: res.data.likesCount });
      }
    } catch (err) {
      setActionMessage(
        err instanceof ApiError
          ? err.message
          : 'Unable to update like status.'
      );
    }
  };

  const handleToggleBookmark = async () => {
    if (!guide) return;
    setActionMessage(null);
    if (!isAuthenticated) {
      setActionMessage('Please sign in to bookmark this map guide.');
      return;
    }

    try {
      if (bookmarked) {
        await removeMapGuideBookmark(guide._id);
        setBookmarked(false);
      } else {
        await bookmarkMapGuide(guide._id);
        setBookmarked(true);
      }
    } catch (err) {
      setActionMessage(
        err instanceof ApiError
          ? err.message
          : 'Unable to update bookmark status.'
      );
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guide) return;
    setActionMessage(null);

    if (!isAuthenticated) {
      setActionMessage('Please sign in to post a comment.');
      return;
    }

    if (commentText.trim().length < 2) {
      setActionMessage('Comment must be at least 2 characters.');
      return;
    }

    setPostingComment(true);
    try {
      const res = await postMapGuideComment(guide._id, commentText.trim());
      setComments((prev) => [res.data, ...prev]);
      setGuide({ ...guide, commentsCount: guide.commentsCount + 1 });
      setCommentText('');
    } catch (err) {
      setActionMessage(
        err instanceof ApiError ? err.message : 'Unable to post comment.'
      );
    } finally {
      setPostingComment(false);
    }
  };

  const gameObj =
    guide && typeof guide.game === 'object'
      ? (guide.game as ApiGameSummary)
      : null;

  return (
    <AppShell searchPlaceholder="Search guides">
      <div className="flex flex-col gap-5">
        {loading && (
          <div className="animate-pulse space-y-4">
            <div className="h-5 w-48 rounded bg-white/8" />
            <div className="aspect-[16/8] w-full rounded-2xl bg-white/8" />
            <div className="h-6 w-2/3 rounded bg-white/8" />
            <div className="h-28 w-full rounded-xl bg-white/6" />
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/25 bg-[#171a20] p-8 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-400" />
            <h1 className="mt-3 text-sm font-semibold text-white">
              Unable to Load Map Guide
            </h1>
            <p className="mt-1 max-w-md text-xs text-gray-400">{error}</p>
            <div className="mt-4 flex items-center gap-2">
              <Link
                to="/guides/maps"
                className="rounded-lg border border-white/15 bg-transparent px-3.5 py-1.5 text-xs font-medium text-gray-300 hover:bg-white/5"
              >
                Back to Maps
              </Link>
              <button
                type="button"
                onClick={() => void loadDetail()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#35b2ff]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        )}

        {!loading && !error && guide && (
          <>
            {/* Breadcrumb */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
              <Link to="/guides" className="hover:text-white">
                Game Guide Hub
              </Link>
              <span>/</span>
              <Link to="/guides/maps" className="hover:text-white">
                Maps &amp; Locations
              </Link>
              {gameObj && (
                <>
                  <span>/</span>
                  <Link
                    to={`/guides/maps/game/${encodeURIComponent(gameObj.slug)}`}
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{gameObj.name}</span>
                  </Link>
                </>
              )}
            </div>

            {/* Full-size Map Image */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f12]">
              <img
                src={resolveMediaUrl(guide.image)}
                alt={guide.title}
                className="block max-h-[540px] w-full object-contain bg-[#0b0d10]"
              />
            </div>

            {/* Title, Meta & Interaction Buttons */}
            <div className="rounded-2xl border border-white/8 bg-[#171a20] p-4 sm:p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  {gameObj && (
                    <span className="inline-block rounded-full bg-[#18a0fb]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#38bdf8]">
                      {gameObj.name}
                    </span>
                  )}
                  <h1 className="mt-2 text-xl sm:text-2xl font-bold text-white">
                    {guide.title}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-gray-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {new Date(guide.createdAt).toLocaleDateString()}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{guide.views} views</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleToggleLike()}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                      liked
                        ? 'border-[#18a0fb] bg-[#18a0fb]/20 text-[#38bdf8]'
                        : 'border-white/15 bg-[#1e222a] text-gray-200 hover:border-white/30'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>{liked ? 'Liked' : 'Like'}</span>
                    <span className="ml-0.5 rounded bg-black/30 px-1.5 py-0.5 text-[10px]">
                      {guide.likesCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleToggleBookmark()}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                      bookmarked
                        ? 'border-[#18a0fb] bg-[#18a0fb]/20 text-[#38bdf8]'
                        : 'border-white/15 bg-[#1e222a] text-gray-200 hover:border-white/30'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                  </button>
                </div>
              </div>

              {actionMessage && (
                <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-xs text-amber-200">
                  <div className="flex items-start gap-2">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span>{actionMessage}</span>
                  </div>
                  {!isAuthenticated && (
                    <Link
                      to="/signin"
                      state={{ from: location }}
                      className="shrink-0 rounded-md bg-[#18a0fb] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#35b2ff]"
                    >
                      Sign In
                    </Link>
                  )}
                </div>
              )}

              {/* Author Profile */}
              <div className="mt-4 flex items-center gap-3 border-t border-white/8 pt-4">
                {guide.author?.profileImage ? (
                  <img
                    src={resolveMediaUrl(guide.author.profileImage)}
                    alt={guide.author.displayName}
                    className="h-10 w-10 rounded-full border border-white/15 object-cover"
                  />
                ) : (
                  <UserCircle2 className="h-10 w-10 text-gray-500" />
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white">
                    {guide.author?.displayName || 'Community Author'}
                  </div>
                  <div className="text-xs text-gray-400">
                    @{guide.author?.username || 'author'}
                    {guide.author?.bio ? ` · ${guide.author.bio}` : ''}
                  </div>
                </div>
              </div>

              {/* Complete Overall Description */}
              <div className="mt-5 border-t border-white/8 pt-4">
                <h2 className="mb-2 text-sm font-bold text-white">
                  Locations &amp; Guide Details
                </h2>
                <div className="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-gray-200">
                  {guide.description}
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <section
              aria-labelledby="map-guide-comments"
              className="rounded-2xl border border-white/8 bg-[#171a20] p-4 sm:p-5"
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#38bdf8]" />
                <h2
                  id="map-guide-comments"
                  className="text-sm sm:text-base font-bold text-white"
                >
                  Comments ({guide.commentsCount})
                </h2>
              </div>

              {!isAuthenticated ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#12151b] p-3 text-xs text-gray-300">
                  <div className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>
                      Sign in to post comments, like, or bookmark this guide.
                    </span>
                  </div>
                  <Link
                    to="/signin"
                    state={{ from: location }}
                    className="rounded-md bg-[#18a0fb] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#35b2ff]"
                  >
                    Sign In
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleCommentSubmit} className="mt-4">
                  <textarea
                    rows={3}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    maxLength={2000}
                    placeholder="Share feedback or additional tips about these locations..."
                    className="w-full rounded-xl border border-white/12 bg-[#101216] p-3 text-xs sm:text-[13px] text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[11px] text-gray-500">
                      {commentText.length}/2000
                    </span>
                    <button
                      type="submit"
                      disabled={postingComment}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#35b2ff] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {postingComment ? 'Posting...' : 'Post Comment'}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-5 flex flex-col gap-3">
                {comments.length === 0 ? (
                  <p className="text-xs text-gray-500">No comments yet.</p>
                ) : (
                  comments.map((comment) => (
                    <article
                      key={comment._id}
                      className="rounded-xl border border-white/8 bg-[#12151b] p-3"
                    >
                      <div className="flex items-center gap-2">
                        {comment.user?.profileImage ? (
                          <img
                            src={resolveMediaUrl(comment.user.profileImage)}
                            alt={comment.user.displayName}
                            className="h-6 w-6 rounded-full object-cover"
                          />
                        ) : (
                          <UserCircle2 className="h-6 w-6 text-gray-500" />
                        )}
                        <span className="text-xs font-semibold text-white">
                          {comment.user?.displayName ||
                            comment.user?.username ||
                            'User'}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-2 whitespace-pre-line text-xs text-gray-300">
                        {comment.content}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
};
