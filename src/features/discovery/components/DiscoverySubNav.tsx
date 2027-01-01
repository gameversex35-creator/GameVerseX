import { NavLink } from 'react-router-dom';
import { DISCOVERY_ROUTES } from '../discoveryRoutes';
import { useDiscoveryStorage } from '../hooks/useDiscoveryStorage';

export function DiscoverySubNav() {
  const { favourites, collection } = useDiscoveryStorage();
  const savedCount = new Set([
    ...favourites.map((g) => g.slug),
    ...collection.map((g) => g.slug),
  ]).size;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium whitespace-nowrap shrink-0 transition ${
      isActive
        ? 'border-white text-white'
        : 'border-transparent text-[#9a9a9a] hover:text-white'
    }`;

  return (
    <nav
      aria-label="Game Discovery sections"
      className="flex items-center gap-6 overflow-x-auto border-b border-white/12"
    >
      <NavLink to={DISCOVERY_ROUTES.discovery} end className={linkClass}>
        Catalogue
      </NavLink>
      <NavLink to={DISCOVERY_ROUTES.discoverySearch} className={linkClass}>
        Search Results
      </NavLink>
      <NavLink to={DISCOVERY_ROUTES.discoveryCollection} className={linkClass}>
        <span>My Collection</span>
        {savedCount > 0 ? (
          <span className="gvx-chip px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
            {savedCount}
          </span>
        ) : null}
      </NavLink>
    </nav>
  );
}
