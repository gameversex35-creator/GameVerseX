import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import {
  GUIDE_MODEL_NAMES,
  GUIDE_TYPE_CONFIG,
  GUIDE_TYPES,
  type GuideType,
} from './baseGuideSchema.js';

export const COMMENT_STATUSES = ['active', 'hidden', 'deleted'] as const;

const guideCommentSchema = new Schema(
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
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: COMMENT_STATUSES,
      default: 'active',
    },
  },
  {
    timestamps: true,
    collection: 'comments',
  }
);

guideCommentSchema.pre('validate', function syncGuideModel() {
  if (this.guideType && this.guideType in GUIDE_TYPE_CONFIG) {
    this.guideModel = GUIDE_TYPE_CONFIG[this.guideType as GuideType].modelName;
  }
});

guideCommentSchema.index({ guideId: 1, guideType: 1, status: 1, createdAt: -1 });
guideCommentSchema.index({ user: 1, createdAt: -1 });

export type GuideCommentDocument = InferSchemaType<typeof guideCommentSchema>;

export const GuideCommentModel =
  mongoose.models.GuideComment ||
  mongoose.model('GuideComment', guideCommentSchema);
