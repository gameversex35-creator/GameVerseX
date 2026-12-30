export interface AuthStatusResponse {
  ok: boolean;
  authConfigured: boolean;
  authenticated: boolean;
  hasBearerToken: boolean;
  user: {
    id: string;
    username?: string;
    role?: string;
  } | null;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiGameSummary {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  coverImage: string;
  developer?: string;
  publisher?: string;
  genres?: string[];
}

export interface MapGameCollectionItem extends ApiGameSummary {
  guideCount: number;
  latestGuideAt?: string;
}

export interface GuideAuthorSummary {
  _id: string;
  username: string;
  displayName: string;
  profileImage?: string;
  bio?: string;
}

export interface MapGuideRecord {
  _id: string;
  title: string;
  game: ApiGameSummary | string;
  author: GuideAuthorSummary;
  image: string;
  coverImage?: string;
  description: string;
  status: 'pending' | 'published' | 'rejected';
  likesCount: number;
  commentsCount: number;
  views: number;
  viewerHasLiked?: boolean;
  viewerHasBookmarked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MapGuideComment {
  _id: string;
  user: GuideAuthorSummary;
  content: string;
  createdAt: string;
}
