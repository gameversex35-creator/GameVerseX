import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import {
  LevelGuideModel,
  MapGuideModel,
  OptimizationGuideModel,
  PluginModel,
  TipsTricksGuideModel,
  USER_ROLES,
  UserModel,
} from '../models/index.js';
import { resolveGuideType } from '../services/guideRegistry.service.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  escapeRegex,
  parsePagination,
  sanitizePlainText,
} from '../utils/sanitize.js';

const MODERATION_STATUSES = ['published', 'rejected'] as const;

export async function getAdminOverview(
  _req: Request,
  res: Response
): Promise<void> {
  const guideModels = [
    MapGuideModel,
    LevelGuideModel,
    OptimizationGuideModel,
    TipsTricksGuideModel,
  ];

  const [
    totalUsers,
    totalPlugins,
    pendingPlugins,
    publishedPlugins,
    rejectedPlugins,
    ...perModelCounts
  ] = await Promise.all([
    UserModel.countDocuments(),
    PluginModel.countDocuments(),
    PluginModel.countDocuments({ status: 'pending' }),
    PluginModel.countDocuments({ status: 'published' }),
    PluginModel.countDocuments({ status: 'rejected' }),
    ...guideModels.map(async (model) => {
      const [total, pending, published, rejected] = await Promise.all([
        model.countDocuments(),
        model.countDocuments({ status: 'pending' }),
        model.countDocuments({ status: 'published' }),
        model.countDocuments({ status: 'rejected' }),
      ]);
      return { total, pending, published, rejected };
    }),
  ]);

  const totals = perModelCounts.reduce(
    (acc, item) => ({
      totalGuides: acc.totalGuides + item.total,
      pendingGuides: acc.pendingGuides + item.pending,
      publishedGuides: acc.publishedGuides + item.published,
      rejectedGuides: acc.rejectedGuides + item.rejected,
    }),
    {
      totalGuides: 0,
      pendingGuides: 0,
      publishedGuides: 0,
      rejectedGuides: 0,
    }
  );

  res.json({
    ok: true,
    data: {
      totalUsers,
      ...totals,
      totalPlugins,
      pendingPlugins,
      publishedPlugins,
      rejectedPlugins,
    },
  });
}

