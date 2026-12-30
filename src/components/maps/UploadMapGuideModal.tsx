import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Lock,
  X,
} from 'lucide-react';
import { ApiError } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import { fetchCatalogGames, submitMapGuide } from '../../services/mapsApi';
import type { ApiGameSummary, MapGuideRecord } from '../../types/maps';

interface UploadMapGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultGameId?: string;
  defaultGameName?: string;
  onSuccess?: (createdGuide: MapGuideRecord) => void;
}

const CUSTOM_GAME_OPTION = '__custom__';
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export const UploadMapGuideModal: React.FC<UploadMapGuideModalProps> = ({
  isOpen,
  onClose,
  defaultGameId = '',
  defaultGameName,
  onSuccess,
}) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  const [games, setGames] = useState<ApiGameSummary[]>([]);
  const [loadingGames, setLoadingGames] = useState(false);

  const [selectedGameId, setSelectedGameId] = useState(
    defaultGameId || CUSTOM_GAME_OPTION
  );
  const [customGameName, setCustomGameName] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setSelectedGameId(defaultGameId || CUSTOM_GAME_OPTION);
    setCustomGameName('');
  }, [defaultGameId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    setErrorMessage(null);
    setSuccessMessage(null);

    const loadInitial = async () => {
      setLoadingGames(true);
      try {
        const gamesRes = await fetchCatalogGames().catch(() => ({
          ok: false,
          data: [] as ApiGameSummary[],
        }));
        if (cancelled) return;
        const catalog = gamesRes.data ?? [];
        setGames(catalog);

        if (defaultGameId) {
          setSelectedGameId(defaultGameId);
        } else if (catalog.length === 0) {
          setSelectedGameId(CUSTOM_GAME_OPTION);
        } else {
          setSelectedGameId('');
        }
      } finally {
        if (!cancelled) setLoadingGames(false);
      }
    };

    void loadInitial();

    return () => {
      cancelled = true;
    };
  }, [isOpen, defaultGameId]);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('');
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile]);

  if (!isOpen) return null;

  const isCustomGame = selectedGameId === CUSTOM_GAME_OPTION;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setImageFile(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMessage(
        'Invalid image format. Please choose a JPEG, PNG, or WebP file.'
      );
      event.target.value = '';
      setImageFile(null);
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setErrorMessage(
        'Image size exceeds 5 MB. Please upload an image up to 5 MB.'
      );
      event.target.value = '';
      setImageFile(null);
      return;
    }

    setImageFile(file);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!isAuthenticated) {
      setErrorMessage('Please sign in to submit a map guide.');
      return;
    }
    if (!selectedGameId) {
      setErrorMessage('Please select a game or enter a game name.');
      return;
    }
    if (isCustomGame && !customGameName.trim()) {
      setErrorMessage('Please enter a game name.');
      return;
    }
    if (!title.trim()) {
      setErrorMessage('Guide title is required.');
      return;
    }
    if (!imageFile) {
      setErrorMessage('Please upload one main map image.');
      return;
    }
    if (!description.trim()) {
      setErrorMessage(
        'Please write a description explaining the locations and discoveries.'
      );
      return;
    }

    const formData = new FormData();
    if (isCustomGame) {
      formData.append('gameName', customGameName.trim());
    } else {
      formData.append('game', selectedGameId);
    }
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('image', imageFile);

    setSubmitting(true);
    try {
      const response = await submitMapGuide(formData);
      setSuccessMessage(
        response.message ??
          'Map guide published! It is now visible in Maps & Locations.'
      );
      setTitle('');
      setDescription('');
      setCustomGameName('');
      setImageFile(null);

      // Refresh catalog so newly entered games appear in the dropdown
      const refreshed = await fetchCatalogGames().catch(() => null);
      if (refreshed?.data) {
        setGames(refreshed.data);
      }

      onSuccess?.(response.data);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          'Unable to reach the backend server. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-map-guide-title"
    >
      <div className="gvx-scrollbar max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/12 bg-[#161920] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-white/8 pb-3.5">
          <div>
            <h2
              id="upload-map-guide-title"
              className="text-base sm:text-lg font-bold text-white"
            >
              Upload Map Guide
            </h2>
            <p className="mt-0.5 text-xs text-gray-400">
              Submit one main map image and a complete description of locations
              and discoveries.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload modal"
            className="rounded-md p-1.5 text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isAuthenticated ? (
          <div className="mt-5 flex flex-col items-center rounded-xl border border-white/10 bg-[#101216] p-6 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-white">
              Sign In Required to Submit Guides
            </h3>
            <p className="mt-1 max-w-sm text-xs text-gray-400">
              Sign in with your GameVerseX account to upload map guides and
              track your submissions.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                to="/signin"
                state={{ from: location }}
                onClick={onClose}
                className="rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff]"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                state={{ from: location }}
                onClick={onClose}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-gray-200 transition hover:bg-white/5"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            <div className="rounded-lg border border-white/8 bg-[#101216] px-3 py-2 text-[11px] text-gray-400">
              Submitting as{' '}
              <span className="font-semibold text-white">
                {user?.displayName || user?.username}
              </span>
            </div>

            {/* 1. Game (Catalog Select or Custom Game Name) */}
            <div>
              <label
                htmlFor="map-guide-game"
                className="mb-1.5 block text-xs font-semibold text-gray-200"
              >
                Game <span className="text-rose-400">*</span>
              </label>

              {(games.length > 0 || Boolean(defaultGameId)) && (
                <select
                  id="map-guide-game"
                  value={selectedGameId}
                  onChange={(e) => setSelectedGameId(e.target.value)}
                  disabled={loadingGames || submitting}
                  className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white focus:border-[#18a0fb] focus:outline-none disabled:opacity-60"
                  required
                >
                  <option value="">
                    {loadingGames ? 'Loading games catalog...' : 'Select a game'}
                  </option>
                  {defaultGameId &&
                    defaultGameName &&
                    !games.some((g) => g._id === defaultGameId) && (
                      <option value={defaultGameId}>{defaultGameName}</option>
                    )}
                  {games.map((g) => (
                    <option key={g._id} value={g._id}>
                      {g.name}
                    </option>
                  ))}
                  <option value={CUSTOM_GAME_OPTION}>
                    + Enter a new game name...
                  </option>
                </select>
              )}

              {isCustomGame && (
                <input
                  id={games.length === 0 && !defaultGameId ? 'map-guide-game' : 'map-guide-custom-game'}
                  type="text"
                  value={customGameName}
                  onChange={(e) => setCustomGameName(e.target.value)}
                  maxLength={140}
                  placeholder="Enter game name (e.g., Pokemon Red)"
                  disabled={submitting}
                  className={`${
                    games.length > 0 || Boolean(defaultGameId) ? 'mt-2' : ''
                  } w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none`}
                  required
                />
              )}
            </div>

            {/* 2. Guide Title */}
            <div>
              <label
                htmlFor="map-guide-title"
                className="mb-1.5 block text-xs font-semibold text-gray-200"
              >
                Guide Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="map-guide-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Leyndell Underground & Secret Passage Map"
                disabled={submitting}
                className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                required
              />
            </div>

            {/* 3. Map Image (One main image) */}
            <div>
              <label
                htmlFor="map-guide-image"
                className="mb-1.5 block text-xs font-semibold text-gray-200"
              >
                Map Image (JPEG, PNG, WebP · max 5 MB){' '}
                <span className="text-rose-400">*</span>
              </label>
              <label
                htmlFor="map-guide-image"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#101216] p-4 text-center transition hover:border-[#18a0fb]/70 hover:bg-[#131720]"
              >
                {previewUrl ? (
                  <div className="w-full">
                    <img
                      src={previewUrl}
                      alt="Map guide preview"
                      className="mx-auto max-h-52 w-full rounded-lg object-contain"
                    />
                    <span className="mt-2 block text-[11px] text-[#38bdf8]">
                      {imageFile?.name} — Click to replace image
                    </span>
                  </div>
                ) : (
                  <>
                    <ImagePlus className="h-7 w-7 text-gray-400" />
                    <span className="mt-2 text-xs font-medium text-gray-200">
                      Click to upload main map image
                    </span>
                    <span className="mt-0.5 text-[11px] text-gray-500">
                      One image up to 5 MB (JPEG, PNG, or WebP)
                    </span>
                  </>
                )}
                <input
                  id="map-guide-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={submitting}
                  className="sr-only"
                />
              </label>
            </div>

            {/* 4. Description */}
            <div>
              <label
                htmlFor="map-guide-description"
                className="mb-1.5 block text-xs font-semibold text-gray-200"
              >
                Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="map-guide-description"
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain all locations, routes, landmarks, hidden chests, and discoveries in your own words..."
                disabled={submitting}
                className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] leading-relaxed text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
                required
              />
            </div>

            {errorMessage && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 border-t border-white/8 pt-3.5">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-lg border border-white/15 bg-transparent px-4 py-2 text-xs font-medium text-gray-300 transition hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#18a0fb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#35b2ff] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{submitting ? 'Submitting...' : 'Submit Map Guide'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
