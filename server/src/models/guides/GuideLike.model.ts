import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import {
  GUIDE_MODEL_NAMES,
  GUIDE_TYPE_CONFIG,
  GUIDE_TYPES,
  type GuideType,
} from './baseGuideSchema.js';

const guideLikeSchema = new Schema(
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
    collection: 'likes',
  }
);

guideLikeSchema.pre('validate', function syncGuideModel() {
  if (this.guideType && this.guideType in GUIDE_TYPE_CONFIG) {
    this.guideModel = GUIDE_TYPE_CONFIG[this.guideType as GuideType].modelName;
  }
});

// Prevent duplicate likes from the same user on the same guide
guideLikeSchema.index({ user: 1, guideId: 1, guideType: 1 }, { unique: true });
guideLikeSchema.index({ guideId: 1, guideType: 1 });

export type GuideLikeDocument = InferSchemaType<typeof guideLikeSchema>;

export const GuideLikeModel =
  mongoose.models.GuideLike || mongoose.model('GuideLike', guideLikeSchema);
