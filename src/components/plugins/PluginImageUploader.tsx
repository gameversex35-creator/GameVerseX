import React, { useId, useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { resolveMediaUrl } from '../../config/api';
import { uploadPluginImages } from '../../services/pluginsApi';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

interface PluginImageUploaderProps {
  images: string[];
  onChange: (nextImages: string[]) => void;
  label: string;
  helperText?: string;
  maxImages?: number;
  disabled?: boolean;
  aspectClass?: string;
}

export const PluginImageUploader: React.FC<PluginImageUploaderProps> = ({
  images,
  onChange,
  label,
  helperText = 'JPEG, PNG, or WebP · Max 5 MB per image',
  maxImages = 1,
  disabled = false,
  aspectClass = 'aspect-video',
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSingle = maxImages === 1;
  const remaining = Math.max(0, maxImages - images.length);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    if (fileList.length === 0) return;

    setError(null);

    if (!isSingle && fileList.length > remaining) {
      setError(`You can upload at most ${remaining} more image(s).`);
      return;
    }

    for (const file of fileList) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(
          `"${file.name}" is not a supported image format (JPEG, PNG, or WebP only).`
        );
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setError(`"${file.name}" exceeds the 5 MB file size limit.`);
        return;
      }
    }

    setUploading(true);
    try {
      const urls = await uploadPluginImages(
        isSingle ? [fileList[0]] : fileList
      );
      if (isSingle) {
        onChange(urls.slice(0, 1));
      } else {
        onChange([...images, ...urls].slice(0, maxImages));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to upload image(s).'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-gray-200">{label}</span>
        {!isSingle && (
          <span className="text-[11px] text-gray-500">
            {images.length} / {maxImages}
          </span>
        )}
      </div>

      {images.length > 0 && (
        <div
          className={
            isSingle
              ? 'w-full max-w-xs'
              : 'grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4'
          }
        >
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className={`group relative overflow-hidden rounded-xl border border-white/12 bg-[#0d1015] ${aspectClass}`}
            >
              <img
                src={resolveMediaUrl(url)}
                alt={`${label} preview ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                  className="absolute top-1.5 right-1.5 rounded-lg bg-black/75 p-1.5 text-rose-300 transition hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {(isSingle || remaining > 0) && (
        <div>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple={!isSingle}
            disabled={disabled || uploading}
            onChange={(e) => void handleFiles(e)}
            className="hidden"
          />
          <label
            htmlFor={inputId}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/20 bg-[#101216] px-3.5 py-2 text-xs font-medium text-gray-300 transition hover:border-[#18a0fb] hover:text-white ${
              disabled || uploading ? 'pointer-events-none opacity-60' : ''
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#18a0fb]" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4 text-[#38bdf8]" />
                <span>
                  {isSingle && images.length > 0
                    ? 'Replace Image'
                    : isSingle
                      ? 'Choose Image'
                      : 'Add Screenshot(s)'}
                </span>
              </>
            )}
          </label>
          <p className="mt-1 text-[11px] text-gray-500">{helperText}</p>
        </div>
      )}

      {error && (
        <p className="text-xs text-rose-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
