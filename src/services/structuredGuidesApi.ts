import { apiRequest } from '../config/api';
import type { GuideHubType } from './guidesApi';
import type { StructuredGuideRecord } from '../types/structuredGuides';

interface UploadedImageItem {
  url: string;
  storageKey: string;
}

export async function uploadGuideImages(
  guideType: Exclude<GuideHubType, 'maps'>,
  files: File[]
): Promise<string[]> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('images', file);
  }

  const res = await apiRequest<{ ok: boolean; data: UploadedImageItem[] }>(
    `/guides/${guideType}/images`,
    {
      method: 'POST',
      body: formData,
    }
  );

  return (res.data ?? []).map((item) => item.url);
}

export function createStructuredGuide(
  guideType: Exclude<GuideHubType, 'maps'>,
  payload: Record<string, unknown>
) {
  return apiRequest<{
    ok: boolean;
    message?: string;
    data: StructuredGuideRecord;
  }>(`/guides/${guideType}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateStructuredGuide(
  guideType: Exclude<GuideHubType, 'maps'>,
  id: string,
  payload: Record<string, unknown>
) {
  return apiRequest<{
    ok: boolean;
    message?: string;
    data: StructuredGuideRecord;
  }>(`/guides/${guideType}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function fetchStructuredGuideById(
  guideType: Exclude<GuideHubType, 'maps'>,
  id: string
) {
  return apiRequest<{ ok: boolean; data: StructuredGuideRecord }>(
    `/guides/${guideType}/${encodeURIComponent(id)}`
  );
}
