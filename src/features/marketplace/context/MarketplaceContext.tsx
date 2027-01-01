import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getProductById } from '../data/catalog';
import type {
  CheckoutCustomerDetails,
  MarketCartItem,
  MarketOrderDocument,
  MarketOrderItemSnapshot,
} from '../types/marketplace.types';

const CART_STORAGE_KEY = 'gvx.marketplace.cart.v2';
const WISHLIST_STORAGE_KEY = 'gvx.marketplace.wishlist.v2';
const DRAFT_CHECKOUT_KEY = 'gvx.marketplace.checkout.v2';

export const SHIPPING_FEE_INR = 199;
export const FREE_SHIPPING_THRESHOLD_INR = 4999;
export const MAX_CART_QUANTITY = 20;

export const EMPTY_CUSTOMER_DETAILS: CheckoutCustomerDetails = {
  fullName: '',
  email: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
};

interface MarketplaceContextValue {
  cartItems: readonly MarketCartItem[];
  wishlistIds: readonly string[];
  orders: readonly MarketOrderDocument[];
  checkoutDetails: CheckoutCustomerDetails;
  cartCount: number;
  wishlistCount: number;
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getCartQuantity: (productId: string) => number;
  toggleWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  moveWishlistItemToCart: (productId: string) => boolean;
  isInWishlist: (productId: string) => boolean;
  setCheckoutDetails: (details: CheckoutCustomerDetails) => void;
  buildOrderSnapshots: () => MarketOrderItemSnapshot[];
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

function parseJsonSafe(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function parseStoredCart(raw: string | null): MarketCartItem[] {
  const parsed = parseJsonSafe(raw);
  if (!Array.isArray(parsed)) return [];
  const merged = new Map<string, number>();
  for (const entry of parsed) {
    if (typeof entry !== 'object' || entry === null) continue;
    const record = entry as Record<string, unknown>;
    if (typeof record.productId !== 'string') continue;
    const product = getProductById(record.productId);
    if (!product || product.availability === 'out_of_stock') continue;
    if (
      typeof record.quantity !== 'number' ||
      !Number.isFinite(record.quantity) ||
      record.quantity < 1
    ) {
      continue;
    }
    const safeQty = Math.min(MAX_CART_QUANTITY, Math.round(record.quantity));
    const current = merged.get(record.productId) ?? 0;
    merged.set(record.productId, Math.min(MAX_CART_QUANTITY, current + safeQty));
  }
  return Array.from(merged.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export function parseStoredWishlist(raw: string | null): string[] {
  const parsed = parseJsonSafe(raw);
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const entry of parsed) {
    if (typeof entry !== 'string' || seen.has(entry)) continue;
    if (!getProductById(entry)) continue;
    seen.add(entry);
    valid.push(entry);
  }
  return valid;
}

export function parseStoredCheckoutDetails(raw: string | null): CheckoutCustomerDetails {
  const parsed = parseJsonSafe(raw);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ...EMPTY_CUSTOMER_DETAILS };
  }
  const record = parsed as Record<string, unknown>;
  const pickString = (key: keyof CheckoutCustomerDetails) =>
    typeof record[key] === 'string' ? (record[key] as string) : '';

  return {
    fullName: pickString('fullName'),
    email: pickString('email'),
    phone: pickString('phone'),
    addressLine1: pickString('addressLine1'),
    addressLine2: pickString('addressLine2'),
    city: pickString('city'),
    state: pickString('state'),
    pincode: pickString('pincode'),
  };
}

function readStorageRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<MarketCartItem[]>(() =>
    typeof window !== 'undefined'
      ? parseStoredCart(readStorageRaw(CART_STORAGE_KEY))
      : [],
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    typeof window !== 'undefined'
      ? parseStoredWishlist(readStorageRaw(WISHLIST_STORAGE_KEY))
      : [],
  );
  const [checkoutDetails, setCheckoutDetailsState] =
    useState<CheckoutCustomerDetails>(() =>
      typeof window !== 'undefined'
        ? parseStoredCheckoutDetails(readStorageRaw(DRAFT_CHECKOUT_KEY))
        : { ...EMPTY_CUSTOMER_DETAILS },
    );

