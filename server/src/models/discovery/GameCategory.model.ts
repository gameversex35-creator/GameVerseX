import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const gameCategorySchema = new Schema(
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
    icon: {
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
    collection: 'game_categories',
  }
);

gameCategorySchema.index({ sortOrder: 1, name: 1 });

export type GameCategoryDocument = InferSchemaType<typeof gameCategorySchema>;

export const GameCategoryModel =
  mongoose.models.GameCategory ||
  mongoose.model('GameCategory', gameCategorySchema);
