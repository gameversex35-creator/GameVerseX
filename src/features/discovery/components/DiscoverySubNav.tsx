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
    `inline-flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium whitespace-nowrap shrink-0 gv-transition ${
      isActive
        ? 'border-[#3B82F6] text-[#F1F5F9]'
        : 'border-transparent text-[#8B93A9] hover:text-[#F1F5F9]'
    }`;

  return (
    <nav
      aria-label="Game Discovery sections"
      className="flex items-center gap-6 overflow-x-auto border-b border-[#222634]"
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
          <span className="font-mono text-xs text-[#60A5FA] tabular-nums">
            {savedCount}
          </span>
        ) : null}
      </NavLink>
    </nav>
  );
}
