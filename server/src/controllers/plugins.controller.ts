import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import {
  PluginCategoryModel,
  PluginModel,
  PluginReviewModel,
} from '../models/index.js';
import { HttpError } from '../middleware/errorHandler.js';
import { getImageStorageProvider } from '../services/imageStorage.service.js';
import {
  escapeRegex,
  parsePagination,
  sanitizePlainText,
} from '../utils/sanitize.js';

const MAX_PLUGIN_SCREENSHOTS = 8;
const MAX_REVIEW_COMMENT_LENGTH = 2000;
const PLUGIN_PUBLIC_POPULATE = [
  { path: 'developer', select: 'username displayName profileImage bio createdAt' },
  { path: 'category', select: 'name slug description' },
];

function assertValidObjectId(value: string, label: string): void {
  if (!mongoose.isValidObjectId(value)) {
    throw new HttpError(400, `Invalid ${label} identifier.`);
  }
}

function slugifyPluginName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110);
}

async function generateUniquePluginSlug(name: string): Promise<string> {
  const base = slugifyPluginName(name) || 'plugin';
  let candidate = base;
  let counter = 2;

  while (await PluginModel.exists({ slug: candidate })) {
    candidate = `${base}-${counter}`.slice(0, 140);
    counter += 1;
    if (counter > 500) {
      candidate = `${base}-${Date.now()}`.slice(0, 140);
      break;
    }
  }
  return candidate;
}

function sanitizeImageUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') && !trimmed.includes('..')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeDownloadUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeScreenshots(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const urls: string[] = [];
  for (const item of raw) {
    const clean = sanitizeImageUrl(item);
    if (clean && !urls.includes(clean)) {
      urls.push(clean);
    }
    if (urls.length >= MAX_PLUGIN_SCREENSHOTS) break;
  }
  return urls;
}

function parseRating(value: unknown): number {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    throw new HttpError(400, 'Rating must be a whole number between 1 and 5.');
  }
  return num;
}

