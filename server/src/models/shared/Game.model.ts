import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const gameSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    coverImage: {
      type: String,
      required: true,
      trim: true,
    },
    developer: {
      type: String,
      required: true,
      trim: true,
    },
    publisher: {
      type: String,
      required: true,
      trim: true,
    },
    platforms: {
      type: [String],
      default: [],
    },
    genres: {
      type: [String],
      default: [],
    },
    releaseDate: {
      type: Date,
      required: false,
    },
  },
  {
    timestamps: true,
    collection: 'games',
  }
);

gameSchema.index({ name: 'text', description: 'text' });
gameSchema.index({ genres: 1 });
gameSchema.index({ platforms: 1 });
gameSchema.index({ releaseDate: -1 });

export type GameDocument = InferSchemaType<typeof gameSchema>;

export const GameModel =
  mongoose.models.Game || mongoose.model('Game', gameSchema);
