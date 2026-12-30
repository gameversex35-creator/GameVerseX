import type {
  CartPreviewItem,
  MarketplaceProduct,
  TopSellerRow,
} from '../types';

export const marketplaceProducts: MarketplaceProduct[] = [
  {
    id: 'mp-1',
    title: 'Viper Tactical Rifle',
    category: 'Weapons',
    rarity: 'Common',
    rarityColor: 'cyan',
    price: '$1.99',
    rating: 5,
    art: 'weapon-sniper',
  },
  {
    id: 'mp-2',
    title: 'Solaris Blaze SMG',
    category: 'Weapons',
    rarity: 'Rare',
    rarityColor: 'amber',
    price: '$14.99',
    rating: 5,
    art: 'weapon-smg',
  },
  {
    id: 'mp-3',
    title: 'Crimson Ranger Skin',
    category: 'Cosmetics',
    price: '$24.99',
    rating: 5,
    art: 'cosmetic-ranger',
    featuredAction: true,
  },
  {
    id: 'mp-4',
    title: 'Void Specter Armor',
    category: 'Cosmetics',
    price: '$24.99',
    rating: 5,
    art: 'cosmetic-specter',
    featuredAction: true,
  },
  {
    id: 'mp-5',
    title: 'Obsidian Cyber Crate',
    category: 'Bundles',
    rarity: 'Exclusive',
    rarityColor: 'purple',
    price: '$24.99',
    rating: 5,
    art: 'bundle-crate',
  },
];

export const marketplaceTopSellersGrid: MarketplaceProduct[] = [
  {
    id: 'ts-1',
    title: 'GAME STONE',
    category: 'Currency',
    price: '$1.99',
    rating: 5,
    art: 'game-stone',
  },
  {
    id: 'ts-2',
    title: 'SWORD STRIKE',
    category: 'Weapons',
    price: '$1.99',
    rating: 5,
    art: 'sword-strike',
  },
  {
    id: 'ts-3',
    title: 'CYBER MAVERICK',
    category: 'Cosmetics',
    price: '$1.99',
    rating: 5,
    art: 'cyber-maverick',
  },
  {
    id: 'ts-4',
    title: 'SHADOW PACK',
    category: 'Bundles',
    rarity: 'Bundle',
    rarityColor: 'purple',
    price: '$14.99',
    rating: 5,
    art: 'shadow-pack',
  },
];

export const marketplaceFilterCounts = [
  { id: 'All Items', label: 'All Items', count: 6 },
  { id: 'Weapons', label: 'Weapons', count: 2 },
  { id: 'Cosmetics', label: 'Skins', count: 2 },
  { id: 'Currency', label: 'Currency', count: 2 },
  { id: 'Bundles', label: 'Bundles', count: 1 },
] as const;

export const marketplaceCartPreview: CartPreviewItem[] = [
  {
    id: 'cart-1',
    title: 'Pixel Lava Overload',
    subtitle: '1x Pack of Cards',
    art: 'lava-overload',
  },
];

export const marketplaceTopSellingSidebar: TopSellerRow[] = [
  {
    id: 'tss-1',
    title: 'Apex Void Guard',
    subtitle: 'Weapon Skin',
    price: '$1.99',
    art: 'weapon-sniper',
  },
  {
    id: 'tss-2',
    title: 'Chrome Striker',
    subtitle: 'Verified Pack',
    price: '$14.99',
    art: 'cosmetic-ranger',
  },
  {
    id: 'tss-3',
    title: 'Neon Shard Vault',
    subtitle: '1,200 Credits',
    price: '$1.99',
    art: 'game-stone',
  },
  {
    id: 'tss-4',
    title: 'Phantom Armory',
    subtitle: 'Bundle Set',
    price: '$14.99',
    art: 'shadow-pack',
  },
];
