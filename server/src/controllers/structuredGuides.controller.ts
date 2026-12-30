import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { GameModel } from '../models/index.js';
import { resolveGuideType } from '../services/guideRegistry.service.js';
import { getImageStorageProvider } from '../services/imageStorage.service.js';
import { HttpError } from '../middleware/errorHandler.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { createGuide as createLegacySingleImageGuide } from './guides.controller.js';

function slugifyGameName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

function resolveUploadFolder(guideType: string): string {
  if (guideType === 'level') return 'levels';
  if (guideType === 'optimization_guide') return 'optimization';
  if (guideType === 'tips_trick') return 'tips';
  return 'guides';
}

function sanitizeImageUrl(raw: unknown): string {
  const url = sanitizePlainText(raw);
  if (!url) return '';
  if (
    url.startsWith('/uploads/') ||
    url.startsWith('https://') ||
    url.startsWith('http://')
  ) {
    return url;
  }
  throw new HttpError(400, 'Invalid image URL.');
}

function sanitizeImageList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => sanitizeImageUrl(item))
    .filter((url) => url.length > 0)
    .slice(0, 20);
}

function sanitizeStringArray(raw: unknown, maxItems = 30): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => sanitizePlainText(item))
    .filter((s) => s.length > 0)
    .slice(0, maxItems);
}

function validateAndSanitizeLevels(rawLevels: unknown) {
  if (!Array.isArray(rawLevels) || rawLevels.length === 0) {
    throw new HttpError(400, 'Please add at least one level to the walkthrough.');
  }

  return rawLevels.map((lvl, lvlIdx) => {
    const item = (lvl ?? {}) as Record<string, unknown>;
    const title = sanitizePlainText(item.title);
    if (!title) {
      throw new HttpError(400, `Level ${lvlIdx + 1}: title is required.`);
    }

    const description = sanitizePlainText(item.description);
    const completionTips = sanitizeStringArray(item.completionTips, 20);

    if (!Array.isArray(item.steps) || item.steps.length === 0) {
      throw new HttpError(
        400,
        `Level ${lvlIdx + 1} ("${title}"): please add at least one walkthrough step.`
      );
    }

    const steps = item.steps.map((st, stIdx) => {
      const stepObj = (st ?? {}) as Record<string, unknown>;
      const heading = sanitizePlainText(stepObj.heading);
      const explanation = sanitizePlainText(stepObj.explanation);
      if (!heading) {
        throw new HttpError(
          400,
          `Level ${lvlIdx + 1}, Step ${stIdx + 1}: heading is required.`
        );
      }
      if (!explanation) {
        throw new HttpError(
          400,
          `Level ${lvlIdx + 1}, Step ${stIdx + 1}: explanation is required.`
        );
      }

      return {
        heading,
        explanation,
        images: sanitizeImageList(stepObj.images),
        notes: sanitizePlainText(stepObj.notes),
      };
    });

    return {
      title,
      description,
      completionTips,
      steps,
    };
  });
}

function validateAndSanitizeOptimizationSections(rawSections: unknown) {
  if (!Array.isArray(rawSections) || rawSections.length === 0) {
    throw new HttpError(
      400,
      'Please add at least one configuration section.'
    );
  }

  return rawSections.map((sec, secIdx) => {
    const item = (sec ?? {}) as Record<string, unknown>;
    const title = sanitizePlainText(item.title);
    if (!title) {
      throw new HttpError(400, `Section ${secIdx + 1}: title is required.`);
    }

    const description = sanitizePlainText(item.description);
    const images = sanitizeImageList(item.images);

    if (!Array.isArray(item.settings) || item.settings.length === 0) {
      throw new HttpError(
        400,
        `Section ${secIdx + 1} ("${title}"): please add at least one setting entry.`
      );
    }

    const settings = item.settings.map((st, stIdx) => {
      const settingObj = (st ?? {}) as Record<string, unknown>;
      const settingName = sanitizePlainText(settingObj.settingName);
      const recommendedValue = sanitizePlainText(settingObj.recommendedValue);
      const explanation = sanitizePlainText(settingObj.explanation);

      if (!settingName) {
        throw new HttpError(
          400,
          `Section ${secIdx + 1}, Setting ${stIdx + 1}: setting name is required.`
        );
      }
      if (!recommendedValue) {
        throw new HttpError(
          400,
          `Section ${secIdx + 1}, Setting ${stIdx + 1}: recommended value is required.`
        );
      }

      return {
        settingName,
        recommendedValue,
        explanation,
      };
    });

    return {
      title,
      description,
      settings,
      images,
    };
  });
}

