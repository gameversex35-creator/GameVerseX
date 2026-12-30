import mongoose, { Schema, type InferSchemaType } from 'mongoose';

export const LISTING_STATUSES = [
  'draft',
  'pending',
  'active',
  'sold',
  'archived',
] as const;

const marketplaceListingSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'MarketplaceCategory',
      required: true,
    },
    images: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: false,
      min: 0,
    },
    status: {
      type: String,
      enum: LISTING_STATUSES,
      default: 'pending',
    },
  },
  {
    timestamps: true,
    collection: 'marketplace_listings',
  }
);

marketplaceListingSchema.index({ status: 1, category: 1, createdAt: -1 });
marketplaceListingSchema.index({ seller: 1, status: 1 });
marketplaceListingSchema.index({ title: 'text', description: 'text' });

export type MarketplaceListingDocument = InferSchemaType<
  typeof marketplaceListingSchema
>;

export const MarketplaceListingModel =
  mongoose.models.MarketplaceListing ||
  mongoose.model('MarketplaceListing', marketplaceListingSchema);
