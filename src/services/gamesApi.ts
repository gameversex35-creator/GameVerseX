import { apiRequest } from '../config/api';
import type { ApiGameSummary } from '../types/maps';

export interface GameCatalogItem extends ApiGameSummary {
  platforms?: string[];
  releaseDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export function fetchGamesCatalog(params: {
  q?: string;
  genre?: string;
  platform?: string;
} = {}) {
  const qs = new URLSearchParams();
  if (params.q?.trim()) qs.set('q', params.q.trim());
  if (params.genre?.trim()) qs.set('genre', params.genre.trim());
  if (params.platform?.trim()) qs.set('platform', params.platform.trim());
  const query = qs.toString();
  return apiRequest<{ ok: boolean; data: GameCatalogItem[] }>(
    `/games${query ? `?${query}` : ''}`
  );
}