async function recalculatePluginRatings(pluginId: mongoose.Types.ObjectId) {
  const statsAgg = await PluginReviewModel.aggregate<{
    _id: null;
    avg: number;
    count: number;
  }>([
    { $match: { plugin: pluginId } },
    {
      $group: {
        _id: null,
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const count = statsAgg[0]?.count ?? 0;
  const averageRating = count > 0 ? Math.round((statsAgg[0].avg ?? 0) * 10) / 10 : 0;

  await PluginModel.updateOne(
    { _id: pluginId },
    { $set: { averageRating, reviewsCount: count } }
  );

  return { averageRating, reviewsCount: count };
}

/**
 * GET /api/plugins/categories
 * Lists all extensible plugin categories with real published plugin counts.
 */
export async function listPluginCategories(
  _req: Request,
  res: Response
): Promise<void> {
  const [categories, counts] = await Promise.all([
    PluginCategoryModel.find().sort({ sortOrder: 1, name: 1 }).lean(),
    PluginModel.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map<string, number>();
  for (const row of counts) {
    countMap.set(String(row._id), row.count);
  }

  const enriched = categories.map((cat) => ({
    ...cat,
    pluginCount: countMap.get(String(cat._id)) ?? 0,
  }));

  res.json({ ok: true, data: enriched });
}

/**
 * GET /api/plugins/discover
 * Returns real MongoDB-backed marketplace sections (zero fabricated items or stats).
 */
export async function discoverPlugins(
  _req: Request,
  res: Response
): Promise<void> {
  const publishedFilter = { status: 'published' };

  const [featured, trending, popular, recent, highestRated, totalsAgg] =
    await Promise.all([
      PluginModel.find({ ...publishedFilter, featured: true })
        .populate(PLUGIN_PUBLIC_POPULATE)
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      PluginModel.find({
        ...publishedFilter,
        $or: [{ downloadsCount: { $gt: 0 } }, { reviewsCount: { $gt: 0 } }],
      })
        .populate(PLUGIN_PUBLIC_POPULATE)
        .sort({ downloadsCount: -1, reviewsCount: -1, averageRating: -1, createdAt: -1 })
        .limit(6)
        .lean(),
      PluginModel.find({ ...publishedFilter, downloadsCount: { $gt: 0 } })
        .populate(PLUGIN_PUBLIC_POPULATE)
        .sort({ downloadsCount: -1, createdAt: -1 })
        .limit(6)
        .lean(),
      PluginModel.find(publishedFilter)
        .populate(PLUGIN_PUBLIC_POPULATE)
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      PluginModel.find({ ...publishedFilter, reviewsCount: { $gt: 0 } })
        .populate(PLUGIN_PUBLIC_POPULATE)
        .sort({ averageRating: -1, reviewsCount: -1, createdAt: -1 })
        .limit(6)
        .lean(),
      PluginModel.aggregate<{
        _id: null;
        publishedCount: number;
        totalDownloads: number;
        totalReviews: number;
      }>([
        { $match: publishedFilter },
        {
          $group: {
            _id: null,
            publishedCount: { $sum: 1 },
            totalDownloads: { $sum: { $ifNull: ['$downloadsCount', 0] } },
            totalReviews: { $sum: { $ifNull: ['$reviewsCount', 0] } },
          },
        },
      ]),
    ]);

  const categoriesCount = await PluginCategoryModel.countDocuments();

  res.json({
    ok: true,
    data: {
      featured,
      trending,
      popular,
      recent,
      highestRated,
      totals: {
        publishedCount: totalsAgg[0]?.publishedCount ?? 0,
        categoriesCount,
        totalDownloads: totalsAgg[0]?.totalDownloads ?? 0,
        totalReviews: totalsAgg[0]?.totalReviews ?? 0,
      },
    },
  });
}

/**
 * GET /api/plugins
 * Lists published plugins with server-side search, category filtering (ID or slug),
 * sorting (newest, highest_rated, popular, name), and pagination.
 */
export async function listPlugins(req: Request, res: Response): Promise<void> {
  const { category, q, sort, featured, page: pageQ, limit: limitQ } = req.query;
  const { page, limit, skip } = parsePagination(pageQ, limitQ, 12, 50);

  const filter: Record<string, unknown> = { status: 'published' };

  if (typeof category === 'string' && category.trim() && category.trim() !== 'all') {
    const catParam = category.trim();
    if (mongoose.isValidObjectId(catParam)) {
      filter.category = new mongoose.Types.ObjectId(catParam);
    } else {
      const catDoc = await PluginCategoryModel.findOne({
        slug: catParam.toLowerCase(),
      })
        .select('_id')
        .lean();
      if (!catDoc) {
        res.json({
          ok: true,
          data: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        });
        return;
      }
      filter.category = catDoc._id;
    }
  }

  if (featured === 'true') {
    filter.featured = true;
  }

  if (typeof q === 'string' && q.trim()) {
    const safeRegex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [
      { name: safeRegex },
      { shortDescription: safeRegex },
      { description: safeRegex },
    ];
  }

  let sortClause: Record<string, 1 | -1> = { createdAt: -1 };
  if (sort === 'highest_rated') {
    sortClause = { averageRating: -1, reviewsCount: -1, createdAt: -1 };
  } else if (sort === 'popular') {
    sortClause = { downloadsCount: -1, reviewsCount: -1, createdAt: -1 };
  } else if (sort === 'name') {
    sortClause = { name: 1 };
  }

  const [plugins, total] = await Promise.all([
    PluginModel.find(filter)
      .populate(PLUGIN_PUBLIC_POPULATE)
      .sort(sortClause)
      .skip(skip)
      .limit(limit)
      .lean(),
    PluginModel.countDocuments(filter),
  ]);

  res.json({
    ok: true,
    data: plugins,
    pagination: {
      page,
      limit,
      total,
      totalPages: total > 0 ? Math.ceil(total / limit) : 0,
    },
  });
}

/**
 * GET /api/plugins/my-submissions
 * Authenticated developer's own plugin submissions across all statuses.
 */
export async function listMyPluginSubmissions(
  req: Request,
  res: Response
): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 20, 50);
  const filter = { developer: authUserId };

  const [plugins, total] = await Promise.all([
    PluginModel.find(filter)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PluginModel.countDocuments(filter),
  ]);

  res.json({
    ok: true,
    data: plugins,
    pagination: {
      page,
      limit,
      total,
      totalPages: total > 0 ? Math.ceil(total / limit) : 0,
    },
  });
}

/**
 * GET /api/plugins/by-id/:id
 * Authenticated developer fetch of their own plugin (for editing).
 */
export async function getOwnPluginById(
  req: Request,
  res: Response
): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const id = String(req.params.id ?? '');
  assertValidObjectId(id, 'plugin');

  const plugin = await PluginModel.findById(id)
    .populate(PLUGIN_PUBLIC_POPULATE)
    .lean();

  if (!plugin) {
    throw new HttpError(404, 'Plugin not found.');
  }

  const devId =
    typeof plugin.developer === 'object' && plugin.developer !== null && '_id' in plugin.developer
      ? String((plugin.developer as { _id: unknown })._id)
      : String(plugin.developer);

  if (devId !== authUserId) {
    throw new HttpError(403, 'Forbidden: you can only access your own plugin submissions.');
  }

  res.json({ ok: true, data: plugin });
}

/**
 * POST /api/plugins/images
 * Uploads plugin icons, cover banners, or screenshots using the shared image storage service.
 */
export async function uploadPluginImages(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.authUser?.id) {
    throw new HttpError(401, 'Authentication required.');
  }

  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    throw new HttpError(400, 'Please select at least one image file to upload.');
  }

  const storage = getImageStorageProvider();
  const uploaded: Array<{ url: string; storageKey: string }> = [];

  try {
    for (const file of files) {
      const result = await storage.saveImage({
        buffer: file.buffer,
        mimeType: file.mimetype,
        size: file.size,
        folder: 'plugins',
      });
      uploaded.push({
        url: result.url,
        storageKey: result.storageKey,
      });
    }
  } catch (err) {
    // Clean up any files already saved in this failed batch
    await Promise.all(
      uploaded.map((item) => storage.deleteImage(item.storageKey).catch(() => {}))
    );
    throw err;
  }

  res.status(201).json({ ok: true, data: uploaded });
}

/**
 * GET /api/plugins/:slug
 * Public endpoint returning ONLY published plugins.
 */
export async function getPluginBySlug(
  req: Request,
  res: Response
): Promise<void> {
  const slug = String(req.params.slug ?? '').trim().toLowerCase();
  if (!slug) {
    throw new HttpError(400, 'Plugin slug is required.');
  }

  const plugin = await PluginModel.findOne({ slug, status: 'published' })
    .populate(PLUGIN_PUBLIC_POPULATE)
    .lean();

  if (!plugin) {
    throw new HttpError(404, 'Plugin not found.');
  }

  let viewerReview = null;
  if (req.authUser?.id) {
    viewerReview = await PluginReviewModel.findOne({
      plugin: plugin._id,
      user: req.authUser.id,
    })
      .populate('user', 'username displayName profileImage')
      .lean();
  }

  res.json({ ok: true, data: plugin, viewerReview });
}

/**
 * POST /api/plugins
 * Authenticated plugin submission. Always forces developer = req.authUser.id and status = 'pending'.
 */
export async function createPlugin(req: Request, res: Response): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const name = sanitizePlainText(req.body?.name);
  if (name.length < 2 || name.length > 120) {
    throw new HttpError(400, 'Plugin name must be between 2 and 120 characters.');
  }

  const shortDescription = sanitizePlainText(req.body?.shortDescription);
  if (shortDescription.length < 10 || shortDescription.length > 280) {
    throw new HttpError(
      400,
      'Short description must be between 10 and 280 characters.'
    );
  }

  const description = sanitizePlainText(req.body?.description);
  if (description.length < 20) {
    throw new HttpError(
      400,
      'Full description must be at least 20 characters.'
    );
  }

  const categoryId = String(req.body?.category ?? '').trim();
  assertValidObjectId(categoryId, 'category');
  const categoryExists = await PluginCategoryModel.exists({ _id: categoryId });
  if (!categoryExists) {
    throw new HttpError(400, 'Selected plugin category does not exist.');
  }

  const version = sanitizePlainText(req.body?.version);
  if (!version || version.length > 32) {
    throw new HttpError(400, 'Version is required (max 32 characters).');
  }

  const icon = sanitizeImageUrl(req.body?.icon);
  if (!icon) {
    throw new HttpError(400, 'A valid plugin icon image is required.');
  }

  const coverRaw = req.body?.coverImage;
  const coverImage = coverRaw ? sanitizeImageUrl(coverRaw) : '';
  if (coverRaw && !coverImage) {
    throw new HttpError(400, 'Cover image must be a valid image URL or uploaded file.');
  }

  const screenshots = sanitizeScreenshots(req.body?.screenshots);
  const systemRequirements = sanitizePlainText(req.body?.systemRequirements).slice(0, 2000);

  const downloadUrl = sanitizeDownloadUrl(req.body?.downloadUrl);
  if (!downloadUrl) {
    throw new HttpError(
      400,
      'A valid download URL starting with http:// or https:// is required.'
    );
  }

  const slug = await generateUniquePluginSlug(name);

  const plugin = await PluginModel.create({
    name,
    slug,
    shortDescription,
    description,
    developer: authUserId,
    icon,
    coverImage,
    screenshots,
    systemRequirements,
    category: categoryId,
    version,
    downloadUrl,
    featured: false,
    downloadsCount: 0,
    averageRating: 0,
    reviewsCount: 0,
    status: 'pending',
  });

  const populated = await PluginModel.findById(plugin._id)
    .populate(PLUGIN_PUBLIC_POPULATE)
    .lean();

  res.status(201).json({
    ok: true,
    message:
      'Plugin submitted successfully with pending status. It will appear in the public Plugin Store once approved.',
    data: populated,
  });
}

