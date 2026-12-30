import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const pluginReviewSchema = new Schema(
  {
    plugin: {
      type: Schema.Types.ObjectId,
      ref: 'Plugin',
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'plugin_reviews',
  }
);

pluginReviewSchema.index({ plugin: 1, user: 1 }, { unique: true });
pluginReviewSchema.index({ plugin: 1, createdAt: -1 });

export type PluginReviewDocument = InferSchemaType<typeof pluginReviewSchema>;

export const PluginReviewModel =
  mongoose.models.PluginReview ||
  mongoose.model('PluginReview', pluginReviewSchema);
