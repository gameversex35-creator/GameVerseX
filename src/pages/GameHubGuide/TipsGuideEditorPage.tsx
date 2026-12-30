import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  Lightbulb,
  Loader2,
  Plus,
  Save,
  Tag,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import {
  CUSTOM_GAME_VALUE,
  GuideGameSelector,
} from '../../components/guides/GuideGameSelector';
import { MultiImageUploader } from '../../components/guides/MultiImageUploader';
import { ImageGalleryGrid } from '../../components/guides/ImageGalleryGrid';
import { resolveMediaUrl } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import {
  createStructuredGuide,
  fetchStructuredGuideById,
  updateStructuredGuide,
} from '../../services/structuredGuidesApi';
import type { ApiGameSummary } from '../../types/maps';
import type { TipEntryItem } from '../../types/structuredGuides';

const TIP_CATEGORIES = [
  'Beginner',
  'Combat',
  'Exploration',
  'Hidden Secrets',
  'Crafting',
  'Resource Collection',
  'Advanced Techniques',
  'Other',
];

const createEmptyTip = (): TipEntryItem => ({
  title: '',
  category: 'Beginner',
  explanation: '',
  images: [],
  notes: [],
});

export const TipsGuideEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [gameId, setGameId] = useState(searchParams.get('gameId') ?? '');
  const [customGameName, setCustomGameName] = useState('');
  const [title, setTitle] = useState('');
  const [coverImages, setCoverImages] = useState<string[]>([]);
  const [introduction, setIntroduction] = useState('');
  const [description, setDescription] = useState('');
  const [tips, setTips] = useState<TipEntryItem[]>([createEmptyTip()]);

  const [previewMode, setPreviewMode] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoadingInitial(true);
    setError(null);

    fetchStructuredGuideById('tips_tricks', id)
      .then((res) => {
        if (!active) return;
        const guide = res.data;
        if (guide.author?._id && user?._id && guide.author._id !== user._id) {
          setError('You can only edit Tips & Tricks guides that you authored.');
          return;
        }
        const gameObj =
          typeof guide.game === 'object' && guide.game
            ? (guide.game as ApiGameSummary)
            : null;
        setGameId(
          gameObj?._id ?? (typeof guide.game === 'string' ? guide.game : '')
        );
        setTitle(guide.title ?? '');
        const cover = guide.coverImage || guide.image || '';
        setCoverImages(cover ? [cover] : []);
        setIntroduction(guide.introduction ?? '');
        setDescription(guide.description ?? '');
        if (guide.tips && guide.tips.length > 0) {
          setTips(
            guide.tips.map((t) => ({
              _id: t._id,
              title: t.title ?? '',
              category: t.category ?? '',
              explanation: t.explanation ?? '',
              images: t.images ?? [],
              notes: t.notes ?? [],
            }))
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load Tips & Tricks guide for editing.'
        );
      })
      .finally(() => {
        if (active) setLoadingInitial(false);
      });

    return () => {
      active = false;
    };
  }, [id, user?._id]);

  const moveTip = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= tips.length) return;
    setTips((prev) => {
      const next = [...prev];
      const [removed] = next.splice(index, 1);
      next.splice(target, 0, removed);
      return next;
    });
  };

  const updateTip = (
    idx: number,
    updater: (tip: TipEntryItem) => TipEntryItem
  ) => {
    setTips((prev) => prev.map((t, i) => (i === idx ? updater(t) : t)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!gameId.trim()) {
      setError('Please select a game for this Tips & Tricks guide.');
      return;
    }
    if (gameId === CUSTOM_GAME_VALUE && !customGameName.trim()) {
      setError('Please enter a custom game name.');
      return;
    }
    if (!title.trim()) {
      setError('Please enter a guide title.');
      return;
    }

    const validTips = tips.filter(
      (t) => t.title.trim().length > 0 && t.explanation.trim().length > 0
    );
    if (validTips.length === 0) {
      setError(
        'Please add at least one tip with both a title and a detailed explanation.'
      );
      return;
    }

    const payload = {
      ...(gameId === CUSTOM_GAME_VALUE
        ? { gameName: customGameName.trim() }
        : { game: gameId }),
      title: title.trim(),
      coverImage: coverImages[0] ?? '',
      image: coverImages[0] ?? '',
      introduction: introduction.trim(),
      description:
        description.trim() ||
        introduction.trim() ||
        `${title.trim()} — Tips & Tricks collection`,
      tips: validTips.map((t) => ({
        ...(t._id ? { _id: t._id } : {}),
        title: t.title.trim(),
        category: t.category?.trim() || '',
        explanation: t.explanation.trim(),
        images: t.images,
        notes: t.notes.map((n) => n.trim()).filter(Boolean),
      })),
    };

    setSubmitting(true);
    try {
      const response =
        isEditMode && id
          ? await updateStructuredGuide('tips_tricks', id, payload)
          : await createStructuredGuide('tips_tricks', payload);
      navigate(`/guides/tips/guide/${response.data._id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to save Tips & Tricks guide.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <AppShell>
        <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-gray-400">
          <Loader2 className="h-5 w-5 animate-spin text-[#18a0fb]" />
          <span>Loading Tips & Tricks editor...</span>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to={
                isEditMode && id ? `/guides/tips/guide/${id}` : '/guides/tips'
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isEditMode ? 'Back to Guide Details' : 'Back to Tips & Tricks'}
              </span>
            </Link>
            <h1 className="mt-1.5 text-lg sm:text-xl font-bold text-white">
              {isEditMode
                ? 'Edit Tips & Tricks Guide'
                : 'Create Tips & Tricks Guide'}
            </h1>
            <p className="mt-0.5 text-xs text-gray-400">
              Share multiple categorized tips, hidden secrets, and optional
              screenshots in one structured guide.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#171a20] px-3.5 py-2 text-xs font-semibold text-gray-200 transition hover:border-white/25 hover:text-white"
          >
            {previewMode ? (
              <>
                <EyeOff className="h-4 w-4" aria-hidden="true" />
                <span>Back to Editor</span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Preview Guide</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {previewMode ? (
          <div className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-[#161920] p-5 sm:p-6">
            <div className="border-b border-white/10 pb-4">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#18a0fb]/15 px-2.5 py-1 text-[11px] font-semibold text-[#5dc1ff]">
                <Lightbulb className="h-3.5 w-3.5" />
                <span>Preview Mode</span>
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl font-bold text-white">
                {title || 'Untitled Tips & Tricks Guide'}
              </h2>
              {introduction && (
                <p className="mt-2 whitespace-pre-line text-sm text-gray-300">
                  {introduction}
                </p>
              )}
              {description && description !== introduction && (
                <p className="mt-2 whitespace-pre-line text-xs text-gray-400">
                  {description}
                </p>
              )}
              {coverImages[0] && (
                <img
                  src={resolveMediaUrl(coverImages[0])}
                  alt={title || 'Guide cover'}
                  className="mt-4 max-h-80 w-full rounded-xl border border-white/10 object-cover"
                />
              )}
            </div>

            {tips.map((tip, idx) => (
              <section
                key={idx}
                className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111318] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">
                    Tip #{idx + 1}: {tip.title || 'Untitled Tip'}
                  </h3>
                  {tip.category && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                      <Tag className="h-3 w-3" />
                      <span>{tip.category}</span>
                    </span>
                  )}
                </div>
                {tip.explanation && (
                  <p className="whitespace-pre-line text-xs leading-relaxed text-gray-300">
                    {tip.explanation}
                  </p>
                )}
                {tip.notes.filter(Boolean).length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 text-xs text-gray-400">
                    {tip.notes.filter(Boolean).map((note, nIdx) => (
                      <li key={nIdx}>{note}</li>
                    ))}
                  </ul>
                )}
                {tip.images.length > 0 && (
                  <ImageGalleryGrid images={tip.images} altPrefix={tip.title} />
                )}
              </section>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Guide Info */}
            <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#161920] p-5">
              <h2 className="text-sm font-bold text-white">Guide Information</h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <GuideGameSelector
                    selectedGameId={gameId}
                    customGameName={customGameName}
                    onSelectGameId={setGameId}
                    onChangeCustomGameName={setCustomGameName}
                    disabled={isEditMode}
                    defaultGameSlug={searchParams.get('game') ?? undefined}
                  />
                </div>

                <div>
                  <label
                    htmlFor="tips-guide-title"
                    className="mb-1.5 block text-xs font-semibold text-gray-200"
                  >
                    Guide Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="tips-guide-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Ultimate Minecraft Tips and Tricks"
                    className="w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-300">
                  Cover Image (Optional)
                </label>
                <MultiImageUploader
                  guideType="tips_tricks"
                  images={coverImages}
                  onChange={setCoverImages}
                  maxImages={1}
                  label="Upload Cover Image"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-300">
                  Introduction
                </label>
                <textarea
                  rows={2}
                  value={introduction}
                  onChange={(e) => setIntroduction(e.target.value)}
                  placeholder="Brief introduction to this collection of tips..."
                  className="w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-300">
                  Overall Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Who this guide is for, game version, or general advice..."
                  className="w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                />
              </div>
            </section>

            {/* Tips List */}
            <section className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                    <Lightbulb className="h-4 w-4 text-[#18a0fb]" />
                    <span>Tips & Tricks ({tips.length})</span>
                  </h2>
                  <p className="text-[11px] text-gray-400">
                    Images are optional per tip. Add as many tips as you like.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTips((prev) => [...prev, createEmptyTip()])}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Tip</span>
                </button>
              </div>

              {tips.map((tip, tIdx) => (
                <div
                  key={tIdx}
                  className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#161920] p-5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5dc1ff]">
                      Tip #{tIdx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={tIdx === 0}
                        onClick={() => moveTip(tIdx, -1)}
                        title="Move tip up"
                        className="rounded-md border border-white/10 p-1.5 text-gray-300 transition hover:bg-white/5 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={tIdx === tips.length - 1}
                        onClick={() => moveTip(tIdx, 1)}
                        title="Move tip down"
                        className="rounded-md border border-white/10 p-1.5 text-gray-300 transition hover:bg-white/5 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      {tips.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setTips((prev) => prev.filter((_, i) => i !== tIdx))
                          }
                          title="Remove tip"
                          className="rounded-md border border-red-500/20 p-1.5 text-red-400 transition hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-gray-300">
                        Tip Title <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={tip.title}
                        onChange={(e) =>
                          updateTip(tIdx, (item) => ({
                            ...item,
                            title: e.target.value,
                          }))
                        }
                        placeholder="e.g., Always carry a water bucket for fall damage"
                        className="w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-300">
                        Category (Optional)
                      </label>
                      <select
                        value={tip.category ?? ''}
                        onChange={(e) =>
                          updateTip(tIdx, (item) => ({
                            ...item,
                            category: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white focus:border-[#18a0fb] focus:outline-none"
                      >
                        <option value="">No category</option>
                        {tip.category &&
                          !TIP_CATEGORIES.includes(tip.category) && (
                            <option value={tip.category}>{tip.category}</option>
                          )}
                        {TIP_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-300">
                      Detailed Explanation{' '}
                      <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      rows={4}
                      value={tip.explanation}
                      onChange={(e) =>
                        updateTip(tIdx, (item) => ({
                          ...item,
                          explanation: e.target.value,
                        }))
                      }
                      placeholder="Explain how this tip works, when to use it, and why it helps..."
                      className="w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-gray-300">
                        Optional Notes ({tip.notes.length})
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateTip(tIdx, (item) => ({
                            ...item,
                            notes: [...item.notes, ''],
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-[#18a0fb]/40 bg-[#18a0fb]/10 px-2.5 py-1 text-[11px] font-semibold text-[#5dc1ff] transition hover:bg-[#18a0fb]/20"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Note</span>
                      </button>
                    </div>

                    {tip.notes.length > 0 && (
                      <div className="flex flex-col gap-2">
                        {tip.notes.map((note, nIdx) => (
                          <div key={nIdx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={note}
                              onChange={(e) =>
                                updateTip(tIdx, (item) => ({
                                  ...item,
                                  notes: item.notes.map((n, i) =>
                                    i === nIdx ? e.target.value : n
                                  ),
                                }))
                              }
                              placeholder={`Note #${nIdx + 1} (optional reminder or caveat)`}
                              className="flex-1 rounded-lg border border-white/10 bg-[#111318] px-3 py-1.5 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateTip(tIdx, (item) => ({
                                  ...item,
                                  notes: item.notes.filter(
                                    (_, i) => i !== nIdx
                                  ),
                                }))
                              }
                              title="Remove note"
                              className="rounded-md border border-red-500/20 p-1.5 text-red-400 transition hover:bg-red-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-300">
                      Tip Images (Optional, multiple allowed)
                    </label>
                    <MultiImageUploader
                      guideType="tips_tricks"
                      images={tip.images}
                      onChange={(imgs) =>
                        updateTip(tIdx, (item) => ({ ...item, images: imgs }))
                      }
                      maxImages={10}
                      label="Upload Tip Images (Optional)"
                    />
                  </div>
                </div>
              ))}
            </section>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
              <Link
                to={
                  isEditMode && id
                    ? `/guides/tips/guide/${id}`
                    : '/guides/tips'
                }
                className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-gray-300 transition hover:bg-white/5"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-[#18a0fb] px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#35b2ff] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving & Publishing...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>
                      {isEditMode
                        ? 'Save Changes'
                        : 'Publish Tips & Tricks Guide'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
};
