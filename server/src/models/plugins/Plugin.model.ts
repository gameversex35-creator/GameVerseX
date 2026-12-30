import mongoose, { Schema, type InferSchemaType } from 'mongoose';

export const PLUGIN_STATUSES = [
  'pending',
  'published',
  'rejected',
  'archived',
] as const;

export type PluginStatus = (typeof PLUGIN_STATUSES)[number];

const pluginSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 140,
    },
    shortDescription: {
      type: String,
      trim: true,
      default: '',
      maxlength: 280,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    developer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    icon: {
      type: String,
      required: true,
      trim: true,
    },
    coverImage: {
      type: String,
      trim: true,
      default: '',
    },
    screenshots: {
      type: [String],
      default: [],
    },
    systemRequirements: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'PluginCategory',
      required: true,
    },
    version: {
      type: String,
      required: true,
      trim: true,
      maxlength: 32,
    },
    downloadUrl: {
      type: String,
      trim: true,
      required: false,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    downloadsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: PLUGIN_STATUSES,
      default: 'pending',
    },
  },
  {
    timestamps: true,
    collection: 'plugins',
  }
);

pluginSchema.index({ status: 1, category: 1, createdAt: -1 });
pluginSchema.index({ status: 1, featured: 1, createdAt: -1 });
pluginSchema.index({ status: 1, downloadsCount: -1, createdAt: -1 });
pluginSchema.index({ status: 1, averageRating: -1, reviewsCount: -1, createdAt: -1 });
pluginSchema.index({ developer: 1, createdAt: -1 });
pluginSchema.index({ name: 'text', shortDescription: 'text', description: 'text' });

export type PluginDocument = InferSchemaType<typeof pluginSchema>;

export const PluginModel =
  mongoose.models.Plugin || mongoose.model('Plugin', pluginSchema);