export async function listAdminGuides(
  req: Request,
  res: Response
): Promise<void> {
  const { model } = resolveGuideType(String(req.params.type ?? 'maps'));
  const statusParam = sanitizePlainText(req.query.status).toLowerCase();
  const queryText = sanitizePlainText(req.query.q);
  const { page, limit, skip } = parsePagination(
    req.query.page,
    req.query.limit,
    20,
    50
  );

  const filter: Record<string, unknown> = {};
  if (
    statusParam === 'pending' ||
    statusParam === 'published' ||
    statusParam === 'rejected'
  ) {
    filter.status = statusParam;
  } else if (statusParam !== 'all') {
    filter.status = 'pending';
  }

  if (queryText) {
    const regex = new RegExp(escapeRegex(queryText), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const [guides, total] = await Promise.all([
    model
      .find(filter)
      .populate('game', 'name slug coverImage')
      .populate('author', 'username displayName email profileImage')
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

export async function updateGuideModerationStatus(
  req: Request,
  res: Response
): Promise<void> {
  const { model } = resolveGuideType(String(req.params.type ?? 'maps'));
  const guideId = String(req.params.id ?? '');
  if (!mongoose.isValidObjectId(guideId)) {
    throw new HttpError(400, 'Invalid guide identifier.');
  }

  const nextStatus = sanitizePlainText(req.body?.status).toLowerCase();
  if (
    !MODERATION_STATUSES.includes(
      nextStatus as (typeof MODERATION_STATUSES)[number]
    )
  ) {
    throw new HttpError(
      400,
      'Invalid status. Allowed moderation statuses: published, rejected.'
    );
  }

  const updated = await model
    .findByIdAndUpdate(
      guideId,
      { $set: { status: nextStatus } },
      { returnDocument: 'after' }
    )
    .populate('game', 'name slug coverImage')
    .populate('author', 'username displayName email profileImage')
    .lean();

  if (!updated) {
    throw new HttpError(404, 'Guide not found.');
  }

  res.json({
    ok: true,
    message: `Guide status updated to "${nextStatus}".`,
    data: updated,
  });
}

export async function listAdminUsers(
  req: Request,
  res: Response
): Promise<void> {
  const queryText = sanitizePlainText(req.query.q);
  const { page, limit, skip } = parsePagination(
    req.query.page,
    req.query.limit,
    25,
    100
  );

  const filter: Record<string, unknown> = {};
  if (queryText) {
    const regex = new RegExp(escapeRegex(queryText), 'i');
    filter.$or = [{ username: regex }, { displayName: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    UserModel.find(filter)
      .select('username displayName email profileImage bio role createdAt updatedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    UserModel.countDocuments(filter),
  ]);

  res.json({
    ok: true,
    data: users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

export async function updateUserRole(
  req: Request,
  res: Response
): Promise<void> {
  const targetUserId = String(req.params.id ?? '');
  if (!mongoose.isValidObjectId(targetUserId)) {
    throw new HttpError(400, 'Invalid user identifier.');
  }

  const nextRole = sanitizePlainText(req.body?.role).toLowerCase();
  if (!USER_ROLES.includes(nextRole as (typeof USER_ROLES)[number])) {
    throw new HttpError(
      400,
      `Invalid role. Allowed roles: ${USER_ROLES.join(', ')}.`
    );
  }

  const targetUser = await UserModel.findById(targetUserId)
    .select('_id role username email')
    .lean();

  if (!targetUser) {
    throw new HttpError(404, 'User not found.');
  }

  // Prevent removing or demoting the last administrator
  if (targetUser.role === 'admin' && nextRole !== 'admin') {
    const adminCount = await UserModel.countDocuments({ role: 'admin' });
    if (adminCount <= 1) {
      throw new HttpError(
        409,
        'Cannot demote or remove the last remaining administrator.'
      );
    }
  }

  const updated = await UserModel.findByIdAndUpdate(
    targetUserId,
    { $set: { role: nextRole } },
    { returnDocument: 'after' }
  )
    .select('username displayName email profileImage bio role createdAt updatedAt')
    .lean();

  res.json({
    ok: true,
    message: `User role updated to "${nextRole}".`,
    data: updated,
  });
}

/**
 * GET /api/admin/plugins
 * Admin-only listing of plugin submissions filtered by status (pending, published, rejected).
 */
export async function listAdminPlugins(
  req: Request,
  res: Response
): Promise<void> {
  const statusParam = sanitizePlainText(req.query.status).toLowerCase();
  const queryText = sanitizePlainText(req.query.q);
  const { page, limit, skip } = parsePagination(
    req.query.page,
    req.query.limit,
    20,
    50
  );

  const filter: Record<string, unknown> = {};
  if (
    statusParam === 'pending' ||
    statusParam === 'published' ||
    statusParam === 'rejected'
  ) {
    filter.status = statusParam;
  } else if (statusParam && statusParam !== 'all') {
    throw new HttpError(
      400,
      'Invalid status filter. Allowed values: pending, published, rejected.'
    );
  } else if (!statusParam) {
    filter.status = 'pending';
  }

  if (queryText) {
    const regex = new RegExp(escapeRegex(queryText), 'i');
    filter.$or = [
      { name: regex },
      { shortDescription: regex },
      { description: regex },
      { version: regex },
    ];
  }

  const [plugins, total, pendingCount, publishedCount, rejectedCount] =
    await Promise.all([
      PluginModel.find(filter)
        .populate('category', 'name slug')
        .populate('developer', 'username displayName email profileImage role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      PluginModel.countDocuments(filter),
      PluginModel.countDocuments({ status: 'pending' }),
      PluginModel.countDocuments({ status: 'published' }),
      PluginModel.countDocuments({ status: 'rejected' }),
    ]);

  res.json({
    ok: true,
    data: plugins,
    counts: {
      pending: pendingCount,
      published: publishedCount,
      rejected: rejectedCount,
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
 * PATCH /api/admin/plugins/:id/status
 * Admin-only approval/rejection of plugin submissions.
 */
export async function updatePluginModerationStatus(
  req: Request,
  res: Response
): Promise<void> {
  const pluginId = String(req.params.id ?? '');
  if (!mongoose.isValidObjectId(pluginId)) {
    throw new HttpError(400, 'Invalid plugin identifier.');
  }

  const nextStatus = sanitizePlainText(req.body?.status).toLowerCase();
  if (
    !MODERATION_STATUSES.includes(
      nextStatus as (typeof MODERATION_STATUSES)[number]
    )
  ) {
    throw new HttpError(
      400,
      'Invalid status. Allowed moderation statuses: published, rejected.'
    );
  }

  const updated = await PluginModel.findByIdAndUpdate(
    pluginId,
    { $set: { status: nextStatus } },
    { returnDocument: 'after' }
  )
    .populate('category', 'name slug')
    .populate('developer', 'username displayName email profileImage role')
    .lean();

  if (!updated) {
    throw new HttpError(404, 'Plugin not found.');
  }

  res.json({
    ok: true,
    message: `Plugin status updated to "${nextStatus}".`,
    data: updated,
  });
}
