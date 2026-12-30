import { useEffect, useState, type FormEvent } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import {
  DISCOVERY_GENRE_OPTIONS,
  DISCOVERY_METACRITIC_OPTIONS,
  DISCOVERY_PLATFORM_OPTIONS,
  DISCOVERY_RATING_OPTIONS,
  DISCOVERY_RELEASE_OPTIONS,
  DISCOVERY_SORT_OPTIONS,
  type DiscoverySortOption,
} from '../types/discovery.types';

export interface DiscoverySearchShellProps {
  query: string;
  genre: string;
  platform: string;
  releaseWindow: string;
  minRating: string;
  metacriticMin: string;
  sort: DiscoverySortOption;
  defaultPlatform: string;
  defaultSort: DiscoverySortOption;
  onUpdate: (next: {
    query?: string;
    genre?: string;
    platform?: string;
    releaseWindow?: string;
    minRating?: string;
    metacriticMin?: string;
    sort?: DiscoverySortOption;
  }) => void;
  onReset: () => void;
  isLoading?: boolean;
  autoFocus?: boolean;
}

export function DiscoverySearchShell({
  query,
  genre,
  platform,
  releaseWindow,
  minRating,
  metacriticMin,
  sort,
  defaultPlatform,
  defaultSort,
  onUpdate,
  onReset,
  isLoading = false,
  autoFocus = false,
}: DiscoverySearchShellProps) {
  const [draftQuery, setDraftQuery] = useState(query);
  const [prevPropQuery, setPrevPropQuery] = useState(query);
  const debouncedDraft = useDebouncedValue(draftQuery, 350);

  if (query !== prevPropQuery) {
    setPrevPropQuery(query);
    setDraftQuery(query);
  }

  // Sync debounced input back to URL-driven search params without bouncing stale values
  useEffect(() => {
    const trimmed = debouncedDraft.trim();
    if (trimmed !== query && draftQuery.trim() === trimmed) {
      onUpdate({ query: trimmed });
    }
  }, [debouncedDraft, draftQuery, query, onUpdate]);

  const hasActiveFilters =
    Boolean(query) ||
    genre !== 'all' ||
    platform !== defaultPlatform ||
    releaseWindow !== 'all' ||
    minRating !== '0' ||
    metacriticMin !== '0' ||
    sort !== defaultSort;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onUpdate({ query: draftQuery.trim() });
  };

  return (
    <div className="rounded-xl border border-[#222634] bg-[#11131A] p-5 sm:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-[#F1F5F9]">
          <SlidersHorizontal
            className="h-4 w-4 text-[#60A5FA]"
            aria-hidden="true"
          />
          <span>Search &amp; filters</span>
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={() => {
              setDraftQuery('');
              onReset();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A8BC] whitespace-nowrap shrink-0 gv-transition hover:text-[#F1F5F9] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-4 flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E768E]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={draftQuery}
            autoFocus={autoFocus}
            onChange={(event) => setDraftQuery(event.target.value)}
            placeholder="Search by game title, developer, or keyword..."
            aria-label="Search games"
            className="h-11 w-full rounded-lg border border-[#222634] bg-[#090A0F] pr-4 pl-10 text-sm text-[#F1F5F9] placeholder-[#6E768E] gv-transition focus:border-[#3B82F6] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-[#3B82F6] px-5 text-sm font-medium text-white whitespace-nowrap shrink-0 gv-transition hover:bg-[#2563EB] disabled:opacity-60 cursor-pointer"
        >
          Search
        </button>
      </form>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-[#8B93A9]">Genre</span>
          <select
            value={genre}
            onChange={(event) => onUpdate({ genre: event.target.value })}
            className="h-10 rounded-lg border border-[#222634] bg-[#090A0F] px-3 text-sm text-[#F1F5F9] gv-transition focus:border-[#3B82F6] focus:outline-none"
          >
            {DISCOVERY_GENRE_OPTIONS.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-[#8B93A9]">Platform</span>
          <select
            value={platform}
            onChange={(event) => onUpdate({ platform: event.target.value })}
            className="h-10 rounded-lg border border-[#222634] bg-[#090A0F] px-3 text-sm text-[#F1F5F9] gv-transition focus:border-[#3B82F6] focus:outline-none"
          >
            {DISCOVERY_PLATFORM_OPTIONS.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-[#8B93A9]">Release window</span>
          <select
            value={releaseWindow}
            onChange={(event) =>
              onUpdate({ releaseWindow: event.target.value })
            }
            className="h-10 rounded-lg border border-[#222634] bg-[#090A0F] px-3 text-sm text-[#F1F5F9] gv-transition focus:border-[#3B82F6] focus:outline-none"
          >
            {DISCOVERY_RELEASE_OPTIONS.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-[#8B93A9]">RAWG user rating</span>
          <select
            value={minRating}
            onChange={(event) => onUpdate({ minRating: event.target.value })}
            aria-label="Minimum RAWG user rating out of 5"
            className="h-10 rounded-lg border border-[#222634] bg-[#090A0F] px-3 text-sm text-[#F1F5F9] gv-transition focus:border-[#3B82F6] focus:outline-none"
          >
            {DISCOVERY_RATING_OPTIONS.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-[#8B93A9]">Metacritic score</span>
          <select
            value={metacriticMin}
            onChange={(event) =>
              onUpdate({ metacriticMin: event.target.value })
            }
            aria-label="Minimum Metacritic score out of 100"
            className="h-10 rounded-lg border border-[#222634] bg-[#090A0F] px-3 text-sm text-[#F1F5F9] gv-transition focus:border-[#3B82F6] focus:outline-none"
          >
            {DISCOVERY_METACRITIC_OPTIONS.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-[#8B93A9]">Sort order</span>
          <select
            value={sort}
            onChange={(event) =>
              onUpdate({ sort: event.target.value as DiscoverySortOption })
            }
            className="h-10 rounded-lg border border-[#222634] bg-[#090A0F] px-3 text-sm text-[#F1F5F9] gv-transition focus:border-[#3B82F6] focus:outline-none"
          >
            {DISCOVERY_SORT_OPTIONS.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
