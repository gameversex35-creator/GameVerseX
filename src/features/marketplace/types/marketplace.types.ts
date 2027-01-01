/**
 * MongoDB-ready TypeScript data structures for the GameVerse X Marketplace module.
 * Field naming aligns directly with future Mongoose / MongoDB collections
 * (`products`, `categories`, `orders`).
 */

export type MarketCategorySlug =
  | 'gaming-accessories'
  | 'gaming-setup'
  | 'gaming-merchandise'
  | 'gaming-gear';

export type ProductAvailability = 'in_stock' | 'low_stock' | 'out_of_stock';

export type MarketSortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'newest'
  | 'name_asc';

export interface ProductSpecification {
  readonly label: string;
  readonly value: string;
}

export interface MarketCategory {
  readonly _id: string;
  readonly slug: MarketCategorySlug;
  readonly name: string;
  readonly description: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly subcategories: readonly string[];
}

export interface MarketProduct {
  readonly _id: string;
  readonly slug: string;
  readonly sku: string;
  readonly name: string;
  readonly categorySlug: MarketCategorySlug;
  readonly subcategory: string;
  readonly priceInr: number;
  readonly description: string;
  readonly shortDescription: string;
  readonly availability: ProductAvailability;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly gallery: readonly string[];
  readonly specs: readonly ProductSpecification[];
  readonly isFeatured?: boolean;
  readonly isTrending?: boolean;
  readonly isNewArrival?: boolean;
  readonly createdAt: string;
}

export interface MarketCartItem {
  readonly productId: string;
  readonly quantity: number;
}

export interface CheckoutCustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentGatewayStatus = 'pending_integration' | 'unavailable';

export interface MarketOrderItemSnapshot {
  readonly productId: string;
  readonly sku: string;
  readonly name: string;
  readonly unitPriceInr: number;
  readonly quantity: number;
  readonly lineTotalInr: number;
}

export interface MarketOrderDocument {
  readonly _id: string;
  readonly orderNumber: string;
  readonly items: readonly MarketOrderItemSnapshot[];
  readonly subtotalInr: number;
  readonly shippingInr: number;
  readonly totalInr: number;
  readonly customer: CheckoutCustomerDetails;
  readonly paymentProvider: 'razorpay';
  readonly paymentStatus: 'pending';
  readonly razorpayOrderId: string | null;
  readonly createdAt: string;
}
