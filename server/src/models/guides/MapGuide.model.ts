import mongoose, { type InferSchemaType } from 'mongoose';
import { createGuideSchema, GUIDE_TYPE_CONFIG } from './baseGuideSchema.js';

const { modelName, collectionName } = GUIDE_TYPE_CONFIG.map;
const mapGuideSchema = createGuideSchema(collectionName);

export type MapGuideDocument = InferSchemaType<typeof mapGuideSchema>;

export const MapGuideModel =
  mongoose.models[modelName] || mongoose.model(modelName, mapGuideSchema);
