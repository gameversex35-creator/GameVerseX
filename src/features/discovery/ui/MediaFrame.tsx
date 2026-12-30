import { useState, type ReactNode } from 'react';
import { Monitor } from 'lucide-react';

export interface MediaFrameProps {
  src: string;
  alt: string;
  aspectClassName?: string;
  className?: string;
  imgClassName?: string;
  overlayClassName?: string;
  children?: ReactNode;
  priority?: boolean;
}

/**
 * Resilient media wrapper that enforces aspect consistency and displays a styled
 * architectural fallback if an image asset fails to load.
 */
export function MediaFrame({
  src,
  alt,
  aspectClassName = 'aspect-[16/9]',
  className = '',
  imgClassName = '',
  overlayClassName,
  children,
  priority = false,
}: MediaFrameProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmedSrc = src.trim();
  const showImage = trimmedSrc.length > 0 && failedSrc !== trimmedSrc;

  return (
    <div
      className={`relative overflow-hidden bg-[#11131A] ${aspectClassName} ${className}`}
    >
      {showImage ? (
        <img
          src={trimmedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setFailedSrc(trimmedSrc)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#11131A] via-[#151A28] to-[#0E1018] p-6 text-center"
          role="img"
          aria-label={alt}
        >
          <Monitor className="h-7 w-7 text-[#6E768E]" strokeWidth={1.5} />
          <span className="max-w-xs text-xs text-[#6E768E]">{alt}</span>
        </div>
      )}

      {overlayClassName ? (
        <div className={`pointer-events-none absolute inset-0 ${overlayClassName}`} />
      ) : null}

      {children}
    </div>
  );
}
