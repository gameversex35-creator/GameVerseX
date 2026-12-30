import type { PaginationMeta } from './maps';

export const USER_ROLE_OPTIONS = [
  'user',
  'creator',
  'developer',
  'moderator',
  'admin',
] as const;

export type UserRole = (typeof USER_ROLE_OPTIONS)[number];

export interface AdminOverviewStats {
  totalUsers: number;
  totalGuides: number;
  pendingGuides: number;
  publishedGuides: number;
  rejectedGuides: number;
  totalPlugins?: number;
  pendingPlugins?: number;
  publishedPlugins?: number;
  rejectedPlugins?: number;
}

export type AdminPluginFilterStatus = 'pending' | 'published' | 'rejected';

export interface AdminPluginItem {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  icon: string;
  coverImage?: string;
  screenshots?: string[];
  systemRequirements?: string;
  version: string;
  downloadUrl?: string;
  status: 'pending' | 'published' | 'rejected' | 'archived';
  createdAt: string;
  updatedAt: string;
  category?: {
    _id: string;
    name: string;
    slug: string;
  };
  developer?: {
    _id: string;
    username: string;
    displayName: string;
    email?: string;
    profileImage?: string;
    role?: UserRole;
  };
}

export interface AdminPluginListResponse {
  ok: boolean;
  data: AdminPluginItem[];
  counts: {
    pending: number;
    published: number;
    rejected: number;
  };
  pagination?: PaginationMeta;
}

export interface AdminGuideItem {
  _id: string;
  title: string;
  description: string;
  image: string;
  status: 'pending' | 'published' | 'rejected';
  createdAt: string;
  updatedAt: string;
  game?: {
    _id: string;
    name: string;
    slug: string;
    coverImage?: string;
  };
  author?: {
    _id: string;
    username: string;
    displayName: string;
    email?: string;
    profileImage?: string;
  };
}

export interface AdminUserRecord {
  _id: string;
  username: string;
  displayName: string;
  email: string;
  profileImage?: string;
  bio?: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface AdminListResponse<T> {
  ok: boolean;
  data: T[];
  pagination?: PaginationMeta;
}
