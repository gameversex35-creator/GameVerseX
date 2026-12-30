import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import { createGuideSchema, GUIDE_TYPE_CONFIG } from './baseGuideSchema.js';

const { modelName, collectionName } = GUIDE_TYPE_CONFIG.tips_trick;

const tipEntrySchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'Other',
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
      type: [String],
      default: [],
    },
  },
  { _id: true }
);

const tipsTricksGuideSchema = createGuideSchema(collectionName);
tipsTricksGuideSchema.add({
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
  tips: {
    type: [tipEntrySchema],
    default: [],
  },
});

export type TipsTricksGuideDocument = InferSchemaType<
  typeof tipsTricksGuideSchema
>;

export const TipsTricksGuideModel =
  mongoose.models[modelName] ||
  mongoose.model(modelName, tipsTricksGuideSchema);
