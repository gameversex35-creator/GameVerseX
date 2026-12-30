import { AlertCircle, RefreshCw } from 'lucide-react';
import { DiscoveryApiError } from '../services/discoveryApi';

export interface DiscoveryErrorStateProps {
  error: unknown;
  onRetry: () => void;
}

export function DiscoveryErrorState({ error, onRetry }: DiscoveryErrorStateProps) {
  const isApiError = error instanceof DiscoveryApiError;
  const code = isApiError ? error.code : 'CONNECTION_ERROR';
  const isNotConfigured = code === 'RAWG_NOT_CONFIGURED';

  const title = isNotConfigured
    ? 'RAWG API key required on the server'
    : code === 'GAME_NOT_FOUND'
      ? 'Game not found'
      : code === 'RATE_LIMITED' || code === 'LOCAL_RATE_LIMITED'
        ? 'Rate limit reached'
        : 'Unable to load live game data';

  const message =
    error instanceof Error
      ? error.message
      : 'An unexpected connection error occurred while contacting the Discovery API proxy.';

  return (
    <div
      role="alert"
      className="rounded-xl border border-[#31374A] bg-[#11131A] px-6 py-12 text-center sm:px-10"
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#60A5FA]">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>

      <h3 className="mt-4 font-display text-xl font-semibold text-[#F1F5F9]">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#A1A8BC]">
        {message}
      </p>

      {isNotConfigured ? (
        <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-[#6E768E]">
          Add <span className="font-mono text-[#A1A8BC]">RAWG_API_KEY</span> in your server environment secrets and restart or retry. No fake game titles or mock ratings are shown.
        </p>
      ) : null}

      <div className="mt-6 flex items-center justify-center">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#3B82F6] px-5 text-sm font-medium text-white whitespace-nowrap shrink-0 gv-transition hover:bg-[#2563EB] cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Retry connection</span>
        </button>
      </div>
    </div>
  );
}
