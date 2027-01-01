import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { HttpError } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const LOCAL_UPLOADS_ROOT = env.uploadsDir
  ? path.resolve(env.uploadsDir)
  : path.resolve(__dirname, '../../uploads');
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_MIME_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
} as const;

export type AllowedImageMimeType = keyof typeof ALLOWED_IMAGE_MIME_TYPES;

export interface UploadedImageInput {
  buffer: Buffer;
  mimeType: string;
  size: number;
  folder?: string;
}

export interface StoredImageResult {
  url: string;
  storageKey: string;
  provider: string;
  isProductionReady: boolean;
}

export interface ImageStorageProvider {
  readonly providerName: string;
  readonly isProductionReady: boolean;
  saveImage(input: UploadedImageInput): Promise<StoredImageResult>;
  deleteImage(storageKey: string): Promise<void>;
}

/**
 * Verifies magic-byte file headers so spoofed extensions or MIME headers
 * (e.g. text/HTML/executable disguised as image/png) are rejected.
 */
export function validateImageBuffer(
  buffer: Buffer,
  mimeType: string,
  size: number
): AllowedImageMimeType {
  if (!buffer || buffer.length === 0 || size <= 0) {
    throw new HttpError(400, 'Uploaded image file is empty.');
  }

  if (size > MAX_IMAGE_SIZE_BYTES || buffer.length > MAX_IMAGE_SIZE_BYTES) {
    throw new HttpError(
      400,
      `Image file exceeds maximum allowed size of ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)} MB.`
    );
  }

  if (!(mimeType in ALLOWED_IMAGE_MIME_TYPES)) {
    throw new HttpError(
      400,
      'Invalid image format. Only JPEG, PNG, and WebP images are allowed.'
    );
  }

  const typedMime = mimeType as AllowedImageMimeType;

  if (typedMime === 'image/jpeg') {
    const isJpeg =
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
    if (!isJpeg) {
      throw new HttpError(400, 'Uploaded file content does not match JPEG format.');
    }
  } else if (typedMime === 'image/png') {
    const isPng =
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a;
    if (!isPng) {
      throw new HttpError(400, 'Uploaded file content does not match PNG format.');
    }
  } else if (typedMime === 'image/webp') {
    const isWebp =
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    if (!isWebp) {
      throw new HttpError(400, 'Uploaded file content does not match WebP format.');
    }
  }

  return typedMime;
}

/**
 * Local disk image storage.
 * - In development: stores files under `server/uploads` (or `UPLOADS_DIR`).
 * - In production: refuses writes with HTTP 503 unless `UPLOADS_DIR` is explicitly
 *   configured (e.g. a mounted Render Persistent Disk at `/var/data/uploads`).
 */
class LocalDiskImageStorageProvider implements ImageStorageProvider {
  readonly providerName = env.uploadsDir ? 'persistent-disk' : 'local-dev-disk';
  readonly isProductionReady = Boolean(env.uploadsDir);

  async saveImage(input: UploadedImageInput): Promise<StoredImageResult> {
    if (env.isProduction && !env.uploadsDir) {
      throw new HttpError(
        503,
        'Image uploads are currently disabled until persistent storage is configured.',
        'UPLOADS_DISABLED'
      );
    }

    const validMime = validateImageBuffer(
      input.buffer,
      input.mimeType,
      input.size
    );
    const ext = ALLOWED_IMAGE_MIME_TYPES[validMime];
    const safeFolder = (input.folder ?? 'guides').replace(/[^a-z0-9_-]/gi, '');
    const fileName = `${crypto.randomUUID()}${ext}`;
    const storageKey = `${safeFolder}/${fileName}`;
    const targetDir = path.join(LOCAL_UPLOADS_ROOT, safeFolder);
    const targetPath = path.join(targetDir, fileName);

    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(targetPath, input.buffer);

    return {
      url: `/uploads/${storageKey}`,
      storageKey,
      provider: this.providerName,
      isProductionReady: this.isProductionReady,
    };
  }

  async deleteImage(storageKey: string): Promise<void> {
    const normalized = path
      .normalize(storageKey)
      .replace(/^(\.\.(\/|\\|$))+/, '');
    const targetPath = path.join(LOCAL_UPLOADS_ROOT, normalized);
    if (!targetPath.startsWith(LOCAL_UPLOADS_ROOT)) {
      return;
    }
    await fs.rm(targetPath, { force: true });
  }
}

let activeStorageProvider: ImageStorageProvider =
  new LocalDiskImageStorageProvider();

export function setImageStorageProvider(provider: ImageStorageProvider): void {
  activeStorageProvider = provider;
}

export function getImageStorageProvider(): ImageStorageProvider {
  return activeStorageProvider;
}