/**
 * PATCH /api/plugins/:id
 * Author-only plugin update. Prevents modifying status, developer, slug, featured,
 * downloadsCount, averageRating, or reviewsCount.
 */
export async function updatePlugin(req: Request, res: Response): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const id = String(req.params.id ?? '');
  assertValidObjectId(id, 'plugin');

  const existing = await PluginModel.findById(id).lean();
  if (!existing) {
    throw new HttpError(404, 'Plugin not found.');
  }

  if (String((existing as { developer: unknown }).developer) !== authUserId) {
    throw new HttpError(403, 'Forbidden: you can only edit your own plugins.');
  }

  const updates: Record<string, unknown> = {};

  if (req.body?.name !== undefined) {
    const name = sanitizePlainText(req.body.name);
    if (name.length < 2 || name.length > 120) {
      throw new HttpError(400, 'Plugin name must be between 2 and 120 characters.');
    }
    updates.name = name;
  }

  if (req.body?.shortDescription !== undefined) {
    const shortDescription = sanitizePlainText(req.body.shortDescription);
    if (shortDescription.length < 10 || shortDescription.length > 280) {
      throw new HttpError(
        400,
        'Short description must be between 10 and 280 characters.'
      );
    }
    updates.shortDescription = shortDescription;
  }

  if (req.body?.description !== undefined) {
    const description = sanitizePlainText(req.body.description);
    if (description.length < 20) {
      throw new HttpError(400, 'Full description must be at least 20 characters.');
    }
    updates.description = description;
  }

  if (req.body?.category !== undefined) {
    const categoryId = String(req.body.category ?? '').trim();
    assertValidObjectId(categoryId, 'category');
    const exists = await PluginCategoryModel.exists({ _id: categoryId });
    if (!exists) {
      throw new HttpError(400, 'Selected plugin category does not exist.');
    }
    updates.category = categoryId;
  }

  if (req.body?.version !== undefined) {
    const version = sanitizePlainText(req.body.version);
    if (!version || version.length > 32) {
      throw new HttpError(400, 'Version is required (max 32 characters).');
    }
    updates.version = version;
  }

  if (req.body?.icon !== undefined) {
    const icon = sanitizeImageUrl(req.body.icon);
    if (!icon) {
      throw new HttpError(400, 'A valid plugin icon image is required.');
    }
    updates.icon = icon;
  }

  if (req.body?.coverImage !== undefined) {
    const raw = req.body.coverImage;
    if (!raw || String(raw).trim() === '') {
      updates.coverImage = '';
    } else {
      const clean = sanitizeImageUrl(raw);
      if (!clean) {
        throw new HttpError(400, 'Cover image must be a valid image URL or uploaded file.');
      }
      updates.coverImage = clean;
    }
  }

  if (req.body?.screenshots !== undefined) {
    updates.screenshots = sanitizeScreenshots(req.body.screenshots);
  }

  if (req.body?.systemRequirements !== undefined) {
    updates.systemRequirements = sanitizePlainText(req.body.systemRequirements).slice(
      0,
      2000
    );
  }

  if (req.body?.downloadUrl !== undefined) {
    const downloadUrl = sanitizeDownloadUrl(req.body.downloadUrl);
    if (!downloadUrl) {
      throw new HttpError(
        400,
        'A valid download URL starting with http:// or https:// is required.'
      );
    }
    updates.downloadUrl = downloadUrl;
  }

  if (Object.keys(updates).length === 0) {
    throw new HttpError(400, 'No valid fields provided to update.');
  }

  const updated = await PluginModel.findByIdAndUpdate(
    id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  )
    .populate(PLUGIN_PUBLIC_POPULATE)
    .lean();

  res.json({
    ok: true,
    message: 'Plugin updated successfully.',
    data: updated,
  });
}

