import { Calendar } from 'lucide-react';
import { MediaFrame } from '../../discovery/ui/MediaFrame';
import {
  formatNewsDate,
  sanitizeExternalHref,
  sanitizeHttpsImage,
} from '../services/newsHubApi';
import type { SteamGameUpdate } from '../types/newsHub.types';

export interface SteamUpdateCardProps {
  update: SteamGameUpdate;
}

export function SteamUpdateCard({ update }: SteamUpdateCardProps) {
  const safeHref = sanitizeExternalHref(update.url);
  const safeImg = sanitizeHttpsImage(update.gameImageUrl);
  const dateLabel = formatNewsDate(update.publishedAt);

  return (
    <article className="gvx-card group flex h-full flex-col overflow-hidden">
      {safeHref ? (
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/50"
        >
          <MediaFrame
            src={safeImg}
            alt={`${update.gameName} header artwork`}
            aspectClassName="aspect-[16/9]"
            overlayClassName="bg-gradient-to-t from-black/80 via-transparent to-transparent"
            imgClassName="gv-transition group-hover:scale-[1.03]"
          />
        </a>
      ) : (
        <MediaFrame
          src={safeImg}
          alt={`${update.gameName} header artwork`}
          aspectClassName="aspect-[16/9]"
        />
      )}

      <div className="flex flex-1 flex-col p-5">
        <p className="truncate text-xs">
          <span className="font-medium text-white">{update.gameName}</span>
          <span className="mx-1.5 text-white/25" aria-hidden="true">·</span>
          <span className="text-[#9a9a9a]">{update.category}</span>
        </p>

        <h3 className="mt-1.5 font-display text-base font-medium leading-snug tracking-[-0.02em] text-white">
          {safeHref ? (
            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="line-clamp-2 transition hover:text-[#d8d8d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
            >
              {update.title}
            </a>
          ) : (
            <span className="line-clamp-2">{update.title}</span>
          )}
        </h3>

        {update.excerpt ? (
          <p className="mt-2 mb-5 line-clamp-2 text-xs leading-relaxed text-[#9a9a9a]">
            {update.excerpt}
          </p>
        ) : (
          <div className="mb-5" />
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-3.5 text-xs">
          <span className="truncate text-[#9a9a9a]">
            {update.author ?? update.feedLabel}
          </span>

          <div className="flex shrink-0 items-center gap-3 tabular-nums">
            <span className="inline-flex items-center gap-1 text-[#767676]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dateLabel}</span>
            </span>

            {safeHref ? (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-white transition hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
                aria-label={`Open ${update.title} announcement on Steam`}
              >
                Open
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

export function SteamUpdateCardSkeleton() {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-[14px] border border-white/10 bg-[#0a0a0a]"
      aria-hidden="true"
    >
      <div className="aspect-[16/9] animate-pulse bg-[#111]" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-32 animate-pulse rounded bg-[#141414]" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-[#1a1a1a]" />
        <div className="h-3 w-full animate-pulse rounded bg-[#141414]" />
        <div className="flex items-center justify-between border-t border-white/8 pt-3.5">
          <div className="h-3 w-24 animate-pulse rounded bg-[#141414]" />
          <div className="h-3 w-24 animate-pulse rounded bg-[#141414]" />
        </div>
      </div>
    </div>
  );
}
