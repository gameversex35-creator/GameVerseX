import { apiRequest } from '../config/api';
import type {
  ApiGameSummary,
  AuthStatusResponse,
  MapGameCollectionItem,
  MapGuideComment,
  MapGuideRecord,
  PaginationMeta,
} from '../types/maps';

interface ListResponse<T> {
  ok: boolean;
  data: T;
  pagination?: PaginationMeta;
}

interface ItemResponse<T> {
  ok: boolean;
  data: T;
  message?: string;
}

export function fetchAuthStatus() {
  return apiRequest<AuthStatusResponse>('/auth/status');
}

export function fetchCatalogGames() {
  return apiRequest<ListResponse<ApiGameSummary[]>>('/games');
}

export function fetchGamesWithMapGuides(q = '', page = 1, limit = 12) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  params.set('page', String(page));
  params.set('limit', String(limit));
  return apiRequest<ListResponse<MapGameCollectionItem[]>>(
    `/guides/maps/games?${params.toString()}`
  );
}

export function fetchMapGuidesByGameSlug(
  slug: string,
  q = '',
  page = 1,
  limit = 12
) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  params.set('page', String(page));
  params.set('limit', String(limit));
  return apiRequest<
    ListResponse<{ game: ApiGameSummary; guides: MapGuideRecord[] }>
  >(`/guides/maps/game/${encodeURIComponent(slug)}?${params.toString()}`);
}

export function fetchPublishedMapGuideById(id: string) {
  return apiRequest<ItemResponse<MapGuideRecord>>(
    `/guides/maps/${encodeURIComponent(id)}`
  );
}

export function submitMapGuide(formData: FormData) {
  return apiRequest<ItemResponse<MapGuideRecord>>('/guides/maps', {
    method: 'POST',
    body: formData,
  });
}

export function likeMapGuide(id: string) {
  return apiRequest<ItemResponse<{ likesCount: number }>>(
    `/guides/maps/${encodeURIComponent(id)}/like`,
    { method: 'POST', body: JSON.stringify({}) }
  );
}

export function unlikeMapGuide(id: string) {
  return apiRequest<{ ok: boolean; likesCount: number }>(
    `/guides/maps/${encodeURIComponent(id)}/like`,
    { method: 'DELETE', body: JSON.stringify({}) }
  );
}

export function bookmarkMapGuide(id: string) {
  return apiRequest<ItemResponse<unknown>>(
    `/guides/maps/${encodeURIComponent(id)}/bookmark`,
    { method: 'POST', body: JSON.stringify({}) }
  );
}

export function removeMapGuideBookmark(id: string) {
  return apiRequest<{ ok: boolean; removed: boolean }>(
    `/guides/maps/${encodeURIComponent(id)}/bookmark`,
    { method: 'DELETE', body: JSON.stringify({}) }
  );
}

export function fetchMapGuideComments(id: string, page = 1, limit = 20) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<ListResponse<MapGuideComment[]>>(
    `/guides/maps/${encodeURIComponent(id)}/comments?${params.toString()}`
  );
}

export function postMapGuideComment(id: string, content: string) {
  return apiRequest<ItemResponse<MapGuideComment>>(
    `/guides/maps/${encodeURIComponent(id)}/comments`,
    {
      method: 'POST',
      body: JSON.stringify({ content }),
    }
  );
}
