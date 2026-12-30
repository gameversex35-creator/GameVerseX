import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Cpu,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Save,
  Settings,
  Sliders,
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
import type {
  HardwareRequirements,
  OptimizationSectionItem,
  OptimizationSettingItem,
} from '../../types/structuredGuides';

const SUGGESTED_SECTION_TITLES = [
  'Display Settings',
  'Graphics Settings',
  'Advanced Graphics Settings',
  'Performance Optimization',
  'Low-End PC Configuration',
  'High-End PC Configuration',
];

const createEmptySetting = (): OptimizationSettingItem => ({
  settingName: '',
  recommendedValue: '',
  explanation: '',
});

const createEmptySection = (title = ''): OptimizationSectionItem => ({
  title,
  description: '',
  settings: [createEmptySetting()],
  images: [],
});

export const OptimizationGuideEditorPage: React.FC = () => {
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
  const [hardware, setHardware] = useState<HardwareRequirements>({
    cpu: '',
    gpu: '',
    ram: '',
    targetFps: '',
  });
  const [sections, setSections] = useState<OptimizationSectionItem[]>([
    createEmptySection('Graphics Settings'),
  ]);

  const [previewMode, setPreviewMode] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoadingInitial(true);
    setError(null);

    fetchStructuredGuideById('optimization_guides', id)
      .then((res) => {
        if (!active) return;
        const guide = res.data;
        if (guide.author?._id && user?._id && guide.author._id !== user._id) {
          setError('You can only edit optimization guides that you authored.');
          return;
        }
        const gameObj =
          typeof guide.game === 'object' && guide.game
            ? (guide.game as ApiGameSummary)
            : null;
        setGameId(gameObj?._id ?? (typeof guide.game === 'string' ? guide.game : ''));
        setTitle(guide.title ?? '');
        const cover = guide.coverImage || guide.image || '';
        setCoverImages(cover ? [cover] : []);
        setIntroduction(guide.introduction ?? '');
        setDescription(guide.description ?? '');
        setHardware({
          cpu: guide.hardwareRequirements?.cpu ?? '',
          gpu: guide.hardwareRequirements?.gpu ?? '',
          ram: guide.hardwareRequirements?.ram ?? '',
          targetFps: guide.hardwareRequirements?.targetFps ?? '',
        });
        if (guide.sections && guide.sections.length > 0) {
          setSections(
            guide.sections.map((sec) => ({
              _id: sec._id,
              title: sec.title ?? '',
              description: sec.description ?? '',
              settings:
                sec.settings && sec.settings.length > 0
                  ? sec.settings.map((s) => ({
                      _id: s._id,
                      settingName: s.settingName ?? '',
                      recommendedValue: s.recommendedValue ?? '',
                      explanation: s.explanation ?? '',
                    }))
                  : [createEmptySetting()],
              images: sec.images ?? [],
            }))
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load optimization guide for editing.'
        );
      })
      .finally(() => {
        if (active) setLoadingInitial(false);
      });

    return () => {
      active = false;
    };
  }, [id, user?._id]);

  const moveItem = <T,>(items: T[], index: number, direction: -1 | 1): T[] => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return items;
    const next = [...items];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    return next;
  };

  const updateSection = (
    idx: number,
    updater: (sec: OptimizationSectionItem) => OptimizationSectionItem
  ) => {
    setSections((prev) => prev.map((sec, i) => (i === idx ? updater(sec) : sec)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!gameId.trim()) {
      setError('Please select a game for this optimization guide.');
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
    const validSections = sections.filter((s) => s.title.trim().length > 0);
    if (validSections.length === 0) {
      setError('Please add at least one configuration section with a title.');
      return;
    }

    const cleanedHardware: HardwareRequirements = {};
    if (hardware.cpu?.trim()) cleanedHardware.cpu = hardware.cpu.trim();
    if (hardware.gpu?.trim()) cleanedHardware.gpu = hardware.gpu.trim();
    if (hardware.ram?.trim()) cleanedHardware.ram = hardware.ram.trim();
    if (hardware.targetFps?.trim())
      cleanedHardware.targetFps = hardware.targetFps.trim();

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
        `${title.trim()} optimization configuration`,
      hardwareRequirements: cleanedHardware,
      sections: validSections.map((sec) => ({
        ...(sec._id ? { _id: sec._id } : {}),
        title: sec.title.trim(),
        description: sec.description.trim(),
        images: sec.images,
        settings: sec.settings
          .filter((s) => s.settingName.trim() || s.recommendedValue.trim())
          .map((s) => ({
            ...(s._id ? { _id: s._id } : {}),
            settingName: s.settingName.trim() || 'Setting',
            recommendedValue: s.recommendedValue.trim() || 'Recommended',
            explanation: s.explanation.trim(),
          })),
      })),
    };

    setSubmitting(true);
    try {
      const response =
        isEditMode && id
          ? await updateStructuredGuide('optimization_guides', id, payload)
          : await createStructuredGuide('optimization_guides', payload);
      navigate(`/guides/optimization/guide/${response.data._id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to save optimization guide.'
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
          <span>Loading optimization guide editor...</span>
        </div>
      </AppShell>
    );
  }

  const hasHardwareInfo = Boolean(
    hardware.cpu?.trim() ||
      hardware.gpu?.trim() ||
      hardware.ram?.trim() ||
      hardware.targetFps?.trim()
  );

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to={
                isEditMode && id
                  ? `/guides/optimization/guide/${id}`
                  : '/guides/optimization'
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isEditMode
                  ? 'Back to Guide Details'
                  : 'Back to Settings & Optimization'}
              </span>
            </Link>
            <h1 className="mt-1.5 text-lg sm:text-xl font-bold text-white">
              {isEditMode
                ? 'Edit Optimization Guide'
                : 'Create Settings & Optimization Guide'}
            </h1>
            <p className="mt-0.5 text-xs text-gray-400">
              Build a structured performance & graphics guide with custom
              sections, recommended settings, and screenshots.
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
                <Settings className="h-3.5 w-3.5" />
                <span>Preview Mode</span>
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl font-bold text-white">
                {title || 'Untitled Optimization Guide'}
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

            {hasHardwareInfo && (
              <div className="rounded-xl border border-white/10 bg-[#111318] p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-300">
                  <Cpu className="h-4 w-4 text-[#18a0fb]" />
                  <span>Test / Reference Hardware</span>
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {hardware.cpu && (
                    <div>
                      <p className="text-[11px] text-gray-500">CPU</p>
                      <p className="text-xs font-medium text-gray-200">
                        {hardware.cpu}
                      </p>
                    </div>
                  )}
                  {hardware.gpu && (
                    <div>
                      <p className="text-[11px] text-gray-500">GPU</p>
                      <p className="text-xs font-medium text-gray-200">
                        {hardware.gpu}
                      </p>
                    </div>
                  )}
                  {hardware.ram && (
                    <div>
                      <p className="text-[11px] text-gray-500">RAM</p>
                      <p className="text-xs font-medium text-gray-200">
                        {hardware.ram}
                      </p>
                    </div>
                  )}
                  {hardware.targetFps && (
                    <div>
                      <p className="text-[11px] text-gray-500">Target FPS</p>
                      <p className="text-xs font-semibold text-emerald-400">
                        {hardware.targetFps}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {sections.map((sec, idx) => (
              <section
                key={idx}
                className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111318] p-4"
              >
                <h3 className="text-base font-bold text-white">
                  {sec.title || `Section ${idx + 1}`}
                </h3>
                {sec.description && (
                  <p className="whitespace-pre-line text-xs text-gray-300">
                    {sec.description}
                  </p>
                )}
                {sec.settings.length > 0 && (
                  <div className="divide-y divide-white/10 rounded-lg border border-white/10 bg-[#161920]">
                    {sec.settings.map((s, sIdx) => (
                      <div
                        key={sIdx}
                        className="flex flex-col gap-1 p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-xs font-semibold text-white">
                            {s.settingName || 'Setting'}
                          </p>
                          {s.explanation && (
                            <p className="mt-0.5 text-xs text-gray-400">
                              {s.explanation}
                            </p>
                          )}
                        </div>
                        <span className="inline-flex w-fit shrink-0 rounded-md bg-[#18a0fb]/15 px-2.5 py-1 text-xs font-semibold text-[#5dc1ff]">
                          {s.recommendedValue || '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {sec.images.length > 0 && (
                  <ImageGalleryGrid images={sec.images} altPrefix={sec.title} />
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
                    htmlFor="opt-guide-title"
                    className="mb-1.5 block text-xs font-semibold text-gray-200"
                  >
                    Guide Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="opt-guide-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Cyberpunk 2077 — Best Graphics & 144 FPS Settings"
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
                  guideType="optimization_guides"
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
                  placeholder="Brief overview of what this optimization guide achieves..."
                  className="w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-300">
                  Overall Description / Summary
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Overall notes, patch version, driver recommendations..."
                  className="w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                />
              </div>
            </section>

            {/* Optional Hardware Information */}
            <section className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#161920] p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Cpu className="h-4 w-4 text-[#18a0fb]" />
                  <span>Hardware Information (Optional)</span>
                </h2>
                <span className="text-[11px] text-gray-500">
                  All fields optional
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  type="text"
                  value={hardware.cpu ?? ''}
                  onChange={(e) =>
                    setHardware((h) => ({ ...h, cpu: e.target.value }))
                  }
                  placeholder="CPU (e.g., Ryzen 7 7800X3D)"
                  className="rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                />
                <input
                  type="text"
                  value={hardware.gpu ?? ''}
                  onChange={(e) =>
                    setHardware((h) => ({ ...h, gpu: e.target.value }))
                  }
                  placeholder="GPU (e.g., RTX 4070 Super)"
                  className="rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                />
                <input
                  type="text"
                  value={hardware.ram ?? ''}
                  onChange={(e) =>
                    setHardware((h) => ({ ...h, ram: e.target.value }))
                  }
                  placeholder="RAM (e.g., 32 GB DDR5)"
                  className="rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                />
                <input
                  type="text"
                  value={hardware.targetFps ?? ''}
                  onChange={(e) =>
                    setHardware((h) => ({ ...h, targetFps: e.target.value }))
                  }
                  placeholder="Target FPS (e.g., 144 FPS @ 1440p)"
                  className="rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                />
              </div>
            </section>

            {/* Configuration Sections */}
            <section className="flex flex-col gap-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                    <Sliders className="h-4 w-4 text-[#18a0fb]" />
                    <span>Configuration Sections ({sections.length})</span>
                  </h2>
                  <p className="text-[11px] text-gray-400">
                    Add custom sections or quick-add common presets below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSections((prev) => [...prev, createEmptySection()])
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Configuration Section</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_SECTION_TITLES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      setSections((prev) => [
                        ...prev,
                        createEmptySection(preset),
                      ])
                    }
                    className="rounded-md border border-white/10 bg-[#161920] px-2.5 py-1 text-[11px] text-gray-300 transition hover:border-[#18a0fb]/50 hover:text-white"
                  >
                    + {preset}
                  </button>
                ))}
              </div>

              {sections.map((section, sIdx) => (
                <div
                  key={sIdx}
                  className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#161920] p-5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5dc1ff]">
                      Section {sIdx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={sIdx === 0}
                        onClick={() =>
                          setSections((prev) => moveItem(prev, sIdx, -1))
                        }
                        title="Move section up"
                        className="rounded-md border border-white/10 p-1.5 text-gray-300 transition hover:bg-white/5 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={sIdx === sections.length - 1}
                        onClick={() =>
                          setSections((prev) => moveItem(prev, sIdx, 1))
                        }
                        title="Move section down"
                        className="rounded-md border border-white/10 p-1.5 text-gray-300 transition hover:bg-white/5 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      {sections.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setSections((prev) =>
                              prev.filter((_, i) => i !== sIdx)
                            )
                          }
                          title="Remove section"
                          className="rounded-md border border-red-500/20 p-1.5 text-red-400 transition hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <input
                      type="text"
                      value={section.title}
                      onChange={(e) =>
                        updateSection(sIdx, (sec) => ({
                          ...sec,
                          title: e.target.value,
                        }))
                      }
                      placeholder="Section Title (e.g., Graphics Settings, Display Settings)"
                      className="w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs font-medium text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                      required
                    />
                    <textarea
                      rows={2}
                      value={section.description}
                      onChange={(e) =>
                        updateSection(sIdx, (sec) => ({
                          ...sec,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Section description or context (optional)..."
                      className="w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                    />
                  </div>

                  {/* Settings Entries */}
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-300">
                        Settings Entries ({section.settings.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(sIdx, (sec) => ({
                            ...sec,
                            settings: [...sec.settings, createEmptySetting()],
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-[#18a0fb]/40 bg-[#18a0fb]/10 px-2.5 py-1 text-[11px] font-semibold text-[#5dc1ff] transition hover:bg-[#18a0fb]/20"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Setting</span>
                      </button>
                    </div>

                    {section.settings.map((setting, stIdx) => (
                      <div
                        key={stIdx}
                        className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#111318] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-gray-400">
                            Setting #{stIdx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={stIdx === 0}
                              onClick={() =>
                                updateSection(sIdx, (sec) => ({
                                  ...sec,
                                  settings: moveItem(sec.settings, stIdx, -1),
                                }))
                              }
                              className="rounded p-1 text-gray-400 hover:bg-white/5 disabled:opacity-30"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={stIdx === section.settings.length - 1}
                              onClick={() =>
                                updateSection(sIdx, (sec) => ({
                                  ...sec,
                                  settings: moveItem(sec.settings, stIdx, 1),
                                }))
                              }
                              className="rounded p-1 text-gray-400 hover:bg-white/5 disabled:opacity-30"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            {section.settings.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSection(sIdx, (sec) => ({
                                    ...sec,
                                    settings: sec.settings.filter(
                                      (_, i) => i !== stIdx
                                    ),
                                  }))
                                }
                                className="rounded p-1 text-red-400 hover:bg-red-500/10"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            value={setting.settingName}
                            onChange={(e) =>
                              updateSection(sIdx, (sec) => ({
                                ...sec,
                                settings: sec.settings.map((item, i) =>
                                  i === stIdx
                                    ? { ...item, settingName: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            placeholder="Setting Name (e.g., Texture Quality)"
                            className="rounded-lg border border-white/10 bg-[#161920] px-3 py-1.5 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={setting.recommendedValue}
                            onChange={(e) =>
                              updateSection(sIdx, (sec) => ({
                                ...sec,
                                settings: sec.settings.map((item, i) =>
                                  i === stIdx
                                    ? {
                                        ...item,
                                        recommendedValue: e.target.value,
                                      }
                                    : item
                                ),
                              }))
                            }
                            placeholder="Recommended Value (e.g., High / 1920x1080)"
                            className="rounded-lg border border-white/10 bg-[#161920] px-3 py-1.5 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                          />
                        </div>

                        <input
                          type="text"
                          value={setting.explanation}
                          onChange={(e) =>
                            updateSection(sIdx, (sec) => ({
                              ...sec,
                              settings: sec.settings.map((item, i) =>
                                i === stIdx
                                  ? { ...item, explanation: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder="Explanation (e.g., Provides detailed textures while maintaining FPS)"
                          className="rounded-lg border border-white/10 bg-[#161920] px-3 py-1.5 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Section Screenshots */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-300">
                      Section Screenshots (Optional, multiple allowed)
                    </label>
                    <MultiImageUploader
                      guideType="optimization_guides"
                      images={section.images}
                      onChange={(imgs) =>
                        updateSection(sIdx, (sec) => ({ ...sec, images: imgs }))
                      }
                      maxImages={10}
                      label="Upload Section Screenshots"
                    />
                  </div>
                </div>
              ))}
            </section>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
              <Link
                to={
                  isEditMode && id
                    ? `/guides/optimization/guide/${id}`
                    : '/guides/optimization'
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
                        : 'Publish Optimization Guide'}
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
