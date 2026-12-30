import type { Model } from 'mongoose';
import {
  GUIDE_TYPE_CONFIG,
  LevelGuideModel,
  MapGuideModel,
  OptimizationGuideModel,
  TipsTricksGuideModel,
  type GuideType,
} from '../models/index.js';
import { HttpError } from '../middleware/errorHandler.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const GUIDE_MODEL_MAP: Record<GuideType, Model<any>> = {
  map: MapGuideModel,
  level: LevelGuideModel,
  optimization_guide: OptimizationGuideModel,
  tips_trick: TipsTricksGuideModel,
};

const ROUTE_TYPE_ALIASES: Record<string, GuideType> = {
  maps: 'map',
  map: 'map',
  levels: 'level',
  level: 'level',
  optimization_guides: 'optimization_guide',
  optimization_guide: 'optimization_guide',
  tips_tricks: 'tips_trick',
  tips_trick: 'tips_trick',
};

export function resolveGuideType(rawType: string): {
  guideType: GuideType;
  guideModelName: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>;
} {
  const normalized = ROUTE_TYPE_ALIASES[rawType.toLowerCase()];
  if (!normalized) {
    throw new HttpError(
      400,
      `Unsupported guide type "${rawType}". Expected one of: maps, levels, optimization_guides, tips_tricks.`
    );
  }

  return {
    guideType: normalized,
    guideModelName: GUIDE_TYPE_CONFIG[normalized].modelName,
    model: GUIDE_MODEL_MAP[normalized],
  };
}
