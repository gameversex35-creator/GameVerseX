import { apiRequest } from '../config/api';
import type {
  PluginCategoryRecord,
  PluginDiscoverData,
  PluginPaginationMeta,
  PluginRatingStats,
  PluginRecord,
  PluginReviewRecord,
  PluginSortOption,
  PluginSubmitPayload,
} from '../types/plugins';

interface UploadedImageItem {
  url: string;
  storageKey: string;
}

export function fetchPluginCategories() {
  return apiRequest<{ ok: boolean; data: PluginCategoryRecord[] }>(
    '/plugins/categories'
  );
}

export function fetchDiscoverPlugins() {
  return apiRequest<{ ok: boolean; data: PluginDiscoverData }>(
    '/plugins/discover'
  );
}

export function fetchPlugins(params: {
  q?: string;
  category?: string;
  sort?: PluginSortOption;
  featured?: boolean;
  page?: number;
  limit?: number;
} = {}) {
  const qs = new URLSearchParams();
  if (params.q?.trim()) qs.set('q', params.q.trim());
  if (params.category && params.category !== 'all') {
    qs.set('category', params.category);
  }
  if (params.sort) qs.set('sort', params.sort);
  if (params.featured) qs.set('featured', 'true');
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));

  const query = qs.toString();
  return apiRequest<{
    ok: boolean;
    data: PluginRecord[];
    pagination: PluginPaginationMeta;
  }>(`/plugins${query ? `?${query}` : ''}`);
}

export function fetchPluginBySlug(slug: string) {
  return apiRequest<{
    ok: boolean;
    data: PluginRecord;
    viewerReview: PluginReviewRecord | null;
  }>(`/plugins/${encodeURIComponent(slug)}`);
}

export function fetchOwnPluginById(id: string) {
  return apiRequest<{ ok: boolean; data: PluginRecord }>(
    `/plugins/by-id/${encodeURIComponent(id)}`
  );
}

export function fetchMyPluginSubmissions(page = 1, limit = 20) {
  const qs = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<{
    ok: boolean;
    data: PluginRecord[];
    pagination: PluginPaginationMeta;
  }>(`/plugins/my-submissions?${qs.toString()}`);
}

export async function uploadPluginImages(files: File[]): Promise<string[]> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('images', file);
  }

  const res = await apiRequest<{ ok: boolean; data: UploadedImageItem[] }>(
    '/plugins/images',
    {
      method: 'POST',
      body: formData,
    }
  );

  return (res.data ?? []).map((item) => item.url);
}

export function submitPlugin(payload: PluginSubmitPayload) {
  return apiRequest<{
    ok: boolean;
    message?: string;
    data: PluginRecord;
  }>('/plugins', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updatePlugin(
  id: string,
  payload: Partial<PluginSubmitPayload>
) {
  return apiRequest<{
    ok: boolean;
    message?: string;
    data: PluginRecord;
  }>(`/plugins/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function trackPluginDownload(slug: string) {
  return apiRequest<{
    ok: boolean;
    data: { downloadUrl: string; downloadsCount: number };
  }>(`/plugins/${encodeURIComponent(slug)}/download`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export function fetchPluginReviews(slug: string, page = 1, limit = 20) {
  const qs = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<{
    ok: boolean;
    data: PluginReviewRecord[];
    pagination: PluginPaginationMeta;
  }>(`/plugins/${encodeURIComponent(slug)}/reviews?${qs.toString()}`);
}

export function submitPluginReview(
  slug: string,
  payload: { rating: number; comment: string }
) {
  return apiRequest<{
    ok: boolean;
    message?: string;
    data: PluginReviewRecord;
    stats: PluginRatingStats;
  }>(`/plugins/${encodeURIComponent(slug)}/reviews`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updatePluginReview(
  slug: string,
  reviewId: string,
  payload: { rating?: number; comment?: string }
) {
  return apiRequest<{
    ok: boolean;
    message?: string;
    data: PluginReviewRecord;
    stats: PluginRatingStats;
  }>(
    `/plugins/${encodeURIComponent(slug)}/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
}

export function deletePluginReview(slug: string, reviewId: string) {
  return apiRequest<{
    ok: boolean;
    message?: string;
    stats: PluginRatingStats;
  }>(
    `/plugins/${encodeURIComponent(slug)}/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: 'DELETE',
    }
  );
}
