import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  Send,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { PluginImageUploader } from '../../components/plugins/PluginImageUploader';
import { useAuth } from '../../context/AuthContext';
import {
  fetchOwnPluginById,
  fetchPluginCategories,
  submitPlugin,
  updatePlugin,
} from '../../services/pluginsApi';
import type {
  PluginCategoryRecord,
  PluginDeveloperSummary,
  PluginRecord,
} from '../../types/plugins';

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const PluginSubmitPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const isEditMode = Boolean(id);
  const { user } = useAuth();

  const [categories, setCategories] = useState<PluginCategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedPlugin, setSubmittedPlugin] = useState<PluginRecord | null>(
    null
  );

  // Form state
  const [name, setName] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [version, setVersion] = useState('');
  const [iconImages, setIconImages] = useState<string[]>([]);
  const [coverImages, setCoverImages] = useState<string[]>([]);
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [systemRequirements, setSystemRequirements] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const catRes = await fetchPluginCategories();
        if (!active) return;
        const loadedCats = catRes.data ?? [];
        setCategories(loadedCats);

        if (id) {
          const pluginRes = await fetchOwnPluginById(id);
          if (!active) return;
          const p = pluginRes.data;
          const dev =
            typeof p.developer === 'object' && p.developer !== null
              ? (p.developer as PluginDeveloperSummary)
              : null;
          if (user?._id && dev?._id && dev._id !== user._id) {
            setError('Forbidden: you can only edit your own plugins.');
            return;
          }
          setName(p.name ?? '');
          setShortDescription(p.shortDescription ?? '');
          setDescription(p.description ?? '');
          const catObj =
            typeof p.category === 'object' && p.category !== null
              ? (p.category as PluginCategoryRecord)
              : null;
          setCategoryId(catObj?._id ?? (typeof p.category === 'string' ? p.category : ''));
          setVersion(p.version ?? '');
          setIconImages(p.icon ? [p.icon] : []);
          setCoverImages(p.coverImage ? [p.coverImage] : []);
          setScreenshots(p.screenshots ?? []);
          setSystemRequirements(p.systemRequirements ?? '');
          setDownloadUrl(p.downloadUrl ?? '');
        } else if (loadedCats.length > 0) {
          setCategoryId((prev) => prev || loadedCats[0]._id);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load plugin submission form.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [id, user?._id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2 || name.trim().length > 120) {
      setError('Plugin name must be between 2 and 120 characters.');
      return;
    }
    if (
      shortDescription.trim().length < 10 ||
      shortDescription.trim().length > 280
    ) {
      setError('Short description must be between 10 and 280 characters.');
      return;
    }
    if (description.trim().length < 20) {
      setError('Full description must be at least 20 characters.');
      return;
    }
    if (!categoryId) {
      setError('Please select a plugin category.');
      return;
    }
    if (!version.trim() || version.trim().length > 32) {
      setError('Please enter a version string (max 32 characters).');
      return;
    }
    if (iconImages.length === 0) {
      setError('Please upload a plugin icon.');
      return;
    }
    if (!isValidHttpUrl(downloadUrl)) {
      setError(
        'Please enter a valid download URL starting with http:// or https://.'
      );
      return;
    }

    const payload = {
      name: name.trim(),
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      category: categoryId,
      version: version.trim(),
      icon: iconImages[0],
      coverImage: coverImages[0] ?? '',
      screenshots,
      systemRequirements: systemRequirements.trim(),
      downloadUrl: downloadUrl.trim(),
    };

    setSubmitting(true);
    try {
      const res =
        isEditMode && id
          ? await updatePlugin(id, payload)
          : await submitPlugin(payload);
      setSubmittedPlugin(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save plugin submission.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-gray-400">
          <Loader2 className="h-5 w-5 animate-spin text-[#18a0fb]" />
          <span>Loading plugin submission form...</span>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell searchPlaceholder="Search plugins">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to={isEditMode ? '/plugins/my-submissions' : '/plugins'}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isEditMode
                  ? 'Back to My Submissions'
                  : 'Back to Plugin Store'}
              </span>
            </Link>
            <h1 className="mt-1.5 text-lg sm:text-xl font-bold text-white">
              {isEditMode ? 'Edit Plugin Submission' : 'Submit a Plugin'}
            </h1>
            <p className="mt-0.5 text-xs text-gray-400">
              Share your plugin with the GameVerseX Website community.
            </p>
          </div>
        </div>

        {!isEditMode && !submittedPlugin && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/25 bg-amber-500/10 p-3.5 text-xs text-amber-200">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Newly submitted plugins are saved with <strong>pending</strong>{' '}
              status and remain hidden from the public Plugin Store until
              approved.
            </span>
          </div>
        )}

        {submittedPlugin ? (
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-emerald-500/30 bg-[#161920] p-6">
            <div className="flex items-center gap-2.5 text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
              <h2 className="text-base font-bold text-white">
                {isEditMode ? 'Plugin Updated' : 'Plugin Submitted for Review'}
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-gray-300">
              <strong>{submittedPlugin.name}</strong> (v
              {submittedPlugin.version}) has been saved with status{' '}
              <span className="rounded bg-white/10 px-1.5 py-0.5 font-semibold uppercase text-white">
                {submittedPlugin.status}
              </span>
              .
              {submittedPlugin.status === 'pending' &&
                ' It will appear in the public Plugin Store once approved.'}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/plugins/my-submissions"
                className="rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35b2ff]"
              >
                View My Submissions
              </Link>
              {submittedPlugin.status === 'published' && (
                <Link
                  to={`/plugins/${encodeURIComponent(submittedPlugin.slug)}`}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-gray-200 hover:bg-white/5"
                >
                  View Public Page
                </Link>
              )}
              <Link
                to="/plugins"
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-gray-200 hover:bg-white/5"
              >
                Back to Store
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-[#161920] p-5 sm:p-6"
          >
            {error && (
              <div
                className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200"
                role="alert"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="plugin-name"
                  className="mb-1.5 block text-xs font-semibold text-gray-200"
                >
                  Plugin Name <span className="text-rose-400">*</span>
                </label>
                <input
                  id="plugin-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={120}
                  placeholder="e.g., FramePace Optimizer"
                  className="w-full rounded-lg border border-white/10 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="plugin-category"
                  className="mb-1.5 block text-xs font-semibold text-gray-200"
                >
                  Category <span className="text-rose-400">*</span>
                </label>
                <select
                  id="plugin-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white focus:border-[#18a0fb] focus:outline-none"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="plugin-version"
                  className="mb-1.5 block text-xs font-semibold text-gray-200"
                >
                  Version <span className="text-rose-400">*</span>
                </label>
                <input
                  id="plugin-version"
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  maxLength={32}
                  placeholder="e.g., 1.0.0"
                  className="w-full rounded-lg border border-white/10 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="plugin-short-desc"
                className="mb-1.5 block text-xs font-semibold text-gray-200"
              >
                Short Description <span className="text-rose-400">*</span>
              </label>
              <input
                id="plugin-short-desc"
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                maxLength={280}
                placeholder="One-line summary shown on plugin cards (10–280 characters)"
                className="w-full rounded-lg border border-white/10 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                required
              />
              <p className="mt-1 text-[11px] text-gray-500">
                {shortDescription.length} / 280
              </p>
            </div>

            <div>
              <label
                htmlFor="plugin-full-desc"
                className="mb-1.5 block text-xs font-semibold text-gray-200"
              >
                Full Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="plugin-full-desc"
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain features, installation instructions, compatibility, and changelog details..."
                className="w-full rounded-lg border border-white/10 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] leading-relaxed text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="plugin-download-url"
                className="mb-1.5 block text-xs font-semibold text-gray-200"
              >
                Download URL <span className="text-rose-400">*</span>
              </label>
              <input
                id="plugin-download-url"
                type="url"
                value={downloadUrl}
                onChange={(e) => setDownloadUrl(e.target.value)}
                placeholder="https://example.com/releases/my-plugin-v1.0.0.zip"
                className="w-full rounded-lg border border-white/10 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                required
              />
              <p className="mt-1 text-[11px] text-gray-500">
                Must start with https:// or http://. Used directly by the
                Download button on the plugin details page.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 border-t border-white/10 pt-5 sm:grid-cols-2">
              <PluginImageUploader
                label="Plugin Icon *"
                images={iconImages}
                onChange={setIconImages}
                maxImages={1}
                aspectClass="aspect-square max-w-[140px]"
                helperText="Square JPEG, PNG, or WebP · Max 5 MB"
                disabled={submitting}
              />

              <PluginImageUploader
                label="Cover Image (Optional)"
                images={coverImages}
                onChange={setCoverImages}
                maxImages={1}
                aspectClass="aspect-[16/9]"
                helperText="Banner JPEG, PNG, or WebP · Max 5 MB"
                disabled={submitting}
              />
            </div>

            <div className="border-t border-white/10 pt-5">
              <PluginImageUploader
                label="Screenshots (Optional)"
                images={screenshots}
                onChange={setScreenshots}
                maxImages={8}
                aspectClass="aspect-[16/9]"
                helperText="Up to 8 screenshots · JPEG, PNG, or WebP · Max 5 MB each"
                disabled={submitting}
              />
            </div>

            <div className="border-t border-white/10 pt-5">
              <label
                htmlFor="plugin-sys-req"
                className="mb-1.5 block text-xs font-semibold text-gray-200"
              >
                System Requirements (Optional)
              </label>
              <textarea
                id="plugin-sys-req"
                rows={3}
                maxLength={2000}
                value={systemRequirements}
                onChange={(e) => setSystemRequirements(e.target.value)}
                placeholder="e.g., Windows 10/11 64-bit, 8 GB RAM, .NET 8 Runtime..."
                className="w-full rounded-lg border border-white/10 bg-[#101216] px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
              <Link
                to={isEditMode ? '/plugins/my-submissions' : '/plugins'}
                className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-gray-300 transition hover:bg-white/5"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-[#18a0fb] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{isEditMode ? 'Saving...' : 'Submitting...'}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>{isEditMode ? 'Save Changes' : 'Submit Plugin'}</span>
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
