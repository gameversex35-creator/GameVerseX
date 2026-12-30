import type {
  DiscoveryCardItem,
  LiveActivityFeedItem,
  TrendingMetric,
} from '../types';

export const discoverCarouselGames: DiscoveryCardItem[] = [
  {
    id: 'disc-rdr2',
    title: 'Red Dead Redemption 2',
    subtitle: 'Open World · Action Adventure',
    art: 'rdr2',
  },
  {
    id: 'disc-palworld',
    title: 'Palworld',
    subtitle: 'Survival · Creature Crafting',
    art: 'palworld',
  },
  {
    id: 'disc-poe2',
    title: 'Path of Exile 2',
    subtitle: 'Action RPG · Dark Fantasy',
    art: 'poe2',
  },
];

export const newReleaseGames: DiscoveryCardItem[] = [
  {
    id: 'rel-rdr2',
    title: 'Red Dead Redemption II',
    art: 'rdr2',
  },
  {
    id: 'rel-elden',
    title: 'Elden Ring',
    art: 'elden-ring',
  },
  {
    id: 'rel-palworld',
    title: 'Palworld',
    art: 'palworld',
  },
  {
    id: 'rel-mh',
    title: 'Monster Hunter',
    art: 'monster-hunter',
  },
];

export const discoverGridItems: DiscoveryCardItem[] = [
  {
    id: 'grid-featured',
    title: 'Featured Categories',
    subtitle: 'Curated Collections',
    art: 'cyberpunk',
  },
  {
    id: 'grid-rpg',
    title: 'Dark Fantasy & RPG',
    subtitle: '148 Titles',
    art: 'elden-ring',
  },
  {
    id: 'grid-indie',
    title: 'Co-op & Survival',
    subtitle: '92 Titles',
    art: 'palworld',
  },
  {
    id: 'grid-action',
    title: 'Tactical Action',
    subtitle: '115 Titles',
    art: 'do-pure',
  },
];

export const discoveryLiveActivity: LiveActivityFeedItem[] = [
  {
    id: 'act-1',
    title: 'Featured Creators',
    description: 'Downloaded 48k new builds and mods 2h ago.',
    art: 'avatar-1',
  },
  {
    id: 'act-2',
    title: 'Elden Shadow DLC News',
    description: 'Community showcase spotlight now streaming live.',
    art: 'elden-ring',
  },
  {
    id: 'act-3',
    title: 'Pure Horizon Discoveries',
    description: 'Top-rated co-op maps and starter servers online.',
    art: 'palworld',
  },
  {
    id: 'act-4',
    title: 'Builders & Collection',
    description: 'Updated seasonal leaderboards across all hubs.',
    art: 'poe2',
  },
];

export const discoveryTrendingMetrics: TrendingMetric[] = [
  { id: 'tm-1', label: 'Game Navigating', percent: 59 },
  { id: 'tm-2', label: 'Trending Indie', percent: 36 },
  { id: 'tm-3', label: 'Co-op Gaming', percent: 38 },
];
