import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const pluginCategorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: 'plugin_categories',
  }
);

pluginCategorySchema.index({ sortOrder: 1, name: 1 });

export type PluginCategoryDocument = InferSchemaType<
  typeof pluginCategorySchema
>;

export const PluginCategoryModel =
  mongoose.models.PluginCategory ||
  mongoose.model('PluginCategory', pluginCategorySchema);
