import React, { useState } from 'react';
import { X } from 'lucide-react';
import { resolveMediaUrl } from '../../config/api';

interface ImageGalleryGridProps {
  images: string[];
  altPrefix: string;
}

export const ImageGalleryGrid: React.FC<ImageGalleryGridProps> = ({
  images,
  altPrefix,
}) => {
  const [activeImage, setActiveImage] = useState<string | null>(null);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div
        className={`mt-3 grid gap-2.5 ${
          images.length === 1
            ? 'grid-cols-1 max-w-xl'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {images.map((url, idx) => (
          <button
            key={`${url}-${idx}`}
            type="button"
            onClick={() => setActiveImage(url)}
            className="group overflow-hidden rounded-xl border border-white/10 bg-[#0d0f12] text-left transition hover:border-[#18a0fb]/60"
          >
            <img
              src={resolveMediaUrl(url)}
              alt={`${altPrefix} image ${idx + 1}`}
              className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          </button>
        ))}
      </div>

      {activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setActiveImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setActiveImage(null)}
            aria-label="Close image preview"
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={resolveMediaUrl(activeImage)}
            alt={altPrefix}
            className="max-h-[88dvh] max-w-[92vw] rounded-xl border border-white/15 object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};
