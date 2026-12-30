import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calendar,
  Cpu,
  Edit3,
  MessageSquare,
  RefreshCw,
  Send,
  Settings,
  ThumbsUp,
  UserCircle2,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { ImageGalleryGrid } from '../../components/guides/ImageGalleryGrid';
import { resolveMediaUrl } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import {
  bookmarkGuide,
  fetchGuideComments,
  likeGuide,
  postGuideComment,
  removeGuideBookmark,
  unlikeGuide,
} from '../../services/guidesApi';
import { fetchStructuredGuideById } from '../../services/structuredGuidesApi';
import type { ApiGameSummary, MapGuideComment } from '../../types/maps';
import type { StructuredGuideRecord } from '../../types/structuredGuides';

export const OptimizationGuideDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  const [guide, setGuide] = useState<StructuredGuideRecord | null>(null);
  const [comments, setComments] = useState<MapGuideComment[]>([]);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [interactionError, setInteractionError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [res, commentsRes] = await Promise.all([
        fetchStructuredGuideById('optimization_guides', id),
        fetchGuideComments('optimization_guides', id).catch(() => ({
          ok: false,
          data: [] as MapGuideComment[],
        })),
      ]);
      setGuide(res.data);
      setComments(commentsRes.data ?? []);
      setLiked(Boolean(res.data.viewerHasLiked));
      setBookmarked(Boolean(res.data.viewerHasBookmarked));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load optimization guide.'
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
    setInteractionError(null);
    if (!isAuthenticated) {
      setInteractionError('Please sign in to like guides.');
      return;
    }
    try {
      if (liked) {
        const res = await unlikeGuide('optimization_guides', guide._id);
        setLiked(false);
        setGuide((prev) =>
          prev ? { ...prev, likesCount: res.likesCount } : prev
        );
      } else {
        const res = await likeGuide('optimization_guides', guide._id);
        setLiked(true);
        setGuide((prev) =>
          prev ? { ...prev, likesCount: res.data.likesCount } : prev
        );
      }
    } catch (err) {
      setInteractionError(
        err instanceof Error ? err.message : 'Unable to update like.'
      );
    }
  };

  const handleToggleBookmark = async () => {
    if (!guide) return;
    setInteractionError(null);
    if (!isAuthenticated) {
      setInteractionError('Please sign in to bookmark guides.');
      return;
    }
    try {
      if (bookmarked) {
        await removeGuideBookmark('optimization_guides', guide._id);
        setBookmarked(false);
      } else {
        await bookmarkGuide('optimization_guides', guide._id);
        setBookmarked(true);
      }
    } catch (err) {
      setInteractionError(
        err instanceof Error ? err.message : 'Unable to update bookmark.'
      );
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guide) return;
    setCommentError(null);
    if (!isAuthenticated) {
      setCommentError('Please sign in to post a comment.');
      return;
    }
    if (!commentText.trim()) {
      setCommentError('Please write a comment before submitting.');
      return;
    }
    setCommentSubmitting(true);
    try {
      const res = await postGuideComment(
        'optimization_guides',
        guide._id,
        commentText.trim()
      );
      setComments((prev) => [res.data, ...prev]);
      setGuide((prev) =>
        prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : prev
      );
      setCommentText('');
    } catch (err) {
      setCommentError(
        err instanceof Error ? err.message : 'Failed to submit comment.'
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  const isAuthor = Boolean(
    user?._id && guide?.author?._id && user._id === guide.author._id
  );
  const gameObj =
    guide && typeof guide.game === 'object' && guide.game
      ? (guide.game as ApiGameSummary)
      : null;
  const coverImage = guide?.coverImage || guide?.image || '';
  const sections = guide?.sections ?? [];
  const hw = guide?.hardwareRequirements;
  const hasHardware = Boolean(hw?.cpu || hw?.gpu || hw?.ram || hw?.targetFps);

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
            <Link
              to={
                gameObj?.slug
                  ? `/guides/optimization/game/${gameObj.slug}`
                  : '/guides/optimization'
              }
              className="inline-flex items-center gap-1.5 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {gameObj?.name
                  ? `Back to ${gameObj.name}`
                  : 'Back to Settings & Optimization'}
              </span>
            </Link>
          </div>

          {isAuthor && guide && (
            <Link
              to={`/guides/optimization/edit/${guide._id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#18a0fb]/40 bg-[#18a0fb]/15 px-3.5 py-2 text-xs font-semibold text-[#5dc1ff] transition hover:bg-[#18a0fb]/25"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit Guide</span>
            </Link>
          )}
        </div>

        {loading && (
          <div className="flex flex-col gap-4">
            <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-[#161920]" />
            <div className="h-36 animate-pulse rounded-2xl border border-white/10 bg-[#161920]" />
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-xs text-red-200">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadDetail()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-500/15 px-3 py-1.5 font-semibold text-white transition hover:bg-red-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {!loading && !error && guide && (
          <>
            {/* Header & Cover */}
            <header className="overflow-hidden rounded-2xl border border-white/10 bg-[#161920]">
              {coverImage && (
                <div className="max-h-96 w-full overflow-hidden border-b border-white/10 bg-[#0d1015]">
                  <img
                    src={resolveMediaUrl(coverImage)}
                    alt={guide.title}
                    className="h-full max-h-96 w-full object-cover"
                  />
                </div>
              )}

              <div className="flex flex-col gap-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-[#18a0fb]/15 px-2.5 py-1 text-[11px] font-semibold text-[#5dc1ff]">
                    <Settings className="h-3.5 w-3.5" />
                    <span>
                      {gameObj?.name ?? 'Settings & Optimization'}
                    </span>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleLike}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        liked
                          ? 'border-[#18a0fb]/60 bg-[#18a0fb]/20 text-white'
                          : 'border-white/10 bg-[#111318] text-gray-300 hover:border-white/25'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>{guide.likesCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleBookmark}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        bookmarked
                          ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                          : 'border-white/10 bg-[#111318] text-gray-300 hover:border-white/25'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                    </button>
                  </div>
                </div>

                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  {guide.title}
                </h1>

                {interactionError && (
                  <p className="text-xs text-amber-300">
                    {interactionError}{' '}
                    {!isAuthenticated && (
                      <Link
                        to="/signin"
                        state={{ from: location }}
                        className="font-semibold text-white underline"
                      >
                        Sign in
                      </Link>
                    )}
                  </p>
                )}

                {(guide.introduction || guide.description) && (
                  <p className="whitespace-pre-line text-sm leading-relaxed text-gray-300">
                    {guide.introduction || guide.description}
                  </p>
                )}

                {guide.introduction &&
                  guide.description &&
                  guide.description !== guide.introduction && (
                    <p className="whitespace-pre-line text-xs leading-relaxed text-gray-400">
                      {guide.description}
                    </p>
                  )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-gray-400">
                  <div className="flex items-center gap-2.5">
                    {guide.author?.profileImage ? (
                      <img
                        src={resolveMediaUrl(guide.author.profileImage)}
                        alt={
                          guide.author.displayName || guide.author.username
                        }
                        className="h-7 w-7 rounded-full object-cover"
                      />
                    ) : (
                      <UserCircle2 className="h-7 w-7 text-gray-500" />
                    )}
                    <div>
                      <p className="font-semibold text-gray-200">
                        {guide.author?.displayName ||
                          guide.author?.username ||
                          'Community Author'}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {new Date(guide.createdAt).toLocaleDateString()}
                    </span>
                  </span>
                </div>
              </div>
            </header>

            {/* Optional Hardware Card */}
            {hasHardware && hw && (
              <section className="rounded-2xl border border-white/10 bg-[#161920] p-5">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-300">
                  <Cpu className="h-4 w-4 text-[#18a0fb]" />
                  <span>Reference Hardware & Target Performance</span>
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {hw.cpu && (
                    <div>
                      <p className="text-[11px] text-gray-500">CPU</p>
                      <p className="mt-0.5 text-xs font-medium text-white">
                        {hw.cpu}
                      </p>
                    </div>
                  )}
                  {hw.gpu && (
                    <div>
                      <p className="text-[11px] text-gray-500">GPU</p>
                      <p className="mt-0.5 text-xs font-medium text-white">
                        {hw.gpu}
                      </p>
                    </div>
                  )}
                  {hw.ram && (
                    <div>
                      <p className="text-[11px] text-gray-500">RAM</p>
                      <p className="mt-0.5 text-xs font-medium text-white">
                        {hw.ram}
                      </p>
                    </div>
                  )}
                  {hw.targetFps && (
                    <div>
                      <p className="text-[11px] text-gray-500">Target FPS</p>
                      <p className="mt-0.5 text-xs font-semibold text-emerald-400">
                        {hw.targetFps}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Table of Contents */}
            {sections.length > 0 && (
              <nav
                aria-label="Configuration sections"
                className="rounded-2xl border border-white/10 bg-[#161920] p-5"
              >
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Table of Contents ({sections.length} Sections)
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {sections.map((sec, idx) => (
                    <a
                      key={sec._id ?? idx}
                      href={`#opt-section-${idx}`}
                      className="rounded-lg border border-white/10 bg-[#111318] px-3 py-1.5 text-xs font-medium text-gray-200 transition hover:border-[#18a0fb]/50 hover:text-white"
                    >
                      {idx + 1}. {sec.title}
                    </a>
                  ))}
                </div>
              </nav>
            )}

            {/* Sections */}
            {sections.length > 0 && (
              <div className="flex flex-col gap-5">
                {sections.map((sec, idx) => (
                  <section
                    key={sec._id ?? idx}
                    id={`opt-section-${idx}`}
                    className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#161920] p-5 sm:p-6"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#5dc1ff]">
                        Section {idx + 1}
                      </span>
                      <h2 className="mt-1 text-lg font-bold text-white">
                        {sec.title}
                      </h2>
                      {sec.description && (
                        <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-gray-300">
                          {sec.description}
                        </p>
                      )}
                    </div>

                    {sec.settings.length > 0 && (
                      <div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#111318]">
                        {sec.settings.map((setting, sIdx) => (
                          <div
                            key={setting._id ?? sIdx}
                            className="flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-xs sm:text-sm font-semibold text-white">
                                {setting.settingName}
                              </p>
                              {setting.explanation && (
                                <p className="mt-0.5 text-xs text-gray-400">
                                  {setting.explanation}
                                </p>
                              )}
                            </div>
                            <span className="inline-flex w-fit shrink-0 rounded-md border border-[#18a0fb]/30 bg-[#18a0fb]/15 px-3 py-1 text-xs font-semibold text-[#5dc1ff]">
                              {setting.recommendedValue}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {sec.images.length > 0 && (
                      <ImageGalleryGrid
                        images={sec.images}
                        altPrefix={`${sec.title} screenshot`}
                      />
                    )}
                  </section>
                ))}
              </div>
            )}

            {/* Comments Section */}
            <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#161920] p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                <MessageSquare className="h-4 w-4 text-[#18a0fb]" />
                <span>Comments ({guide.commentsCount})</span>
              </h2>

              <form onSubmit={handleAddComment} className="flex flex-col gap-2.5">
                <textarea
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={
                    isAuthenticated
                      ? 'Share your FPS results or questions about these settings...'
                      : 'Sign in to leave a comment...'
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#111318] p-3 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                />
                {commentError && (
                  <p className="text-xs text-red-400">{commentError}</p>
                )}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={commentSubmitting}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {commentSubmitting ? 'Posting...' : 'Post Comment'}
                    </span>
                  </button>
                </div>
              </form>

              <div className="flex flex-col gap-3">
                {comments.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No comments yet. Be the first to share feedback!
                  </p>
                ) : (
                  comments.map((comment) => (
                    <div
                      key={comment._id}
                      className="rounded-xl border border-white/10 bg-[#111318] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-gray-200">
                          {comment.user?.displayName ||
                            comment.user?.username ||
                            'User'}
                        </span>
                        <span className="text-[11px] text-gray-500">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-line text-xs text-gray-300">
                        {comment.content}
                      </p>
                    </div>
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
