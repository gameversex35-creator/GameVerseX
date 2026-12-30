import { Schema } from 'mongoose';

export const GUIDE_STATUSES = ['pending', 'published', 'rejected'] as const;

export const GUIDE_TYPE_CONFIG = {
  map: {
    type: 'map',
    modelName: 'MapGuide',
    collectionName: 'maps',
  },
  level: {
    type: 'level',
    modelName: 'LevelGuide',
    collectionName: 'levels',
  },
  optimization_guide: {
    type: 'optimization_guide',
    modelName: 'OptimizationGuide',
    collectionName: 'optimization_guides',
  },
  tips_trick: {
    type: 'tips_trick',
    modelName: 'TipsTricksGuide',
    collectionName: 'tips_tricks',
  },
} as const;

export type GuideType = keyof typeof GUIDE_TYPE_CONFIG;
export type GuideModelName =
  (typeof GUIDE_TYPE_CONFIG)[GuideType]['modelName'];

export const GUIDE_TYPES = Object.keys(GUIDE_TYPE_CONFIG) as GuideType[];
export const GUIDE_MODEL_NAMES = Object.values(GUIDE_TYPE_CONFIG).map(
  (c) => c.modelName
) as GuideModelName[];

/**
 * Shared schema factory for all four Game Guide Hub collections.
 * Each guide stores ONE main uploaded image and ONE overall description
 * containing all author-submitted information, and starts as `pending`.
 */
export function createGuideSchema(collectionName: string) {
  const schema = new Schema(
    {
      title: {
        type: String,
        required: true,
        trim: true,
      },
      game: {
        type: Schema.Types.ObjectId,
        ref: 'Game',
        required: true,
      },
      author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      image: {
        type: String,
        required: true,
        trim: true,
      },
      description: {
        type: String,
        required: true,
        trim: true,
      },
      status: {
        type: String,
        enum: GUIDE_STATUSES,
        default: 'published',
      },
      likesCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      commentsCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      views: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
    {
      timestamps: true,
      collection: collectionName,
    }
  );

  // Supports multiple guides per game and fast public listing of published guides
  schema.index({ game: 1, status: 1, createdAt: -1 });
  schema.index({ author: 1, status: 1, createdAt: -1 });
  schema.index({ status: 1, likesCount: -1, createdAt: -1 });

  return schema;
}