/**
 * POST /api/plugins/:slug/download
 * Atomically tracks a download request on a published plugin and returns its actual download URL.
 */
export async function trackPluginDownload(
  req: Request,
  res: Response
): Promise<void> {
  const slug = String(req.params.slug ?? '').trim().toLowerCase();
  if (!slug) {
    throw new HttpError(400, 'Plugin slug is required.');
  }

  const existing = await PluginModel.findOne({ slug, status: 'published' })
    .select('_id downloadUrl')
    .lean();

  if (!existing) {
    throw new HttpError(404, 'Plugin not found.');
  }

  const downloadUrl = sanitizeDownloadUrl(
    (existing as { downloadUrl?: string }).downloadUrl
  );
  if (!downloadUrl) {
    throw new HttpError(400, 'This plugin does not have a download URL configured.');
  }

  const updated = await PluginModel.findOneAndUpdate(
    { _id: existing._id, status: 'published' },
    { $inc: { downloadsCount: 1 } },
    { returnDocument: 'after', select: 'downloadsCount' }
  ).lean();

  res.json({
    ok: true,
    data: {
      downloadUrl,
      downloadsCount: (updated as { downloadsCount?: number } | null)?.downloadsCount ?? 1,
    },
  });
}

/**
 * GET /api/plugins/:slug/reviews
 * Public list of reviews for a published plugin.
 */