function validateAndSanitizeTips(rawTips: unknown) {
  if (!Array.isArray(rawTips) || rawTips.length === 0) {
    throw new HttpError(400, 'Please add at least one tip or trick.');
  }

  return rawTips.map((tip, idx) => {
    const item = (tip ?? {}) as Record<string, unknown>;
    const title = sanitizePlainText(item.title);
    const category = sanitizePlainText(item.category) || 'Other';
    const explanation = sanitizePlainText(item.explanation);

    if (!title) {
      throw new HttpError(400, `Tip ${idx + 1}: title is required.`);
    }
    if (!explanation) {
      throw new HttpError(400, `Tip ${idx + 1}: explanation is required.`);
    }

    return {
      title,
      category,
      explanation,
      images: sanitizeImageList(item.images),
      notes: sanitizeStringArray(item.notes, 20),
    };
  });
}

async function resolveOrCreateGame(
  rawGameId: unknown,
  rawGameName: unknown,
  fallbackCoverImage: string
) {
  const gameId = sanitizePlainText(rawGameId);
  const gameName = sanitizePlainText(rawGameName);

  if (gameId) {
    if (!mongoose.isValidObjectId(gameId)) {
      throw new HttpError(400, 'Invalid game identifier.');
    }
    const existing = await GameModel.findById(gameId).select('_id').lean();
    if (!existing) {
      throw new HttpError(404, 'Selected game does not exist.');
    }
    return existing._id;
  }

  if (gameName.length < 2 || gameName.length > 140) {
    throw new HttpError(
      400,
      'Please select a game or enter a game name (2–140 characters).'
    );
  }

  const slug = slugifyGameName(gameName);
  if (!slug) {
    throw new HttpError(
      400,
      'Please enter a valid game name containing letters or numbers.'
    );
  }

  let gameDoc = await GameModel.findOne({ slug }).select('_id').lean();
  if (!gameDoc) {
    try {
      const createdGame = await GameModel.create({
        name: gameName,
        slug,
        description: `Community guides for ${gameName}.`,
        coverImage: fallbackCoverImage,
        developer: 'Community Catalog',
        publisher: 'Community Catalog',
      });
      gameDoc = { _id: createdGame._id };
    } catch (err) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        (err as { code?: number }).code === 11000
      ) {
        gameDoc = await GameModel.findOne({ slug }).select('_id').lean();
      } else {
        throw err;
      }
    }
  }

  if (!gameDoc) {
    throw new HttpError(500, 'Unable to resolve game catalog record.');
  }

  return gameDoc._id;
}

/**
 * Multi-image upload endpoint for structured guide editors (levels, optimization, tips).
 */
export async function uploadGuideImages(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.authUser?.id) {
    throw new HttpError(401, 'Authentication required.');
  }

  const { guideType } = resolveGuideType(String(req.params.type ?? ''));
  if (guideType === 'map') {
    throw new HttpError(
      400,
      'Maps & Locations uses the single-image upload endpoint.'
    );
  }

  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    throw new HttpError(400, 'Please select at least one image to upload.');
  }

  const storage = getImageStorageProvider();
  const folder = resolveUploadFolder(guideType);
  const uploaded: { url: string; storageKey: string }[] = [];

  try {
    for (const file of files) {
      const stored = await storage.saveImage({
        buffer: file.buffer,
        mimeType: file.mimetype,
        size: file.size,
        folder,
      });
      uploaded.push({
        url: stored.url,
        storageKey: stored.storageKey,
      });
    }

    res.status(201).json({
      ok: true,
      data: uploaded,
    });
  } catch (err) {
    await Promise.all(
      uploaded.map((item) =>
        storage.deleteImage(item.storageKey).catch(() => undefined)
      )
    );
    throw err;
  }
}

/**
 * Dispatches POST /api/guides/:type:
 * - Maps & Locations -> delegates untouched to legacy createGuide
 * - Levels, Optimization Guides, Tips & Tricks -> creates structured multi-section guide
 */
