export type AuthMode = 'firebase' | 'legacy' | 'none';

export interface AuthUser {
  _id: string;
  username: string;
  displayName: string;
  email: string;
  isEmailVerified?: boolean;
  profileImage: string;
  bio: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSessionData {
  accessToken: string;
  user: AuthUser;
}
