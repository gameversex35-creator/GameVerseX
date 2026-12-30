import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const marketplaceCategorySchema = new Schema(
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
    collection: 'marketplace_categories',
  }
);

marketplaceCategorySchema.index({ sortOrder: 1, name: 1 });

export type MarketplaceCategoryDocument = InferSchemaType<
  typeof marketplaceCategorySchema
>;

export const MarketplaceCategoryModel =
  mongoose.models.MarketplaceCategory ||
  mongoose.model('MarketplaceCategory', marketplaceCategorySchema);