export async function listPluginReviews(
  req: Request,
  res: Response
): Promise<void> {
  const slug = String(req.params.slug ?? '').trim().toLowerCase();
  const plugin = await PluginModel.findOne({ slug, status: 'published' })
    .select('_id')
    .lean();

  if (!plugin) {
    throw new HttpError(404, 'Plugin not found.');
  }

  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 20, 50);

  const [reviews, total] = await Promise.all([
    PluginReviewModel.find({ plugin: plugin._id })
      .populate('user', 'username displayName profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PluginReviewModel.countDocuments({ plugin: plugin._id }),
  ]);

  res.json({
    ok: true,
    data: reviews,
    pagination: {
      page,
      limit,
      total,
      totalPages: total > 0 ? Math.ceil(total / limit) : 0,
    },
  });
}

/**
 * POST /api/plugins/:slug/reviews
 * Authenticated review creation (one review per user per plugin).
 */
export async function createPluginReview(
  req: Request,
  res: Response
): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const slug = String(req.params.slug ?? '').trim().toLowerCase();
  const plugin = await PluginModel.findOne({ slug, status: 'published' })
    .select('_id')
    .lean();
  if (!plugin) {
    throw new HttpError(404, 'Plugin not found.');
  }

  const rating = parseRating(req.body?.rating);
  const comment = sanitizePlainText(req.body?.comment);
  if (comment.length > MAX_REVIEW_COMMENT_LENGTH) {
    throw new HttpError(
      400,
      `Review comment cannot exceed ${MAX_REVIEW_COMMENT_LENGTH} characters.`
    );
  }

  const duplicate = await PluginReviewModel.exists({
    plugin: plugin._id,
    user: authUserId,
  });
  if (duplicate) {
    throw new HttpError(
      409,
      'You have already reviewed this plugin. You can edit your existing review instead.'
    );
  }

  const review = await PluginReviewModel.create({
    plugin: plugin._id,
    user: authUserId,
    rating,
    comment,
  });

  const stats = await recalculatePluginRatings(
    plugin._id as mongoose.Types.ObjectId
  );

  const populated = await PluginReviewModel.findById(review._id)
    .populate('user', 'username displayName profileImage')
    .lean();

  res.status(201).json({
    ok: true,
    message: 'Review submitted.',
    data: populated,
    stats,
  });
}

