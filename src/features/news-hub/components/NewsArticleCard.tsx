import { Calendar, ExternalLink } from 'lucide-react';
import { MediaFrame } from '../../discovery/ui/MediaFrame';
import {
  formatNewsDate,
  sanitizeExternalHref,
  sanitizeHttpsImage,
} from '../services/newsHubApi';
import type { NewsArticle } from '../types/newsHub.types';

export interface NewsArticleCardProps {
  article: NewsArticle;
}

export function FeaturedNewsCard({ article }: NewsArticleCardProps) {
  const safeHref = sanitizeExternalHref(article.url);
  const safeImg = sanitizeHttpsImage(article.imageUrl);
  const dateLabel = formatNewsDate(article.publishedAt);

  return (
    <article className="gvx-card group grid overflow-hidden lg:grid-cols-12 lg:items-stretch">
      <div className="lg:col-span-7">
        {safeHref ? (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="block h-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/50"
          >
            <MediaFrame
              src={safeImg}
              alt={article.title}
              aspectClassName="aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[300px]"
              overlayClassName="bg-gradient-to-t from-black/75 via-transparent to-transparent"
              imgClassName="gv-transition group-hover:scale-[1.02]"
              priority
            />
          </a>
        ) : (
          <MediaFrame
            src={safeImg}
            alt={article.title}
            aspectClassName="aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[300px]"
            priority
          />
        )}
      </div>

      <div className="flex flex-col p-6 sm:p-8 lg:col-span-5">
        <p className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-white">
          <span className="gvx-chip px-2 py-0.5">Featured</span>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span>{article.sourceName}</span>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span className="text-[#9a9a9a]">{article.category}</span>
        </p>

        <h2 className="mt-3.5 font-display text-2xl font-medium leading-snug tracking-[-0.03em] text-white">
          {safeHref ? (
            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#d8d8d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
            >
              {article.title}
            </a>
          ) : (
            article.title
          )}
        </h2>

        {article.excerpt ? (
          <p className="mt-3 mb-6 line-clamp-4 text-sm leading-relaxed text-[#9a9a9a]">
            {article.excerpt}
          </p>
        ) : (
          <div className="mb-6" />
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div className="flex min-w-0 items-center gap-3 text-xs text-[#9a9a9a] tabular-nums">
            <span className="truncate">{article.author ?? article.sourceName}</span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[#767676]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dateLabel}</span>
            </span>
          </div>

          {safeHref ? (
            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-white transition hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
            >
              <span>Read article</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function NewsArticleCard({ article }: NewsArticleCardProps) {
  const safeHref = sanitizeExternalHref(article.url);
  const safeImg = sanitizeHttpsImage(article.imageUrl);
  const dateLabel = formatNewsDate(article.publishedAt);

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
            alt={article.title}
            aspectClassName="aspect-[16/9]"
            overlayClassName="bg-gradient-to-t from-black/80 via-transparent to-transparent"
            imgClassName="gv-transition group-hover:scale-[1.03]"
          />
        </a>
      ) : (
        <MediaFrame
          src={safeImg}
          alt={article.title}
          aspectClassName="aspect-[16/9]"
        />
      )}

      <div className="flex flex-1 flex-col p-5">
        <p className="truncate text-xs">
          <span className="font-medium text-white">{article.sourceName}</span>
          <span className="mx-1.5 text-white/25" aria-hidden="true">·</span>
          <span className="text-[#9a9a9a]">{article.category}</span>
        </p>

        <h3 className="mt-1.5 font-display text-base font-medium leading-snug tracking-[-0.02em] text-white">
          {safeHref ? (
            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="line-clamp-2 transition hover:text-[#d8d8d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
            >
              {article.title}
            </a>
          ) : (
            <span className="line-clamp-2">{article.title}</span>
          )}
        </h3>

        {article.excerpt ? (
          <p className="mt-2 mb-5 line-clamp-2 text-xs leading-relaxed text-[#9a9a9a]">
            {article.excerpt}
          </p>
        ) : (
          <div className="mb-5" />
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-3.5 text-xs">
          <span className="truncate text-[#9a9a9a]">
            {article.author ?? article.sourceName}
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
                aria-label={`Open ${article.title} on ${article.sourceName}`}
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

export function NewsArticleCardSkeleton() {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-[14px] border border-white/10 bg-[#0a0a0a]"
      aria-hidden="true"
    >
      <div className="aspect-[16/9] animate-pulse bg-[#111]" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-28 animate-pulse rounded bg-[#141414]" />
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
