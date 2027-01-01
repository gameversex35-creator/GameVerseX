import type {
  MarketCategory,
  MarketOrderDocument,
  MarketProduct,
} from '../types/marketplace.types';

/**
 * MongoDB Backend API Contract Boundary.
 *
 * Inspection note: The existing GameVerse X backend currently uses Express +
 * RAWG proxy (and Firebase Firestore for Game Discovery / existing admin tools).
 * No MongoDB / Mongoose connection is present in this repository yet.
 *
 * Wire these endpoints once your Express + MongoDB backend routes are live.
 */
export const MARKETPLACE_MONGO_API = {
  basePath: '/api/v1/marketplace',
  categories: '/api/v1/marketplace/categories',
  products: '/api/v1/marketplace/products',
  productBySlug: (slug: string) =>
    `/api/v1/marketplace/products/${encodeURIComponent(slug)}`,
  orders: '/api/v1/marketplace/orders',
  razorpayCreateOrder: '/api/v1/marketplace/payments/razorpay/order',
  razorpayVerify: '/api/v1/marketplace/payments/razorpay/verify',
} as const;

export interface MarketplaceBackendAdapter {
  readonly isMongoConnected: false;
  listCategories: () => Promise<MarketCategory[]>;
  listProducts: () => Promise<MarketProduct[]>;
  listOrders: () => Promise<MarketOrderDocument[]>;
}
