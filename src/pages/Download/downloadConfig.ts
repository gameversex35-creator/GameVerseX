export type WindowsReleaseStatus = 'in_development' | 'available';

export interface WindowsDownloadConfig {
  applicationName: string;
  platformLabel: string;
  status: WindowsReleaseStatus;
  /** Populate only when the official tested Windows installer is ready. */
  downloadUrl: string | null;
  fileName: string | null;
  description: string;
  pendingNote: string;
}

/**
 * Centralized download configuration for GameVerseX Desktop.
 * To activate the Windows download later, set `status` to `'available'`
 * and provide the real verified installer `downloadUrl`.
 */
export const WINDOWS_DOWNLOAD: WindowsDownloadConfig = {
  applicationName: 'GameVerseX for Windows',
  platformLabel: 'Windows Desktop Application',
  status: 'in_development',
  downloadUrl: null,
  fileName: null,
  description:
    'Download GameVerseX for Windows. Our desktop gaming application is currently under development and will be available here after development and testing are complete.',
  pendingNote:
    'The Windows application is currently under development. The official installer will be available after testing.',
};

export interface FuturePlatformItem {
  id: 'macos' | 'linux';
  name: string;
  status: 'Planned for Future';
}

export const FUTURE_PLATFORMS: readonly FuturePlatformItem[] = [
  {
    id: 'macos',
    name: 'macOS',
    status: 'Planned for Future',
  },
  {
    id: 'linux',
    name: 'Linux',
    status: 'Planned for Future',
  },
] as const;
