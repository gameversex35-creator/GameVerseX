import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  GitFork,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import {
  CUSTOM_GAME_VALUE,
  GuideGameSelector,
} from '../../components/guides/GuideGameSelector';
import { MultiImageUploader } from '../../components/guides/MultiImageUploader';
import { ImageGalleryGrid } from '../../components/guides/ImageGalleryGrid';
import { ApiError, resolveMediaUrl } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import {
  createStructuredGuide,
  fetchStructuredGuideById,
  updateStructuredGuide,
} from '../../services/structuredGuidesApi';
import type { LevelSectionItem, LevelStepItem } from '../../types/structuredGuides';

function createEmptyStep(): LevelStepItem {
  return {
    heading: '',
    explanation: '',
    images: [],
    notes: '',
  };
}

function createEmptyLevel(): LevelSectionItem {
  return {
    title: '',
    description: '',
    completionTips: [],
    steps: [createEmptyStep()],
  };
}

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export const LevelGuideEditorPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const defaultGameSlug = searchParams.get('game') ?? '';
  const isEditMode = Boolean(id);

  const { user } = useAuth();
  const navigate = useNavigate();

  const [loadingExisting, setLoadingExisting] = useState(isEditMode);
  const [selectedGameId, setSelectedGameId] = useState('');
  const [customGameName, setCustomGameName] = useState('');
  const [editGameName, setEditGameName] = useState('');

  const [title, setTitle] = useState('');
  const [coverImages, setCoverImages] = useState<string[]>([]);
  const [introduction, setIntroduction] = useState('');
  const [description, setDescription] = useState('');
  const [levels, setLevels] = useState<LevelSectionItem[]>([createEmptyLevel()]);

  const [previewMode, setPreviewMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    const load = async () => {
      setLoadingExisting(true);
      setError(null);
      try {
        const res = await fetchStructuredGuideById('levels', id);
        if (!active) return;
        const g = res.data;
        if (user && g.author?._id !== user._id) {
          setError('Forbidden: you can only edit your own guides.');
          return;
        }
        setTitle(g.title);
        setCoverImages(g.coverImage || g.image ? [g.coverImage || g.image] : []);
        setIntroduction(g.introduction ?? '');
        setDescription(g.description ?? '');
        setEditGameName(typeof g.game === 'object' ? g.game.name : '');
        setLevels(
          g.levels && g.levels.length > 0
            ? g.levels.map((l) => ({
                ...l,
                completionTips: l.completionTips ?? [],
                steps:
                  l.steps && l.steps.length > 0 ? l.steps : [createEmptyStep()],
              }))
            : [createEmptyLevel()]
        );
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Unable to load guide for editing.'
          );
        }
      } finally {
        if (active) setLoadingExisting(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [id, user]);

  const updateLevel = (idx: number, patch: Partial<LevelSectionItem>) => {
    setLevels((prev) =>
      prev.map((lvl, i) => (i === idx ? { ...lvl, ...patch } : lvl))
    );
  };

  const updateStep = (
    lvlIdx: number,
    stepIdx: number,
    patch: Partial<LevelStepItem>
  ) => {
    setLevels((prev) =>
      prev.map((lvl, i) => {
        if (i !== lvlIdx) return lvl;
        return {
          ...lvl,
          steps: lvl.steps.map((st, j) =>
            j === stepIdx ? { ...st, ...patch } : st
          ),
        };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isEditMode) {
      if (!selectedGameId) {
        setError('Please select a game or enter a game name.');
        return;
      }
      if (
        selectedGameId === CUSTOM_GAME_VALUE &&
        !customGameName.trim()
      ) {
        setError('Please enter a game name.');
        return;
      }
    }

    if (!title.trim()) {
      setError('Guide title is required.');
      return;
    }
    if (coverImages.length === 0) {
      setError('Please upload a cover image for this guide.');
      return;
    }
    if (!description.trim()) {
      setError('Overall description is required.');
      return;
    }

    for (let i = 0; i < levels.length; i += 1) {
      const lvl = levels[i];
      if (!lvl.title.trim()) {
        setError(`Level ${i + 1}: please enter a level title.`);
        return;
      }
      if (lvl.steps.length === 0) {
        setError(`Level ${i + 1}: add at least one walkthrough step.`);
        return;
      }
      for (let j = 0; j < lvl.steps.length; j += 1) {
        const st = lvl.steps[j];
        if (!st.heading.trim()) {
          setError(`Level ${i + 1}, Step ${j + 1}: step heading is required.`);
          return;
        }
        if (!st.explanation.trim()) {
          setError(
            `Level ${i + 1}, Step ${j + 1}: step explanation is required.`
          );
          return;
        }
      }
    }

    const payload: Record<string, unknown> = {
      title: title.trim(),
      coverImage: coverImages[0],
      introduction: introduction.trim(),
      description: description.trim(),
      levels: levels.map((lvl) => ({
        title: lvl.title.trim(),
        description: lvl.description.trim(),
        completionTips: lvl.completionTips
          .map((t) => t.trim())
          .filter((t) => t.length > 0),
        steps: lvl.steps.map((st) => ({
          heading: st.heading.trim(),
          explanation: st.explanation.trim(),
          images: st.images,
          notes: (st.notes ?? '').trim(),
        })),
      })),
    };

    if (!isEditMode) {
      if (selectedGameId === CUSTOM_GAME_VALUE) {
        payload.gameName = customGameName.trim();
      } else {
        payload.game = selectedGameId;
      }
    }

    setSubmitting(true);
    try {
      const res = isEditMode && id
        ? await updateStructuredGuide('levels', id, payload)
        : await createStructuredGuide('levels', payload);
      navigate(`/guides/levels/guide/${encodeURIComponent(res.data._id)}`, {
        replace: true,
      });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to save level guide right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell searchPlaceholder="Search level guides">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to={isEditMode && id ? `/guides/levels/guide/${id}` : '/guides/levels'}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isEditMode ? 'Back to Guide' : 'Back to Game Levels'}</span>
            </Link>
            <h1 className="mt-1.5 flex items-center gap-2 text-lg sm:text-xl font-bold text-white">
              <GitFork className="h-5 w-5 text-[#38bdf8]" />
              <span>
                {isEditMode
                  ? 'Edit Game Levels Guide'
                  : 'Create Game Levels Walkthrough'}
              </span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#171a20] px-3.5 py-2 text-xs font-semibold text-gray-200 transition hover:bg-white/8"
          >
            <Eye className="h-3.5 w-3.5 text-[#38bdf8]" />
            <span>{previewMode ? 'Back to Editor' : 'Preview Guide'}</span>
          </button>
        </div>

        {loadingExisting ? (
          <div className="flex items-center gap-2 rounded-2xl border border-white/8 bg-[#161920] p-8 text-xs text-gray-300">
            <Loader2 className="h-4 w-4 animate-spin text-[#18a0fb]" />
            <span>Loading guide editor...</span>
          </div>
        ) : previewMode ? (
          <div className="space-y-5 rounded-2xl border border-white/10 bg-[#161920] p-5">
            {coverImages[0] && (
              <img
                src={resolveMediaUrl(coverImages[0])}
                alt={title || 'Cover preview'}
                className="max-h-72 w-full rounded-xl border border-white/10 object-cover"
              />
            )}
            <div>
              <h2 className="text-xl font-bold text-white">
                {title || 'Untitled Walkthrough'}
              </h2>
              {introduction && (
                <p className="mt-2 whitespace-pre-line text-xs text-gray-300">
                  {introduction}
                </p>
              )}
              <p className="mt-2 whitespace-pre-line text-xs text-gray-400">
                {description}
              </p>
            </div>

            {levels.map((lvl, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-white/10 bg-[#101216] p-4"
              >
                <h3 className="text-sm font-bold text-[#38bdf8]">
                  Level {idx + 1} — {lvl.title || 'Untitled Level'}
                </h3>
                {lvl.description && (
                  <p className="text-xs text-gray-300">{lvl.description}</p>
                )}
                {lvl.steps.map((st, sIdx) => (
                  <div
                    key={sIdx}
                    className="rounded-lg border border-white/8 bg-[#161920] p-3"
                  >
                    <h4 className="text-xs font-semibold text-white">
                      Step {sIdx + 1} — {st.heading || 'Untitled Step'}
                    </h4>
                    <p className="mt-1 whitespace-pre-line text-xs text-gray-300">
                      {st.explanation}
                    </p>
                    <ImageGalleryGrid
                      images={st.images}
                      altPrefix={`Level ${idx + 1} Step ${sIdx + 1}`}
                    />
                    {st.notes && (
                      <p className="mt-2 text-[11px] text-amber-300">
                        Note: {st.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Guide Info Card */}
            <section className="space-y-4 rounded-2xl border border-white/8 bg-[#161920] p-5">
              <h2 className="text-sm font-bold text-white">
                Guide Information
              </h2>

              {isEditMode ? (
                <div className="rounded-lg border border-white/8 bg-[#101216] px-3 py-2 text-xs text-gray-300">
                  Game: <span className="font-semibold text-white">{editGameName}</span>
                </div>
              ) : (
                <GuideGameSelector
                  selectedGameId={selectedGameId}
                  customGameName={customGameName}
                  onSelectGameId={setSelectedGameId}
                  onChangeCustomGameName={setCustomGameName}
                  defaultGameSlug={defaultGameSlug}
                  disabled={submitting}
                />
              )}

              <div>
                <label
                  htmlFor="lvl-guide-title"
                  className="mb-1.5 block text-xs font-semibold text-gray-200"
                >
                  Guide Title <span className="text-rose-400">*</span>
                </label>
                <input
                  id="lvl-guide-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., GTA V — Complete Story Walkthrough"
                  className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                  required
                />
              </div>

              <MultiImageUploader
                guideType="levels"
                images={coverImages}
                onChange={setCoverImages}
                maxImages={1}
                label="Cover Image *"
              />

              <div>
                <label
                  htmlFor="lvl-guide-intro"
                  className="mb-1.5 block text-xs font-semibold text-gray-200"
                >
                  Introduction (optional)
                </label>
                <textarea
                  id="lvl-guide-intro"
                  rows={2}
                  value={introduction}
                  onChange={(e) => setIntroduction(e.target.value)}
                  placeholder="Brief overview of prerequisites, difficulty, or recommended loadout..."
                  className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="lvl-guide-desc"
                  className="mb-1.5 block text-xs font-semibold text-gray-200"
                >
                  Overall Description <span className="text-rose-400">*</span>
                </label>
                <textarea
                  id="lvl-guide-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize what this complete multi-level walkthrough covers..."
                  className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                  required
                />
              </div>
            </section>

            {/* Nested Levels & Steps */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">
                  Walkthrough Levels ({levels.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setLevels((prev) => [...prev, createEmptyLevel()])
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#35b2ff]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Level</span>
                </button>
              </div>

              {levels.map((lvl, lvlIdx) => (
                <section
                  key={lvlIdx}
                  className="space-y-4 rounded-2xl border border-[#18a0fb]/25 bg-[#161920] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
                    <span className="text-xs font-bold tracking-wide text-[#38bdf8] uppercase">
                      Level {lvlIdx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={lvlIdx === 0}
                        onClick={() =>
                          setLevels((prev) =>
                            moveItem(prev, lvlIdx, lvlIdx - 1)
                          )
                        }
                        aria-label="Move level up"
                        className="rounded-md border border-white/12 p-1.5 text-gray-300 hover:bg-white/8 disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={lvlIdx === levels.length - 1}
                        onClick={() =>
                          setLevels((prev) =>
                            moveItem(prev, lvlIdx, lvlIdx + 1)
                          )
                        }
                        aria-label="Move level down"
                        className="rounded-md border border-white/12 p-1.5 text-gray-300 hover:bg-white/8 disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      {levels.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setLevels((prev) =>
                              prev.filter((_, i) => i !== lvlIdx)
                            )
                          }
                          aria-label="Remove level"
                          className="rounded-md border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-200">
                        Level Title <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={lvl.title}
                        onChange={(e) =>
                          updateLevel(lvlIdx, { title: e.target.value })
                        }
                        placeholder="e.g., Prologue"
                        className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs text-white focus:border-[#18a0fb] focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-200">
                        Completion Tips (one per line, optional)
                      </label>
                      <textarea
                        rows={2}
                        value={lvl.completionTips.join('\n')}
                        onChange={(e) =>
                          updateLevel(lvlIdx, {
                            completionTips: e.target.value.split('\n'),
                          })
                        }
                        placeholder="e.g., Stay in cover during the vault breach"
                        className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-200">
                      Level Description
                    </label>
                    <textarea
                      rows={2}
                      value={lvl.description}
                      onChange={(e) =>
                        updateLevel(lvlIdx, { description: e.target.value })
                      }
                      placeholder="Brief summary of this level or mission..."
                      className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                    />
                  </div>

                  {/* Nested Steps */}
                  <div className="space-y-3 border-t border-white/8 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-300">
                        Walkthrough Steps ({lvl.steps.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateLevel(lvlIdx, {
                            steps: [...lvl.steps, createEmptyStep()],
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-[#18a0fb]/40 bg-[#18a0fb]/10 px-2.5 py-1 text-[11px] font-semibold text-[#38bdf8] hover:bg-[#18a0fb]/20"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add Step</span>
                      </button>
                    </div>

                    {lvl.steps.map((step, stepIdx) => (
                      <div
                        key={stepIdx}
                        className="space-y-3 rounded-xl border border-white/8 bg-[#101216] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-gray-300">
                            Level {lvlIdx + 1} · Step {stepIdx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={stepIdx === 0}
                              onClick={() =>
                                updateLevel(lvlIdx, {
                                  steps: moveItem(
                                    lvl.steps,
                                    stepIdx,
                                    stepIdx - 1
                                  ),
                                })
                              }
                              aria-label="Move step up"
                              className="rounded p-1 text-gray-400 hover:bg-white/8 disabled:opacity-30"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={stepIdx === lvl.steps.length - 1}
                              onClick={() =>
                                updateLevel(lvlIdx, {
                                  steps: moveItem(
                                    lvl.steps,
                                    stepIdx,
                                    stepIdx + 1
                                  ),
                                })
                              }
                              aria-label="Move step down"
                              className="rounded p-1 text-gray-400 hover:bg-white/8 disabled:opacity-30"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            {lvl.steps.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateLevel(lvlIdx, {
                                    steps: lvl.steps.filter(
                                      (_, j) => j !== stepIdx
                                    ),
                                  })
                                }
                                aria-label="Remove step"
                                className="rounded p-1 text-rose-400 hover:bg-rose-500/15"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        <input
                          type="text"
                          value={step.heading}
                          onChange={(e) =>
                            updateStep(lvlIdx, stepIdx, {
                              heading: e.target.value,
                            })
                          }
                          placeholder="Step heading (e.g., Enter the building)"
                          className="w-full rounded-lg border border-white/10 bg-[#161920] px-3 py-1.5 text-xs text-white focus:border-[#18a0fb] focus:outline-none"
                          required
                        />

                        <textarea
                          rows={3}
                          value={step.explanation}
                          onChange={(e) =>
                            updateStep(lvlIdx, stepIdx, {
                              explanation: e.target.value,
                            })
                          }
                          placeholder="Detailed step explanation..."
                          className="w-full rounded-lg border border-white/10 bg-[#161920] px-3 py-1.5 text-xs text-white focus:border-[#18a0fb] focus:outline-none"
                          required
                        />

                        <MultiImageUploader
                          guideType="levels"
                          images={step.images}
                          onChange={(imgs) =>
                            updateStep(lvlIdx, stepIdx, { images: imgs })
                          }
                          maxImages={10}
                          label="Step Images (optional)"
                        />

                        <input
                          type="text"
                          value={step.notes ?? ''}
                          onChange={(e) =>
                            updateStep(lvlIdx, stepIdx, {
                              notes: e.target.value,
                            })
                          }
                          placeholder="Optional step notes or warnings..."
                          className="w-full rounded-lg border border-white/10 bg-[#161920] px-3 py-1.5 text-xs text-gray-200 placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-white/8 pt-4">
              <Link
                to={isEditMode && id ? `/guides/levels/guide/${id}` : '/guides/levels'}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-gray-300 hover:bg-white/5"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>
                  {submitting
                    ? 'Saving...'
                    : isEditMode
                      ? 'Save Changes'
                      : 'Publish Level Guide'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
};
