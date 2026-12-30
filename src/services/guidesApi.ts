import { apiRequest } from '../config/api';
import type {
  ApiGameSummary,
  MapGameCollectionItem,
  MapGuideComment,
  MapGuideRecord,
  PaginationMeta,
} from '../types/maps';

export type GuideHubType = 'maps' | 'levels' | 'optimization_guides' | 'tips_tricks';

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

export function fetchGamesWithGuides(
  guideType: GuideHubType,
  q = '',
  page = 1,
  limit = 12
) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  params.set('page', String(page));
  params.set('limit', String(limit));
  return apiRequest<ListResponse<MapGameCollectionItem[]>>(
    `/guides/${guideType}/games?${params.toString()}`
  );
}

export function fetchGuidesByGameSlug(
  guideType: GuideHubType,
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
  >(
    `/guides/${guideType}/game/${encodeURIComponent(slug)}?${params.toString()}`
  );
}

export function fetchPublishedGuides(
  guideType: GuideHubType,
  q = '',
  page = 1,
  limit = 6
) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  params.set('page', String(page));
  params.set('limit', String(limit));
  return apiRequest<ListResponse<MapGuideRecord[]>>(
    `/guides/${guideType}?${params.toString()}`
  );
}

export function fetchPublishedGuideById(guideType: GuideHubType, id: string) {
  return apiRequest<ItemResponse<MapGuideRecord>>(
    `/guides/${guideType}/${encodeURIComponent(id)}`
  );
}

export function submitGuide(guideType: GuideHubType, formData: FormData) {
  return apiRequest<ItemResponse<MapGuideRecord>>(`/guides/${guideType}`, {
    method: 'POST',
    body: formData,
  });
}

export function likeGuide(guideType: GuideHubType, id: string) {
  return apiRequest<ItemResponse<{ likesCount: number }>>(
    `/guides/${guideType}/${encodeURIComponent(id)}/like`,
    { method: 'POST', body: JSON.stringify({}) }
  );
}

export function unlikeGuide(guideType: GuideHubType, id: string) {
  return apiRequest<{ ok: boolean; likesCount: number }>(
    `/guides/${guideType}/${encodeURIComponent(id)}/like`,
    { method: 'DELETE', body: JSON.stringify({}) }
  );
}

export function bookmarkGuide(guideType: GuideHubType, id: string) {
  return apiRequest<ItemResponse<unknown>>(
    `/guides/${guideType}/${encodeURIComponent(id)}/bookmark`,
    { method: 'POST', body: JSON.stringify({}) }
  );
}

export function removeGuideBookmark(guideType: GuideHubType, id: string) {
  return apiRequest<{ ok: boolean; removed: boolean }>(
    `/guides/${guideType}/${encodeURIComponent(id)}/bookmark`,
    { method: 'DELETE', body: JSON.stringify({}) }
  );
}

export function fetchGuideComments(
  guideType: GuideHubType,
  id: string,
  page = 1,
  limit = 20
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<ListResponse<MapGuideComment[]>>(
    `/guides/${guideType}/${encodeURIComponent(id)}/comments?${params.toString()}`
  );
}

export function postGuideComment(
  guideType: GuideHubType,
  id: string,
  content: string
) {
  return apiRequest<ItemResponse<MapGuideComment>>(
    `/guides/${guideType}/${encodeURIComponent(id)}/comments`,
    {
      method: 'POST',
      body: JSON.stringify({ content }),
    }
  );
}
