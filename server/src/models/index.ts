// Shared collections
export { UserModel, USER_ROLES } from './shared/User.model.js';
export { GameModel } from './shared/Game.model.js';

// Game Guide Hub collections
export {
  GUIDE_MODEL_NAMES,
  GUIDE_STATUSES,
  GUIDE_TYPE_CONFIG,
  GUIDE_TYPES,
  type GuideModelName,
  type GuideType,
} from './guides/baseGuideSchema.js';
export { MapGuideModel } from './guides/MapGuide.model.js';
export { LevelGuideModel } from './guides/LevelGuide.model.js';
export { OptimizationGuideModel } from './guides/OptimizationGuide.model.js';
export { TipsTricksGuideModel } from './guides/TipsTricksGuide.model.js';
export { GuideLikeModel } from './guides/GuideLike.model.js';
export {
  GuideCommentModel,
  COMMENT_STATUSES,
} from './guides/GuideComment.model.js';
export { GuideBookmarkModel } from './guides/GuideBookmark.model.js';

// Plugin Store collections
export { PluginCategoryModel } from './plugins/PluginCategory.model.js';
export { PluginModel, PLUGIN_STATUSES } from './plugins/Plugin.model.js';
export { PluginReviewModel } from './plugins/PluginReview.model.js';

// Game Discovery collections
export { GameCategoryModel } from './discovery/GameCategory.model.js';
export {
  GameDiscoveryModel,
  DISCOVERY_SECTIONS,
} from './discovery/GameDiscovery.model.js';

// Marketplace collections
export { MarketplaceCategoryModel } from './marketplace/MarketplaceCategory.model.js';
export {
  MarketplaceListingModel,
  LISTING_STATUSES,
} from './marketplace/MarketplaceListing.model.js';
