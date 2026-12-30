import type {
  ActivePlayerItem,
  CommunityGuideItem,
  GuideCategoryItem,
  WalkthroughItem,
} from '../types';

export const featuredWalkthroughs: WalkthroughItem[] = [
  {
    id: 'walk-elden',
    title: 'Elden Ring',
    art: 'elden-ring',
  },
  {
    id: 'walk-cyberpunk',
    title: 'Cyberpunk 2077',
    art: 'cyberpunk',
  },
  {
    id: 'walk-rpg',
    title: 'RPG Leveling Guide',
    art: 'rpg-leveling',
    hasPlayButton: true,
  },
];

export const popularCommunityGuides: CommunityGuideItem[] = [
  {
    id: 'cg-1',
    title: 'Elden Ring Guide',
    subtitle: 'Boss Route & Rune Builds',
    views: '15.2k',
    art: 'elden-ring',
  },
  {
    id: 'cg-2',
    title: 'RPG Leveling Guides',
    subtitle: 'Fast XP Progression',
    views: '74.8k',
    art: 'rpg-leveling',
  },
  {
    id: 'cg-3',
    title: 'RPG Crafting Mastery',
    subtitle: 'Endgame Gear Blueprints',
    views: '54.8k',
    art: 'do-pure',
  },
  {
    id: 'cg-4',
    title: 'Boss Invading Guide',
    subtitle: 'Co-op & Raid Tactics',
    views: '28.4k',
    art: 'boss-battle',
  },
  {
    id: 'cg-5',
    title: 'Open World Leveling',
    subtitle: 'Map Secrets & Shrines',
    views: '39.1k',
    art: 'palworld',
  },
  {
    id: 'cg-6',
    title: 'Cyberpunk Netrunner',
    subtitle: '2.0 Perk Tree Setup',
    views: '62.0k',
    art: 'cyberpunk',
  },
];

export const guideCategories: GuideCategoryItem[] = [
  {
    id: 'cat-maps',
    title: 'Maps & Locations',
    subtitle: 'Interactive World & Secret Maps',
    art: 'palworld',
    to: '/guides/maps',
  },
  {
    id: 'cat-levels',
    title: 'Game Levels',
    subtitle: 'Stage & Boss Walkthroughs',
    art: 'boss-battle',
  },
  {
    id: 'cat-optimization',
    title: 'Settings & Optimization',
    subtitle: 'FPS & Graphics Tuning',
    art: 'hud-telemetry',
  },
  {
    id: 'cat-tips',
    title: 'Tips & Tricks',
    subtitle: 'Pro Secrets & Beginner Tips',
    art: 'achievement-trophy',
  },
];

export const trendingGuidesSidebar: CommunityGuideItem[] = [
  {
    id: 'tg-1',
    title: 'Elden Ring Guide',
    subtitle: 'Shadow Realm Walkthrough',
    views: '42k',
    art: 'elden-ring',
  },
  {
    id: 'tg-2',
    title: 'Cyberpunk 2077',
    subtitle: 'Phantom Liberty Builds',
    views: '31k',
    art: 'cyberpunk',
  },
  {
    id: 'tg-3',
    title: 'RPG Leveling Guide',
    subtitle: '50-Step Leveling Circuit',
    views: '27k',
    art: 'rpg-leveling',
  },
  {
    id: 'tg-4',
    title: 'Path of Exile 2',
    subtitle: 'Act 1-3 Passive Routing',
    views: '19k',
    art: 'poe2',
  },
];

export const activePlayersSidebar: ActivePlayerItem[] = [
  {
    id: 'ap-1',
    name: 'Liam Brooks',
    lastActive: '4 mins ago',
    art: 'avatar-1',
  },
  {
    id: 'ap-2',
    name: 'Elena Rostova',
    lastActive: '21 mins ago',
    art: 'avatar-2',
  },
  {
    id: 'ap-3',
    name: 'Marcus Vance',
    lastActive: '1 hour ago',
    art: 'avatar-3',
  },
];

export const tutorialFilterTags = [
  'All Guides',
  'Walkthroughs',
  'Boss Mechanics',
  'Character Builds',
  'Beginner Friendly',
  'Achievements',
];

export const gameLevelChapters = [
  {
    id: 'lvl-1',
    levelBadge: 'Level 1',
    badgeTone: 'cyan' as const,
    title: 'Quest Progression',
    meta: 'Quest',
    metaColor: 'text-emerald-400',
    art: 'elden-ring' as const,
  },
  {
    id: 'lvl-2',
    levelBadge: 'Level 1',
    badgeTone: 'cyan' as const,
    title: 'Chapter 2',
    meta: 'Difficulty',
    metaColor: 'text-rose-400',
    art: 'do-pure' as const,
  },
  {
    id: 'lvl-3',
    levelBadge: 'Level 1',
    badgeTone: 'cyan' as const,
    title: 'Chapter 3',
    meta: 'Medium',
    metaColor: 'text-amber-400',
    art: 'boss-battle' as const,
  },
  {
    id: 'lvl-4',
    levelBadge: 'Level 2',
    badgeTone: 'slate' as const,
    title: 'Uncharted',
    meta: 'Level',
    metaColor: 'text-yellow-400',
    art: 'rpg-leveling' as const,
  },
];

export const tipsTricksCards = [
  {
    id: 'tip-1',
    badge: 'Pro Tips',
    title: 'High-Impact Combat Guide',
    rating: '4.5',
    author: 'Author',
    readTime: '5m read',
    art: 'do-pure' as const,
    avatar: 'avatar-1' as const,
  },
  {
    id: 'tip-2',
    badge: 'Tips',
    title: 'Beginner Survival Guide',
    rating: '4.3',
    author: 'Author',
    readTime: '1m read',
    art: 'palworld' as const,
    avatar: 'avatar-2' as const,
  },
  {
    id: 'tip-3',
    badge: 'Economy',
    title: 'Farming & Easter Eggs',
    rating: '4.5',
    author: 'Author',
    readTime: '1m read',
    art: 'elden-ring' as const,
    avatar: 'avatar-3' as const,
  },
  {
    id: 'tip-4',
    badge: 'Tips',
    title: 'Red Dead Secrets',
    rating: '4.5',
    author: 'Author',
    readTime: '3m read',
    art: 'rdr2' as const,
    avatar: 'avatar-4' as const,
  },
];
