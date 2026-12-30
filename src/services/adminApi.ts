import { apiRequest } from '../config/api';
import type {
  AdminGuideItem,
  AdminListResponse,
  AdminOverviewStats,
  AdminPluginFilterStatus,
  AdminPluginItem,
  AdminPluginListResponse,
  AdminUserRecord,
  UserRole,
} from '../types/admin';

export function fetchAdminOverview() {
  return apiRequest<{ ok: boolean; data: AdminOverviewStats }>(
    '/admin/overview'
  );
}

export function fetchAdminMapGuides(
  status: 'pending' | 'published' | 'rejected' | 'all' = 'pending',
  page = 1,
  q = ''
) {
  const params = new URLSearchParams({
    status,
    page: String(page),
    limit: '20',
  });
  if (q.trim()) params.set('q', q.trim());

  return apiRequest<AdminListResponse<AdminGuideItem>>(
    `/admin/guides/maps?${params.toString()}`
  );
}

export function moderateMapGuide(
  id: string,
  status: 'published' | 'rejected'
) {
  return apiRequest<{ ok: boolean; message: string; data: AdminGuideItem }>(
    `/admin/guides/maps/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
}

export function fetchAdminUsers(page = 1, q = '') {
  const params = new URLSearchParams({
    page: String(page),
    limit: '25',
  });
  if (q.trim()) params.set('q', q.trim());

  return apiRequest<AdminListResponse<AdminUserRecord>>(
    `/admin/users?${params.toString()}`
  );
}

export function updateAdminUserRole(userId: string, role: UserRole) {
  return apiRequest<{ ok: boolean; message: string; data: AdminUserRecord }>(
    `/admin/users/${encodeURIComponent(userId)}/role`,
    {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }
  );
}

export function fetchAdminPlugins(
  status: AdminPluginFilterStatus = 'pending',
  page = 1,
  q = ''
) {
  const params = new URLSearchParams({
    status,
    page: String(page),
    limit: '20',
  });
  if (q.trim()) params.set('q', q.trim());

  return apiRequest<AdminPluginListResponse>(
    `/admin/plugins?${params.toString()}`
  );
}

export function moderatePlugin(
  id: string,
  status: 'published' | 'rejected'
) {
  return apiRequest<{ ok: boolean; message: string; data: AdminPluginItem }>(
    `/admin/plugins/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
}
