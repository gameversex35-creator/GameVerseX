export type PluginStatus = 'pending' | 'published' | 'rejected' | 'archived';

export type PluginSortOption = 'newest' | 'highest_rated' | 'popular' | 'name';

export interface PluginPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PluginCategoryRecord {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder?: number;
  pluginCount?: number;
}

export interface PluginDeveloperSummary {
  _id: string;
  username: string;
  displayName: string;
  profileImage?: string;
  bio?: string;
  createdAt?: string;
}

export interface PluginRecord {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  developer: PluginDeveloperSummary | string;
  icon: string;
  coverImage?: string;
  screenshots?: string[];
  systemRequirements?: string;
  category: PluginCategoryRecord | string;
  version: string;
  downloadUrl?: string;
  featured?: boolean;
  downloadsCount: number;
  averageRating: number;
  reviewsCount: number;
  status: PluginStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PluginReviewRecord {
  _id: string;
  plugin: string;
  user: PluginDeveloperSummary;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface PluginRatingStats {
  averageRating: number;
  reviewsCount: number;
}

export interface PluginDiscoverData {
  featured: PluginRecord[];
  trending: PluginRecord[];
  popular: PluginRecord[];
  recent: PluginRecord[];
  highestRated: PluginRecord[];
  totals: {
    publishedCount: number;
    categoriesCount: number;
    totalDownloads: number;
    totalReviews: number;
  };
}

export interface PluginSubmitPayload {
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  version: string;
  icon: string;
  coverImage?: string;
  screenshots?: string[];
  systemRequirements?: string;
  downloadUrl: string;
}
