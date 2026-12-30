import React, { useId, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { ApiError, resolveMediaUrl } from '../../config/api';
import type { GuideHubType } from '../../services/guidesApi';
import { uploadGuideImages } from '../../services/structuredGuidesApi';

interface MultiImageUploaderProps {
  guideType: Exclude<GuideHubType, 'maps'>;
  images: string[];
  onChange: (nextImages: string[]) => void;
  maxImages?: number;
  label?: string;
  helperText?: string;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export const MultiImageUploader: React.FC<MultiImageUploaderProps> = ({
  guideType,
  images,
  onChange,
  maxImages = 10,
  label = 'Images',
  helperText = 'JPEG, PNG, or WebP · max 5 MB per image',
}) => {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFilesSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setError(null);
    const selected = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (selected.length === 0) return;

    if (images.length + selected.length > maxImages) {
      setError(`Maximum ${maxImages} image(s) allowed here.`);
      return;
    }

    for (const file of selected) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError('Only JPEG, PNG, and WebP images are supported.');
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setError(`"${file.name}" exceeds the 5 MB limit.`);
        return;
      }
    }

    setUploading(true);
    try {
      const urls = await uploadGuideImages(guideType, selected);
      if (maxImages === 1) {
        onChange(urls.slice(0, 1));
      } else {
        onChange([...images, ...urls]);
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to upload image(s).'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = (index: number) => {
    onChange(images.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-gray-200">{label}</span>
        <span className="text-[11px] text-gray-500">{helperText}</span>
      </div>

      {images.length > 0 && (
        <div
          className={`grid gap-2.5 ${
            maxImages === 1
              ? 'grid-cols-1'
              : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'
          }`}
        >
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative overflow-hidden rounded-lg border border-white/10 bg-[#0d0f12]"
            >
              <img
                src={resolveMediaUrl(url)}
                alt={`Uploaded preview ${idx + 1}`}
                className={
                  maxImages === 1
                    ? 'max-h-52 w-full object-contain'
                    : 'aspect-[16/10] w-full object-cover'
                }
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                aria-label={`Remove image ${idx + 1}`}
                className="absolute top-1.5 right-1.5 rounded-md bg-black/75 p-1.5 text-rose-300 opacity-90 transition hover:bg-rose-600 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {(maxImages === 1 || images.length < maxImages) && (
        <label
          htmlFor={inputId}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#101216] px-4 py-3 text-xs font-medium text-gray-300 transition hover:border-[#18a0fb]/70 hover:bg-[#141923]"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#38bdf8]" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <ImagePlus className="h-4 w-4 text-[#38bdf8]" />
              <span>
                {maxImages === 1
                  ? images.length > 0
                    ? 'Replace Cover Image'
                    : 'Upload Cover Image'
                  : 'Add Images'}
              </span>
            </>
          )}
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple={maxImages > 1}
            disabled={uploading}
            onChange={(e) => void handleFilesSelected(e)}
            className="sr-only"
          />
        </label>
      )}

      {error && <p className="text-[11px] text-rose-400">{error}</p>}
    </div>
  );
};
