export const MARKETPLACE_ROUTES = {
  marketplace: '/marketplace',
  marketplaceCategories: '/marketplace/categories',
  marketplaceCategoryDetail: '/marketplace/categories/:slug',
  marketplaceProductDetail: '/marketplace/product/:slug',
  marketplaceCart: '/marketplace/cart',
  marketplaceWishlist: '/marketplace/wishlist',
  marketplaceCheckout: '/marketplace/checkout',
  marketplaceOrders: '/marketplace/orders',
} as const;

export function buildMarketplaceCategoryPath(slug: string): string {
  return `/marketplace/categories/${encodeURIComponent(slug)}`;
}

export function buildMarketplaceProductPath(slug: string): string {
  return `/marketplace/product/${encodeURIComponent(slug)}`;
}

export type MarketplaceRouteKey = keyof typeof MARKETPLACE_ROUTES;
