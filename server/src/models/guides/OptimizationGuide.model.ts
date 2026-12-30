import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import { createGuideSchema, GUIDE_TYPE_CONFIG } from './baseGuideSchema.js';

const { modelName, collectionName } = GUIDE_TYPE_CONFIG.optimization_guide;

const optimizationSettingSchema = new Schema(
  {
    settingName: {
      type: String,
      required: true,
      trim: true,
    },
    recommendedValue: {
      type: String,
      required: true,
      trim: true,
    },
    explanation: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: true }
);

const optimizationSectionSchema = new Schema(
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
    settings: {
      type: [optimizationSettingSchema],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
  },
  { _id: true }
);

const hardwareRequirementsSchema = new Schema(
  {
    cpu: { type: String, trim: true, default: '' },
    gpu: { type: String, trim: true, default: '' },
    ram: { type: String, trim: true, default: '' },
    targetFps: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const optimizationGuideSchema = createGuideSchema(collectionName);
optimizationGuideSchema.add({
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
  hardwareRequirements: {
    type: hardwareRequirementsSchema,
    default: () => ({}),
  },
  sections: {
    type: [optimizationSectionSchema],
    default: [],
  },
});

export type OptimizationGuideDocument = InferSchemaType<
  typeof optimizationGuideSchema
>;

export const OptimizationGuideModel =
  mongoose.models[modelName] ||
  mongoose.model(modelName, optimizationGuideSchema);
