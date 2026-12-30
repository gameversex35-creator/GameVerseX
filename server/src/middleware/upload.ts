import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from '../services/imageStorage.service.js';
import { HttpError } from './errorHandler.js';

function createImageUpload(maxFiles: number) {
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: MAX_IMAGE_SIZE_BYTES,
      files: maxFiles,
    },
    fileFilter: (_req, file, cb) => {
      if (file.mimetype in ALLOWED_IMAGE_MIME_TYPES) {
        cb(null, true);
        return;
      }
      cb(
        new HttpError(
          400,
          'Unsupported image MIME type. Only JPEG, PNG, and WebP images are allowed.'
        )
      );
    },
  });
}

function wrapMulterHandler(
  middleware: (req: Request, res: Response, cb: (err: unknown) => void) => void
) {
  return (req: Request, res: Response, next: NextFunction) => {
    middleware(req, res, (err: unknown) => {
      if (!err) {
        next();
        return;
      }
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          next(
            new HttpError(
              400,
              `Image file is too large. Maximum allowed size is ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)} MB.`
            )
          );
          return;
        }
        if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
          next(new HttpError(400, 'Too many files uploaded in a single request.'));
          return;
        }
        next(new HttpError(400, `Upload error: ${err.message}`));
        return;
      }
      next(err);
    });
  };
}

export function uploadSingleImage(fieldName: string) {
  return wrapMulterHandler(createImageUpload(1).single(fieldName));
}

export function uploadMultipleImages(fieldName: string, maxCount = 10) {
  return wrapMulterHandler(createImageUpload(maxCount).array(fieldName, maxCount));
}
