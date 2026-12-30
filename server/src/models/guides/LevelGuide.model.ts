import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import { createGuideSchema, GUIDE_TYPE_CONFIG } from './baseGuideSchema.js';

const { modelName, collectionName } = GUIDE_TYPE_CONFIG.level;

const levelStepSchema = new Schema(
  {
    heading: {
      type: String,
      required: true,
      trim: true,
    },
    explanation: {
      type: String,
      required: true,
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: true }
);

const levelSectionSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    completionTips: {
      type: [String],
      default: [],
    },
    steps: {
      type: [levelStepSchema],
      default: [],
    },
  },
  { _id: true }
);

const levelGuideSchema = createGuideSchema(collectionName);
levelGuideSchema.add({
  coverImage: {
    type: String,
    trim: true,
    default: '',
  },
  introduction: {
    type: String,
    trim: true,
    default: '',
  },
  levels: {
    type: [levelSectionSchema],
    default: [],
  },
});

export type LevelGuideDocument = InferSchemaType<typeof levelGuideSchema>;

export const LevelGuideModel =
  mongoose.models[modelName] || mongoose.model(modelName, levelGuideSchema);
