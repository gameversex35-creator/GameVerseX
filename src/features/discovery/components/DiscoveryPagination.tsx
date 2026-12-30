import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface DiscoveryPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  itemCount: number;
  pageSize: number;
  totalIsExact: boolean;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  onPageChange: (nextPage: number) => void;
  disabled?: boolean;
}

export function DiscoveryPagination({
  page,
  totalPages,
  totalItems,
  itemCount,
  pageSize,
  totalIsExact,
  hasNextPage,
  hasPreviousPage,
  onPageChange,
  disabled = false,
}: DiscoveryPaginationProps) {
  if (!hasPreviousPage && !hasNextPage && totalPages <= 1) {
    return null;
  }

  const start = itemCount > 0 ? (page - 1) * pageSize + 1 : 0;
  const end = itemCount > 0 ? start + itemCount - 1 : 0;

  return (
    <nav
      aria-label="Catalogue pagination"
      className="flex flex-col gap-4 border-t border-[#222634] pt-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-xs text-[#8B93A9] tabular-nums">
        {itemCount === 0
          ? `Page ${page} contains no matching games`
          : totalIsExact
            ? `Showing ${start.toLocaleString()}–${end.toLocaleString()} of ${totalItems.toLocaleString()} games`
            : `Showing ${start.toLocaleString()}–${end.toLocaleString()} (${itemCount} matching on this page · filtered scan)`}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={disabled || !hasPreviousPage}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#222634] bg-[#11131A] px-3.5 text-sm font-medium text-[#F1F5F9] whitespace-nowrap shrink-0 gv-transition hover:border-[#31374A] hover:bg-[#161923] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <span className="px-3 text-sm text-[#A1A8BC] tabular-nums whitespace-nowrap">
          {totalIsExact ? `Page ${page} of ${totalPages}` : `Page ${page}`}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || !hasNextPage}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#222634] bg-[#11131A] px-3.5 text-sm font-medium text-[#F1F5F9] whitespace-nowrap shrink-0 gv-transition hover:border-[#31374A] hover:bg-[#161923] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
