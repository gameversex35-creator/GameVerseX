export { GameDiscoveryPage } from './pages/GameDiscoveryPage';
export { DiscoverySearchResultsPage } from './pages/DiscoverySearchResultsPage';
export { DiscoveryCollectionPage } from './pages/DiscoveryCollectionPage';
export { GameDetailPage } from './pages/GameDetailPage';
export {
  DISCOVERY_ENDPOINTS,
  DiscoveryApiError,
  fetchDiscoveryFilters,
  fetchGameCatalogue,
  fetchGameDetail,
} from './services/discoveryApi';
export { useDiscoveryStorage } from './hooks/useDiscoveryStorage';
export type {
  CollectionStatus,
  DiscoveryFilterParams,
  DiscoveryFiltersTaxonomy,
  DiscoveryPreferences,
  DiscoverySortOption,
  FilterOption,
  GameDetail,
  GameScreenshot,
  GameSourceProvider,
  GameSummary,
  RecommendationRequest,
  SavedGameEntry,
} from './types/discovery.types';
