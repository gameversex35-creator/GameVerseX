import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import {
  GameModel,
  GuideBookmarkModel,
  GuideCommentModel,
  GuideLikeModel,
} from '../models/index.js';
import { resolveGuideType } from '../services/guideRegistry.service.js';
import { getImageStorageProvider } from '../services/imageStorage.service.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  escapeRegex,
  parsePagination,
  sanitizePlainText,
} from '../utils/sanitize.js';

const COMMENT_MIN = 2;
const COMMENT_MAX = 2000;

function assertValidObjectId(value: string, label: string): void {
  if (!mongoose.isValidObjectId(value)) {
    throw new HttpError(400, `Invalid ${label} identifier.`);
  }
}

function slugifyGameName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

/**
 * Returns games that have at least one published guide of the requested type
 * (`maps`, `levels`, `optimization_guides`, `tips_tricks`), with guide counts.
 */
export async function listGamesWithPublishedGuides(
  req: Request,
  res: Response
): Promise<void> {
  const { model } = resolveGuideType(String(req.params.type ?? 'maps'));
  const queryText = sanitizePlainText(req.query.q);
  const { page, limit, skip } = parsePagination(
    req.query.page,
    req.query.limit,
    12,
    48
  );

  const pipeline: mongoose.PipelineStage[] = [
    { $match: { status: 'published' } },
    {
      $group: {
        _id: '$game',
        guideCount: { $sum: 1 },
        latestGuideAt: { $max: '$createdAt' },
      },
    },
    {
      $lookup: {
        from: GameModel.collection.name,
        localField: '_id',
        foreignField: '_id',
        as: 'gameDoc',
      },
    },
    { $unwind: '$gameDoc' },
  ];

  if (queryText) {
    const regex = new RegExp(escapeRegex(queryText), 'i');
    pipeline.push({
      $match: {
        $or: [
          { 'gameDoc.name': regex },
          { 'gameDoc.genres': regex },
          { 'gameDoc.developer': regex },
        ],
      },
    });
  }

  pipeline.push(
    {
      $project: {
        _id: '$gameDoc._id',
        name: '$gameDoc.name',
        slug: '$gameDoc.slug',
        coverImage: '$gameDoc.coverImage',
        developer: '$gameDoc.developer',
        genres: '$gameDoc.genres',
        guideCount: 1,
        latestGuideAt: 1,
      },
    },
    { $sort: { guideCount: -1, latestGuideAt: -1, name: 1 } },
    {
      $facet: {
        items: [{ $skip: skip }, { $limit: limit }],
        meta: [{ $count: 'total' }],
      },
    }
  );

  const [result] = await model.aggregate<{
    items: Record<string, unknown>[];
    meta: { total: number }[];
  }>(pipeline);

  const items = result?.items ?? [];
  const total = result?.meta?.[0]?.total ?? 0;

  res.json({
    ok: true,
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

/**
 * Returns a specific game (by slug) and its published guides for the requested type.
 */
export async function listPublishedGuidesByGameSlug(
  req: Request,
  res: Response
): Promise<void> {
  const { model } = resolveGuideType(String(req.params.type ?? 'maps'));
  const slug = sanitizePlainText(req.params.slug).toLowerCase();
  if (!slug) {
    throw new HttpError(400, 'Game slug is required.');
  }

  const game = await GameModel.findOne({ slug })
    .select('name slug description coverImage developer publisher genres')
    .lean();

  if (!game) {
    throw new HttpError(404, 'Game not found.');
  }

  const queryText = sanitizePlainText(req.query.q);
  const { page, limit, skip } = parsePagination(
    req.query.page,
    req.query.limit,
    12,
    48
  );

  const filter: Record<string, unknown> = {
    game: game._id,
    status: 'published',
  };

  if (queryText) {
    const regex = new RegExp(escapeRegex(queryText), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const [guides, total] = await Promise.all([
    model
      .find(filter)
      .populate('author', 'username displayName profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    model.countDocuments(filter),
  ]);

  res.json({
    ok: true,
    data: {
      game,
      guides,
    },
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

/**
 * Lists published guides for a given guide type (`maps`, `levels`,
 * `optimization_guides`, `tips_tricks`). Only `published` guides are publicly visible.
 */
export async function listPublishedGuides(
  req: Request,
  res: Response
): Promise<void> {
  const { model } = resolveGuideType(String(req.params.type ?? ''));
  const { game, author } = req.query;
  const queryText = sanitizePlainText(req.query.q);
  const { page, limit, skip } = parsePagination(
    req.query.page,
    req.query.limit,
    12,
    48
  );

  const filter: Record<string, unknown> = { status: 'published' };

  if (typeof game === 'string' && game.trim()) {
    const cleanGame = game.trim();
    if (mongoose.isValidObjectId(cleanGame)) {
      filter.game = cleanGame;
    } else {
      const gameDoc = await GameModel.findOne({
        slug: cleanGame.toLowerCase(),
      })
        .select('_id')
        .lean();
      if (!gameDoc) {
        res.json({
          ok: true,
          data: [],
          pagination: { page, limit, total: 0, totalPages: 1 },
        });
        return;
      }
      filter.game = gameDoc._id;
    }
  }

  if (typeof author === 'string' && author.trim()) {
    assertValidObjectId(author.trim(), 'author');
    filter.author = author.trim();
  }

  if (queryText) {
    const regex = new RegExp(escapeRegex(queryText), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const [guides, total] = await Promise.all([
    model
      .find(filter)
      .populate('game', 'name slug coverImage')
      .populate('author', 'username displayName profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    model.countDocuments(filter),
  ]);

  res.json({
    ok: true,
    data: guides,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

/**
 * Retrieves a single published guide with populated game and author details.
 * Pending or rejected guides are never accessible from this public endpoint.
 */
export async function getPublishedGuideById(
  req: Request,
  res: Response
): Promise<void> {
  const { guideType, model } = resolveGuideType(String(req.params.type ?? ''));
  const guideId = String(req.params.id ?? '');
  assertValidObjectId(guideId, 'guide');

  const guide = await model
    .findOneAndUpdate(
      { _id: guideId, status: 'published' },
      { $inc: { views: 1 } },
      { returnDocument: 'after' }
    )
    .populate('game', 'name slug coverImage developer')
    .populate('author', 'username displayName profileImage bio')
    .lean();

  if (!guide) {
    throw new HttpError(404, 'Published guide not found.');
  }

  let viewerHasLiked = false;
  let viewerHasBookmarked = false;
  if (req.authUser?.id) {
    const [likeDoc, bookmarkDoc] = await Promise.all([
      GuideLikeModel.findOne({
        user: req.authUser.id,
        guideId,
        guideType,
      })
        .select('_id')
        .lean(),
      GuideBookmarkModel.findOne({
        user: req.authUser.id,
        guideId,
        guideType,
      })
        .select('_id')
        .lean(),
    ]);
    viewerHasLiked = Boolean(likeDoc);
    viewerHasBookmarked = Boolean(bookmarkDoc);
  }

  res.json({
    ok: true,
    data: {
      ...(guide as Record<string, unknown>),
      viewerHasLiked,
      viewerHasBookmarked,
    },
  });
}

/**
 * Submits a new guide (authenticated users only) with ONE main uploaded image
 * and ONE overall description. Author identity is derived strictly from
 * req.authUser, and status is always forced to `pending`.
 */
export async function createGuide(req: Request, res: Response): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const { guideType, model } = resolveGuideType(String(req.params.type ?? ''));
  const title = sanitizePlainText(req.body?.title);
  const gameId = sanitizePlainText(req.body?.game);
  const gameName = sanitizePlainText(req.body?.gameName);
  const description = sanitizePlainText(req.body?.description);

  if (!title) {
    throw new HttpError(400, 'Guide title is required.');
  }

  if (!gameId && !gameName) {
    throw new HttpError(400, 'Please select a game or enter a game name.');
  }

  let customSlug = '';
  if (gameId) {
    assertValidObjectId(gameId, 'game');
  } else {
    if (gameName.length < 2 || gameName.length > 140) {
      throw new HttpError(
        400,
        'Game name must be between 2 and 140 characters.'
      );
    }
    customSlug = slugifyGameName(gameName);
    if (!customSlug) {
      throw new HttpError(
        400,
        'Please enter a valid game name containing letters or numbers.'
      );
    }
  }

  if (!description) {
    throw new HttpError(400, 'Description is required.');
  }

  if (!req.file) {
    throw new HttpError(
      400,
      'One main map image file is required (JPEG, PNG, or WebP, max 5 MB).'
    );
  }

  if (gameId) {
    const existingGame = await GameModel.findById(gameId).select('_id').lean();
    if (!existingGame) {
      throw new HttpError(404, 'Selected game does not exist.');
    }
  }

  const storage = getImageStorageProvider();
  const storedImage = await storage.saveImage({
    buffer: req.file.buffer,
    mimeType: req.file.mimetype,
    size: req.file.size,
    folder:
      guideType === 'map'
        ? 'maps'
        : guideType === 'level'
          ? 'levels'
          : guideType === 'optimization_guide'
            ? 'optimization'
            : guideType === 'tips_trick'
              ? 'tips'
              : 'guides',
  });

  try {
    let resolvedGameId: unknown = gameId;

    if (!resolvedGameId) {
      let gameDoc = await GameModel.findOne({ slug: customSlug })
        .select('_id')
        .lean();

      if (!gameDoc) {
        try {
          const createdGame = await GameModel.create({
            name: gameName,
            slug: customSlug,
            description: `Community guides and maps for ${gameName}.`,
            coverImage: storedImage.url,
            developer: 'Community Catalog',
            publisher: 'Community Catalog',
          });
          gameDoc = { _id: createdGame._id };
        } catch (createErr) {
          if (
            typeof createErr === 'object' &&
            createErr !== null &&
            'code' in createErr &&
            (createErr as { code?: number }).code === 11000
          ) {
            gameDoc = await GameModel.findOne({ slug: customSlug })
              .select('_id')
              .lean();
          } else {
            throw createErr;
          }
        }
      }

      if (!gameDoc) {
        throw new HttpError(500, 'Unable to resolve game catalog record.');
      }
      resolvedGameId = gameDoc._id;
    }

    const created = await model.create({
      title,
      game: resolvedGameId,
      author: authUserId,
      image: storedImage.url,
      description,
      status: 'published',
    });

    const populated = await model
      .findById(created._id)
      .populate('game', 'name slug coverImage')
      .populate('author', 'username displayName profileImage')
      .lean();

    res.status(201).json({
      ok: true,
      message: 'Map guide published! It is now visible in Maps & Locations.',
      data: populated ?? created,
    });
  } catch (err) {
    await storage.deleteImage(storedImage.storageKey).catch(() => undefined);
    throw err;
  }
}

export async function likeGuide(req: Request, res: Response): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const { guideType, guideModelName, model } = resolveGuideType(
    String(req.params.type ?? '')
  );
  const guideId = String(req.params.id ?? '');
  assertValidObjectId(guideId, 'guide');

  const guide = await model
    .findOne({ _id: guideId, status: 'published' })
    .select('_id')
    .lean();
  if (!guide) {
    throw new HttpError(404, 'Published guide not found.');
  }

  const like = await GuideLikeModel.create({
    user: authUserId,
    guideId,
    guideType,
    guideModel: guideModelName,
  });

  const updated = await model
    .findByIdAndUpdate(
      guideId,
      { $inc: { likesCount: 1 } },
      { returnDocument: 'after' }
    )
    .select('likesCount')
    .lean();

  res.status(201).json({
    ok: true,
    data: {
      like,
      likesCount: (updated as { likesCount?: number } | null)?.likesCount ?? 1,
    },
  });
}

export async function unlikeGuide(req: Request, res: Response): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const { guideType, model } = resolveGuideType(String(req.params.type ?? ''));
  const guideId = String(req.params.id ?? '');
  assertValidObjectId(guideId, 'guide');

  const removed = await GuideLikeModel.findOneAndDelete({
    user: authUserId,
    guideId,
    guideType,
  });

  if (removed) {
    await model.updateOne(
      { _id: guideId, likesCount: { $gt: 0 } },
      { $inc: { likesCount: -1 } }
    );
  }

  const updated = await model.findById(guideId).select('likesCount').lean();

  res.json({
    ok: true,
    removed: Boolean(removed),
    likesCount: (updated as { likesCount?: number } | null)?.likesCount ?? 0,
  });
}

export async function bookmarkGuide(
  req: Request,
  res: Response
): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const { guideType, guideModelName, model } = resolveGuideType(
    String(req.params.type ?? '')
  );
  const guideId = String(req.params.id ?? '');
  assertValidObjectId(guideId, 'guide');

  const guide = await model
    .findOne({ _id: guideId, status: 'published' })
    .select('_id')
    .lean();
  if (!guide) {
    throw new HttpError(404, 'Published guide not found.');
  }

  const bookmark = await GuideBookmarkModel.create({
    user: authUserId,
    guideId,
    guideType,
    guideModel: guideModelName,
  });

  res.status(201).json({ ok: true, data: bookmark });
}

export async function removeBookmark(
  req: Request,
  res: Response
): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const { guideType } = resolveGuideType(String(req.params.type ?? ''));
  const guideId = String(req.params.id ?? '');
  assertValidObjectId(guideId, 'guide');

  const removed = await GuideBookmarkModel.findOneAndDelete({
    user: authUserId,
    guideId,
    guideType,
  });

  res.json({ ok: true, removed: Boolean(removed) });
}

export async function listGuideComments(
  req: Request,
  res: Response
): Promise<void> {
  const { guideType, model } = resolveGuideType(String(req.params.type ?? ''));
  const guideId = String(req.params.id ?? '');
  assertValidObjectId(guideId, 'guide');

  const guide = await model
    .findOne({ _id: guideId, status: 'published' })
    .select('_id')
    .lean();
  if (!guide) {
    throw new HttpError(404, 'Published guide not found.');
  }

  const { page, limit, skip } = parsePagination(
    req.query.page,
    req.query.limit,
    20,
    100
  );

  const [comments, total] = await Promise.all([
    GuideCommentModel.find({
      guideId,
      guideType,
      status: 'active',
    })
      .populate('user', 'username displayName profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    GuideCommentModel.countDocuments({
      guideId,
      guideType,
      status: 'active',
    }),
  ]);

  res.json({
    ok: true,
    data: comments,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

export async function addGuideComment(
  req: Request,
  res: Response
): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const { guideType, guideModelName, model } = resolveGuideType(
    String(req.params.type ?? '')
  );
  const guideId = String(req.params.id ?? '');
  assertValidObjectId(guideId, 'guide');

  const content = sanitizePlainText(req.body?.content);
  if (content.length < COMMENT_MIN || content.length > COMMENT_MAX) {
    throw new HttpError(
      400,
      `Comment must be between ${COMMENT_MIN} and ${COMMENT_MAX} characters.`
    );
  }

  const guide = await model
    .findOne({ _id: guideId, status: 'published' })
    .select('_id')
    .lean();
  if (!guide) {
    throw new HttpError(404, 'Published guide not found.');
  }

  const comment = await GuideCommentModel.create({
    user: authUserId,
    guideId,
    guideType,
    guideModel: guideModelName,
    content,
  });

  await model.updateOne({ _id: guideId }, { $inc: { commentsCount: 1 } });

  const populated = await GuideCommentModel.findById(comment._id)
    .populate('user', 'username displayName profileImage')
    .lean();

  res.status(201).json({ ok: true, data: populated ?? comment });
}