export async function handleCreateGuide(
  req: Request,
  res: Response
): Promise<void> {
  const { guideType, model } = resolveGuideType(String(req.params.type ?? ''));

  if (guideType === 'map') {
    await createLegacySingleImageGuide(req, res);
    return;
  }

  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const title = sanitizePlainText(req.body?.title);
  if (!title) {
    throw new HttpError(400, 'Guide title is required.');
  }

  const coverImage = sanitizeImageUrl(
    req.body?.coverImage || req.body?.image
  );
  if (!coverImage) {
    throw new HttpError(400, 'A guide cover image is required.');
  }

  const introduction = sanitizePlainText(req.body?.introduction);
  const rawDescription = sanitizePlainText(req.body?.description);
  const description = rawDescription || introduction;
  if (!description) {
    throw new HttpError(400, 'Overall guide description is required.');
  }

  const structuredPayload: Record<string, unknown> = {};

  if (guideType === 'level') {
    structuredPayload.levels = validateAndSanitizeLevels(req.body?.levels);
  } else if (guideType === 'optimization_guide') {
    const hw = (req.body?.hardwareRequirements ?? {}) as Record<string, unknown>;
    structuredPayload.hardwareRequirements = {
      cpu: sanitizePlainText(hw.cpu),
      gpu: sanitizePlainText(hw.gpu),
      ram: sanitizePlainText(hw.ram),
      targetFps: sanitizePlainText(hw.targetFps),
    };
    structuredPayload.sections = validateAndSanitizeOptimizationSections(
      req.body?.sections
    );
  } else if (guideType === 'tips_trick') {
    structuredPayload.tips = validateAndSanitizeTips(req.body?.tips);
  }

  const resolvedGameId = await resolveOrCreateGame(
    req.body?.game,
    req.body?.gameName,
    coverImage
  );

  const created = await model.create({
    title,
    game: resolvedGameId,
    author: authUserId,
    image: coverImage,
    coverImage,
    introduction,
    description,
    status: 'published',
    ...structuredPayload,
  });

  const populated = await model
    .findById(created._id)
    .populate('game', 'name slug coverImage')
    .populate('author', 'username displayName profileImage')
    .lean();

  res.status(201).json({
    ok: true,
    message: 'Guide published! It is now visible publicly.',
    data: populated ?? created,
  });
}

/**
 * Allows the guide author (verified via req.authUser.id) to update their
 * structured guide (levels, optimization_guides, tips_tricks).
 * Does not delete existing images from disk on update.
 */
export async function updateStructuredGuide(
  req: Request,
  res: Response
): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const { guideType, model } = resolveGuideType(String(req.params.type ?? ''));
  if (guideType === 'map') {
    throw new HttpError(
      400,
      'Maps & Locations guides cannot be modified through the structured editor.'
    );
  }

  const guideId = String(req.params.id ?? '');
  if (!mongoose.isValidObjectId(guideId)) {
    throw new HttpError(400, 'Invalid guide identifier.');
  }

  const existing = await model.findById(guideId).lean();
  if (!existing) {
    throw new HttpError(404, 'Guide not found.');
  }

  if (String((existing as { author?: unknown }).author) !== authUserId) {
    throw new HttpError(403, 'Forbidden: you can only edit your own guides.');
  }

  const updates: Record<string, unknown> = {};

  if (req.body?.title !== undefined) {
    const title = sanitizePlainText(req.body.title);
    if (!title) {
      throw new HttpError(400, 'Guide title is required.');
    }
    updates.title = title;
  }

  if (req.body?.coverImage !== undefined || req.body?.image !== undefined) {
    const coverImage = sanitizeImageUrl(
      req.body?.coverImage ?? req.body?.image
    );
    if (!coverImage) {
      throw new HttpError(400, 'Cover image cannot be empty.');
    }
    updates.coverImage = coverImage;
    updates.image = coverImage;
  }

  if (req.body?.introduction !== undefined) {
    updates.introduction = sanitizePlainText(req.body.introduction);
  }

  if (req.body?.description !== undefined) {
    const description = sanitizePlainText(req.body.description);
    if (!description) {
      throw new HttpError(400, 'Overall description is required.');
    }
    updates.description = description;
  }

  if (guideType === 'level' && req.body?.levels !== undefined) {
    updates.levels = validateAndSanitizeLevels(req.body.levels);
  }

  if (guideType === 'optimization_guide') {
    if (req.body?.hardwareRequirements !== undefined) {
      const hw = (req.body.hardwareRequirements ?? {}) as Record<
        string,
        unknown
      >;
      updates.hardwareRequirements = {
        cpu: sanitizePlainText(hw.cpu),
        gpu: sanitizePlainText(hw.gpu),
        ram: sanitizePlainText(hw.ram),
        targetFps: sanitizePlainText(hw.targetFps),
      };
    }
    if (req.body?.sections !== undefined) {
      updates.sections = validateAndSanitizeOptimizationSections(
        req.body.sections
      );
    }
  }

  if (guideType === 'tips_trick' && req.body?.tips !== undefined) {
    updates.tips = validateAndSanitizeTips(req.body.tips);
  }

  const updated = await model
    .findByIdAndUpdate(
      guideId,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    )
    .populate('game', 'name slug coverImage')
    .populate('author', 'username displayName profileImage bio')
    .lean();

  res.json({
    ok: true,
    message: 'Guide updated successfully.',
    data: updated,
  });
}