/**
 * PATCH /api/plugins/:slug/reviews/:reviewId
 * Author-only update of an existing review.
 */
export async function updatePluginReview(
  req: Request,
  res: Response
): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const slug = String(req.params.slug ?? '').trim().toLowerCase();
  const reviewId = String(req.params.reviewId ?? '');
  assertValidObjectId(reviewId, 'review');

  const plugin = await PluginModel.findOne({ slug, status: 'published' })
    .select('_id')
    .lean();
  if (!plugin) {
    throw new HttpError(404, 'Plugin not found.');
  }

  const existing = await PluginReviewModel.findOne({
    _id: reviewId,
    plugin: plugin._id,
  }).lean();
  if (!existing) {
    throw new HttpError(404, 'Review not found.');
  }

  if (String((existing as { user: unknown }).user) !== authUserId) {
    throw new HttpError(403, 'Forbidden: you can only edit your own reviews.');
  }

  const updates: Record<string, unknown> = {};
  if (req.body?.rating !== undefined) {
    updates.rating = parseRating(req.body.rating);
  }
  if (req.body?.comment !== undefined) {
    const comment = sanitizePlainText(req.body.comment);
    if (comment.length > MAX_REVIEW_COMMENT_LENGTH) {
      throw new HttpError(
        400,
        `Review comment cannot exceed ${MAX_REVIEW_COMMENT_LENGTH} characters.`
      );
    }
    updates.comment = comment;
  }

  if (Object.keys(updates).length === 0) {
    throw new HttpError(400, 'Provide a rating or comment to update.');
  }

  const updated = await PluginReviewModel.findByIdAndUpdate(
    reviewId,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  )
    .populate('user', 'username displayName profileImage')
    .lean();

  const stats = await recalculatePluginRatings(
    plugin._id as mongoose.Types.ObjectId
  );

  res.json({
    ok: true,
    message: 'Review updated.',
    data: updated,
    stats,
  });
}

/**
 * DELETE /api/plugins/:slug/reviews/:reviewId
 * Author-only deletion of a review.
 */
export async function deletePluginReview(
  req: Request,
  res: Response
): Promise<void> {
  const authUserId = req.authUser?.id;
  if (!authUserId) {
    throw new HttpError(401, 'Authentication required.');
  }

  const slug = String(req.params.slug ?? '').trim().toLowerCase();
  const reviewId = String(req.params.reviewId ?? '');
  assertValidObjectId(reviewId, 'review');

  const plugin = await PluginModel.findOne({ slug, status: 'published' })
    .select('_id')
    .lean();
  if (!plugin) {
    throw new HttpError(404, 'Plugin not found.');
  }

  const existing = await PluginReviewModel.findOne({
    _id: reviewId,
    plugin: plugin._id,
  }).lean();
  if (!existing) {
    throw new HttpError(404, 'Review not found.');
  }

  if (String((existing as { user: unknown }).user) !== authUserId) {
    throw new HttpError(403, 'Forbidden: you can only delete your own reviews.');
  }

  await PluginReviewModel.deleteOne({ _id: reviewId });

  const stats = await recalculatePluginRatings(
    plugin._id as mongoose.Types.ObjectId
  );

  res.json({
    ok: true,
    message: 'Review deleted.',
    stats,
  });
}
