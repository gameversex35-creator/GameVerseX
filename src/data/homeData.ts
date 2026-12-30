import type {
  CommunityUpdate,
  OnlineFriend,
  PlatformStat,
  StoreMiniItem,
  TrendingGame,
} from '../types';

export const trendingDiscoveryGames: TrendingGame[] = [
  {
    id: 'rdr2',
    title: 'Red Dead Redemption 2',
    rating: '4.9',
    votes: '35,075',
    art: 'rdr2',
  },
  {
    id: 'poe2',
    title: 'Path of Exile 2',
    subtitle: 'Action RPG, Dark Fantasy',
    rating: '10.0/10',
    art: 'poe2',
  },
  {
    id: 'do-pure',
    title: 'Do Pure',
    subtitle: 'Lands of Early Flame',
    rating: '10.0/10',
    art: 'do-pure',
  },
  {
    id: 'palworld',
    title: 'Palworld',
    subtitle: 'Pioneers of the Endless',
    rating: '10.0/10',
    art: 'palworld',
  },
];

export const homeItemsColumn: StoreMiniItem[] = [
  {
    id: 'dragon-edition',
    title: 'Crabe of Edition Dragon',
    price: '$9.99',
    originalPrice: '$19.99',
    badge: 'Badge',
    actionLabel: 'Buy',
    actionVariant: 'outline',
    art: 'dragon-armor',
    featuredPortrait: true,
  },
  {
    id: 'vanguard-pack',
    title: 'Vanguard Squad Pack',
    price: '$14.99',
    badge: 'Badge',
    actionLabel: 'Download',
    actionVariant: 'solid',
    art: 'vanguard-squad',
    featuredPortrait: true,
  },
];

export const homePluginsColumn: StoreMiniItem[] = [
  {
    id: 'poe2-support',
    title: 'Path of Exile 2',
    subtitle: 'Path of Game Support',
    price: '$2.59',
    originalPrice: '$7.99',
    actionLabel: 'Buy',
    actionVariant: 'outline',
    art: 'poe2',
  },
  {
    id: 'poe1-collector',
    title: 'Path of Exile 1',
    subtitle: 'Path of Collector',
    price: '$29.99',
    actionLabel: 'Download',
    actionVariant: 'solid',
    art: 'poe1',
  },
];

export const homeWeaponsColumn: StoreMiniItem[] = [
  {
    id: 'tactical-pistol',
    title: 'Plice Sidearm',
    subtitle: 'Mobile Weapons',
    price: '$2.99',
    actionLabel: 'Buy',
    actionVariant: 'outline',
    art: 'tactical-pistol',
  },
  {
    id: 'magnive-weapon',
    title: 'Magnive Weapon',
    subtitle: 'Weapon Systems',
    price: '$9.99',
    actionLabel: 'Download',
    actionVariant: 'solid',
    art: 'assault-rifle',
  },
];

export const homeExtensionsColumn: StoreMiniItem[] = [
  {
    id: 'game-overlay',
    title: 'Game Overlay',
    subtitle: 'Core Accessibility',
    price: '$1.99',
    actionLabel: 'Download',
    actionVariant: 'solid',
    art: 'overlay-pro',
  },
  {
    id: 'hud-telemetry',
    title: 'Tactical Telemetry',
    subtitle: 'For Extension Items',
    price: '$2.99',
    actionLabel: 'Buy',
    actionVariant: 'outline',
    art: 'hud-telemetry',
  },
];

export const homeLiveUser = {
  name: 'Brandon Conocion',
  status: 'Online in Activity',
  sessionTitle: 'Playing Together',
  sessionMeta: '#1 · 2 hours ago',
  art: 'avatar-1' as const,
};

export const homeOnlineFriends: OnlineFriend[] = [
  {
    id: 'friend-1',
    name: 'Path of Exile',
    countBadge: '140',
    highlightBadge: true,
    art: 'poe1',
  },
  {
    id: 'friend-2',
    name: 'Reri Scott',
    countBadge: '2',
    art: 'avatar-2',
  },
  {
    id: 'friend-3',
    name: 'Beal Decgli',
    countBadge: '1',
    art: 'avatar-3',
  },
];

export const homeTopDownloads: PlatformStat[] = [
  {
    id: 'downloads',
    value: '183.95k',
    label: 'Downloads',
    icon: 'download',
  },
  {
    id: 'podcasts',
    value: '17.54k',
    label: 'Games & guides',
    icon: 'games',
  },
  {
    id: 'plugins',
    value: '30.45k',
    label: 'Plugin players',
    icon: 'plugins',
  },
];

export const homeCommunityUpdates: CommunityUpdate[] = [
  {
    id: 'update-1',
    text: 'Curated notes from the GameVerseX network community — winter event live.',
  },
  {
    id: 'update-2',
    text: 'Creator toolkit updates and plugin SDK improvements in development.',
    timeAgo: '19 hours ago',
  },
];
