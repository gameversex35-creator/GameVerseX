export type RoutePath =
  | '/'
  | '/discovery'
  | '/guides'
  | '/marketplace'
  | '/plugins';

export type ArtVariant =
  | 'rdr2'
  | 'poe2'
  | 'poe1'
  | 'do-pure'
  | 'palworld'
  | 'elden-ring'
  | 'cyberpunk'
  | 'monster-hunter'
  | 'dragon-armor'
  | 'vanguard-squad'
  | 'tactical-pistol'
  | 'assault-rifle'
  | 'overlay-pro'
  | 'hud-telemetry'
  | 'rpg-leveling'
  | 'boss-battle'
  | 'beginner-guide'
  | 'achievement-trophy'
  | 'lava-overload'
  | 'scifi-vehicle'
  | 'game-stone'
  | 'sword-strike'
  | 'cyber-maverick'
  | 'shadow-pack'
  | 'weapon-sniper'
  | 'weapon-smg'
  | 'cosmetic-ranger'
  | 'cosmetic-specter'
  | 'bundle-crate'
  | 'avatar-1'
  | 'avatar-2'
  | 'avatar-3'
  | 'avatar-4';

export interface TrendingGame {
  id: string;
  title: string;
  subtitle?: string;
  rating: string;
  votes?: string;
  art: ArtVariant;
  genre?: string;
}

export interface DiscoveryCardItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  art: ArtVariant;
}

export interface StoreMiniItem {
  id: string;
  title: string;
  subtitle?: string;
  price: string;
  originalPrice?: string;
  badge?: string;
  actionLabel: 'Buy' | 'Download';
  actionVariant: 'outline' | 'solid';
  art: ArtVariant;
  featuredPortrait?: boolean;
}

export interface OnlineFriend {
  id: string;
  name: string;
  countBadge: string;
  highlightBadge?: boolean;
  art: ArtVariant;
}

export interface PlatformStat {
  id: string;
  value: string;
  label: string;
  icon: 'download' | 'games' | 'plugins';
}

export interface CommunityUpdate {
  id: string;
  text: string;
  timeAgo?: string;
}

export interface LiveActivityFeedItem {
  id: string;
  title: string;
  description: string;
  art: ArtVariant;
}

export interface TrendingMetric {
  id: string;
  label: string;
  percent: number;
}

export interface WalkthroughItem {
  id: string;
  title: string;
  art: ArtVariant;
  hasPlayButton?: boolean;
}

export interface CommunityGuideItem {
  id: string;
  title: string;
  subtitle: string;
  views: string;
  art: ArtVariant;
}

export interface GuideCategoryItem {
  id: string;
  title: string;
  subtitle: string;
  art: ArtVariant;
  to?: string;
}

export interface ActivePlayerItem {
  id: string;
  name: string;
  lastActive: string;
  art: ArtVariant;
}

export interface MarketplaceProduct {
  id: string;
  title: string;
  category: 'Weapons' | 'Cosmetics' | 'Currency' | 'Bundles';
  rarity?: string;
  rarityColor?: 'cyan' | 'purple' | 'amber' | 'slate';
  price: string;
  rating: number;
  art: ArtVariant;
  featuredAction?: boolean;
}

export interface TopSellerRow {
  id: string;
  title: string;
  subtitle: string;
  price: string;
  art: ArtVariant;
}

export interface CartPreviewItem {
  id: string;
  title: string;
  subtitle: string;
  art: ArtVariant;
}

export type PluginBadgeTone = 'neutral' | 'yellow' | 'green' | 'orange';

export interface PluginItem {
  id: string;
  name: string;
  author: string;
  version: string;
  category: 'Engine Tools' | 'Extension Modules' | 'Audio Plugins' | 'UI Themes';
  badgeText: string;
  badgeTone: PluginBadgeTone;
  statusLabel: string;
  metricLabel: string;
  primaryAction: 'Install' | 'Update';
  primarySolid?: boolean;
  iconBg: string;
  iconSymbol: 'cpu' | 'layers' | 'puzzle' | 'terminal' | 'palette' | 'bot';
}

export interface PluginDocItem {
  id: string;
  title: string;
  description: string;
}
