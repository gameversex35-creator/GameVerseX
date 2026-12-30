import mongoose, { Schema, type InferSchemaType } from 'mongoose';

export const DISCOVERY_SECTIONS = [
  'featured',
  'trending',
  'new_release',
  'discover_grid',
] as const;

const gameDiscoverySchema = new Schema(
  {
    game: {
      type: Schema.Types.ObjectId,
      ref: 'Game',
      required: true,
    },
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: 'GameCategory',
      },
    ],
    section: {
      type: String,
      enum: DISCOVERY_SECTIONS,
      required: true,
    },
    featuredRank: {
      type: Number,
      default: 0,
    },
    highlightTag: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'game_discovery',
  }
);

// Reference the shared `games` collection without duplicating game metadata
gameDiscoverySchema.index({ game: 1, section: 1 }, { unique: true });
gameDiscoverySchema.index({ section: 1, isActive: 1, featuredRank: 1 });

export type GameDiscoveryDocument = InferSchemaType<typeof gameDiscoverySchema>;

export const GameDiscoveryModel =
  mongoose.models.GameDiscovery ||
  mongoose.model('GameDiscovery', gameDiscoverySchema);
