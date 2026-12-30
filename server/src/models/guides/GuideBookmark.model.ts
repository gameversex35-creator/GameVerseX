import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import {
  GUIDE_MODEL_NAMES,
  GUIDE_TYPE_CONFIG,
  GUIDE_TYPES,
  type GuideType,
} from './baseGuideSchema.js';

const guideBookmarkSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    guideId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: 'guideModel',
    },
    guideType: {
      type: String,
      enum: GUIDE_TYPES,
      required: true,
    },
    guideModel: {
      type: String,
      enum: GUIDE_MODEL_NAMES,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'bookmarks',
  }
);

guideBookmarkSchema.pre('validate', function syncGuideModel() {
  if (this.guideType && this.guideType in GUIDE_TYPE_CONFIG) {
    this.guideModel = GUIDE_TYPE_CONFIG[this.guideType as GuideType].modelName;
  }
});

// Prevent duplicate bookmarks from the same user on the same guide
guideBookmarkSchema.index(
  { user: 1, guideId: 1, guideType: 1 },
  { unique: true }
);
guideBookmarkSchema.index({ user: 1, createdAt: -1 });

export type GuideBookmarkDocument = InferSchemaType<typeof guideBookmarkSchema>;

export const GuideBookmarkModel =
  mongoose.models.GuideBookmark ||
  mongoose.model('GuideBookmark', guideBookmarkSchema);
