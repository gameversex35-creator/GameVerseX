import { NavLink } from 'react-router-dom';
import { MARKETPLACE_ROUTES as ROUTES } from '../marketplaceRoutes';
import { useMarketplace } from '../context/MarketplaceContext';

export function MarketSubNav() {
  const { cartCount, wishlistCount } = useMarketplace();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium whitespace-nowrap shrink-0 transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/50 ${
      isActive
        ? 'border-white text-white'
        : 'border-transparent text-[#9a9a9a] hover:text-white'
    }`;

  return (
    <nav
      aria-label="Marketplace sections"
      className="flex items-center gap-6 overflow-x-auto border-b border-white/12"
    >
      <NavLink to={ROUTES.marketplace} end className={linkClass}>
        Home
      </NavLink>
      <NavLink to={ROUTES.marketplaceCategories} className={linkClass}>
        Categories
      </NavLink>
      <NavLink to={ROUTES.marketplaceCart} className={linkClass}>
        <span>Cart</span>
        {cartCount > 0 ? (
          <span className="gvx-chip px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
            {cartCount}
          </span>
        ) : null}
      </NavLink>
      <NavLink to={ROUTES.marketplaceWishlist} className={linkClass}>
        <span>Wishlist</span>
        {wishlistCount > 0 ? (
          <span className="gvx-chip px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
            {wishlistCount}
          </span>
        ) : null}
      </NavLink>
      <NavLink to={ROUTES.marketplaceCheckout} className={linkClass}>
        Checkout
      </NavLink>
      <NavLink to={ROUTES.marketplaceOrders} className={linkClass}>
        My Orders
      </NavLink>
    </nav>
  );
}