  // Completed orders intentionally stay empty until MongoDB + Razorpay backend are connected.
  const [orders] = useState<MarketOrderDocument[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota/privacy restrictions gracefully
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota/privacy restrictions gracefully
    }
  }, [wishlistIds]);

  const setCheckoutDetails = useCallback((details: CheckoutCustomerDetails) => {
    setCheckoutDetailsState(details);
    try {
      window.localStorage.setItem(DRAFT_CHECKOUT_KEY, JSON.stringify(details));
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const addToCart = useCallback((productId: string, quantity = 1) => {
    const product = getProductById(productId);
    if (!product || product.availability === 'out_of_stock') return;
    const safeDelta = Math.max(1, Math.round(quantity));
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(MAX_CART_QUANTITY, item.quantity + safeDelta) }
            : item,
        );
      }
      return [...prev, { productId, quantity: Math.min(MAX_CART_QUANTITY, safeDelta) }];
    });
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    const bounded = Math.min(MAX_CART_QUANTITY, Math.max(1, Math.round(quantity)));
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: bounded } : item,
      ),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const getCartQuantity = useCallback(
    (productId: string) =>
      cartItems.find((item) => item.productId === productId)?.quantity ?? 0,
    [cartItems],
  );

  const toggleWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  }, []);

  const removeFromWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const moveWishlistItemToCart = useCallback(
    (productId: string): boolean => {
      const product = getProductById(productId);
      if (!product || product.availability === 'out_of_stock') return false;
      const existingQty =
        cartItems.find((item) => item.productId === productId)?.quantity ?? 0;
      if (existingQty >= MAX_CART_QUANTITY) return false;
      addToCart(productId, 1);
      removeFromWishlist(productId);
      return true;
    },
    [addToCart, cartItems, removeFromWishlist],
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds],
  );

  const buildOrderSnapshots = useCallback((): MarketOrderItemSnapshot[] => {
    return cartItems
      .map((entry) => {
        const product = getProductById(entry.productId);
        if (!product) return null;
        return {
          productId: product._id,
          sku: product.sku,
          name: product.name,
          unitPriceInr: product.priceInr,
          quantity: entry.quantity,
          lineTotalInr: product.priceInr * entry.quantity,
        };
      })
      .filter((item): item is MarketOrderItemSnapshot => item !== null);
  }, [cartItems]);

  const totals = useMemo(() => {
    let subtotalInr = 0;
    let cartCount = 0;
    for (const entry of cartItems) {
      const product = getProductById(entry.productId);
      if (!product) continue;
      subtotalInr += product.priceInr * entry.quantity;
      cartCount += entry.quantity;
    }
    const shippingInr =
      subtotalInr === 0 || subtotalInr >= FREE_SHIPPING_THRESHOLD_INR
        ? 0
        : SHIPPING_FEE_INR;
    return {
      cartCount,
      subtotalInr,
      shippingInr,
      totalInr: subtotalInr + shippingInr,
    };
  }, [cartItems]);

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      cartItems,
      wishlistIds,
      orders,
      checkoutDetails,
      cartCount: totals.cartCount,
      wishlistCount: wishlistIds.length,
      subtotalInr: totals.subtotalInr,
      shippingInr: totals.shippingInr,
      totalInr: totals.totalInr,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      getCartQuantity,
      toggleWishlist,
      removeFromWishlist,
      moveWishlistItemToCart,
      isInWishlist,
      setCheckoutDetails,
      buildOrderSnapshots,
    }),
    [
      cartItems,
      wishlistIds,
      orders,
      checkoutDetails,
      totals,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      getCartQuantity,
      toggleWishlist,
      removeFromWishlist,
      moveWishlistItemToCart,
      isInWishlist,
      setCheckoutDetails,
      buildOrderSnapshots,
    ],
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
