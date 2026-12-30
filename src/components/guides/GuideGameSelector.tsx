import React, { useEffect, useState } from 'react';
import { fetchCatalogGames } from '../../services/mapsApi';
import type { ApiGameSummary } from '../../types/maps';

export const CUSTOM_GAME_VALUE = '__custom__';

interface GuideGameSelectorProps {
  selectedGameId: string;
  customGameName: string;
  onSelectGameId: (val: string) => void;
  onChangeCustomGameName: (val: string) => void;
  disabled?: boolean;
  defaultGameSlug?: string;
}

export const GuideGameSelector: React.FC<GuideGameSelectorProps> = ({
  selectedGameId,
  customGameName,
  onSelectGameId,
  onChangeCustomGameName,
  disabled = false,
  defaultGameSlug,
}) => {
  const [games, setGames] = useState<ApiGameSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetchCatalogGames();
        if (!active) return;
        const catalog = res.data ?? [];
        setGames(catalog);

        if (defaultGameSlug && !selectedGameId) {
          const match = catalog.find((g) => g.slug === defaultGameSlug);
          if (match) {
            onSelectGameId(match._id);
            return;
          }
        }
        if (catalog.length === 0 && !selectedGameId) {
          onSelectGameId(CUSTOM_GAME_VALUE);
        }
      } catch {
        if (active && !selectedGameId) {
          onSelectGameId(CUSTOM_GAME_VALUE);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [defaultGameSlug, onSelectGameId, selectedGameId]);

  const isCustom = selectedGameId === CUSTOM_GAME_VALUE;

  return (
    <div>
      <label
        htmlFor="structured-guide-game"
        className="mb-1.5 block text-xs font-semibold text-gray-200"
      >
        Game <span className="text-rose-400">*</span>
      </label>

      {games.length > 0 && (
        <select
          id="structured-guide-game"
          value={selectedGameId}
          onChange={(e) => onSelectGameId(e.target.value)}
          disabled={loading || disabled}
          className="w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white focus:border-[#18a0fb] focus:outline-none disabled:opacity-60"
          required
        >
          <option value="">
            {loading ? 'Loading games catalog...' : 'Select a game'}
          </option>
          {games.map((g) => (
            <option key={g._id} value={g._id}>
              {g.name}
            </option>
          ))}
          <option value={CUSTOM_GAME_VALUE}>+ Enter a new game name...</option>
        </select>
      )}

      {(isCustom || games.length === 0) && (
        <input
          id={games.length === 0 ? 'structured-guide-game' : 'structured-guide-custom-game'}
          type="text"
          value={customGameName}
          onChange={(e) => onChangeCustomGameName(e.target.value)}
          maxLength={140}
          placeholder="Enter game name (e.g., GTA V, Cyberpunk 2077, Minecraft)"
          disabled={disabled}
          className={`${games.length > 0 ? 'mt-2' : ''} w-full rounded-lg border border-white/12 bg-[#101216] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none`}
          required
        />
      )}
    </div>
  );
};
