import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Gamepad2,
  Home,
  Puzzle,
  Store,
  X,
} from 'lucide-react';
import type { RoutePath } from '../../types';

interface SidebarNavProps {
  isHome: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  label: string;
  to: RoutePath;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Game Guide Hub', to: '/guides', icon: BookOpen },
  { label: 'Game Discovery', to: '/discovery', icon: Gamepad2 },
  { label: 'Marketplace', to: '/marketplace', icon: Store },
  { label: 'Plugin Store', to: '/plugins', icon: Puzzle },
];

const GUIDE_SUB_LINKS = [
  { label: 'Maps & Locations', to: '/guides/maps', matchPrefix: '/guides/maps' },
  { label: 'Game Levels', to: '/guides/levels', matchPrefix: '/guides/levels' },
  {
    label: 'Settings & Optimizations',
    to: '/guides/optimization',
    matchPrefix: '/guides/optimization',
  },
  { label: 'Tips & Tricks', to: '/guides/tips', matchPrefix: '/guides/tips' },
];

const DISCOVERY_SUB_LINKS = [
  { label: 'Catalogue', to: '/discovery', matchPrefix: '/discovery', exact: true },
  {
    label: 'Search',
    to: '/discovery/search',
    matchPrefix: '/discovery/search',
    exact: false,
  },
  {
    label: 'My Collection',
    to: '/discovery/collection',
    matchPrefix: '/discovery/collection',
    exact: false,
  },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({
  isHome,
  mobileOpen,
  onCloseMobile,
}) => {
  const location = useLocation();
  const inGuidesSection = location.pathname.startsWith('/guides');
  const inDiscoverySection = location.pathname.startsWith('/discovery');

  const navContent = (
    <nav aria-label="Primary Navigation" className="flex flex-col gap-1 p-3">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const showGuideSubmenu = item.to === '/guides' && inGuidesSection;
        const showDiscoverySubmenu =
          item.to === '/discovery' && inDiscoverySection;

        return (
          <React.Fragment key={item.to}>
            <NavLink
              to={item.to}
              end={item.to === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) => {
                if (isActive && !isHome) {
                  return 'flex items-center gap-3 rounded-lg bg-[#18a0fb] px-3 py-2.5 text-[13px] font-semibold text-white shadow-xs transition';
                }
                if (isActive && isHome) {
                  return 'flex items-center gap-3 rounded-lg bg-[#1c2128] px-3 py-2.5 text-[13px] font-semibold text-white border border-white/10 transition';
                }
                return 'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-gray-400 transition hover:bg-white/5 hover:text-gray-100';
              }}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>

            {showGuideSubmenu && (
              <div className="my-1 rounded-xl border border-white/8 bg-[#13161c] p-2.5">
                <div className="mb-1.5 flex items-center gap-1.5 px-1.5 text-[10px] font-bold tracking-wider text-[#38bdf8] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
                  <span>GAME GUIDE HUB</span>
                </div>
                <div className="flex flex-col gap-0.5 pl-2">
                  {GUIDE_SUB_LINKS.map((sub) => {
                    const isSubActive = location.pathname.startsWith(
                      sub.matchPrefix
                    );

                    return (
                      <Link
                        key={sub.label}
                        to={sub.to}
                        onClick={onCloseMobile}
                        className={`rounded-md px-2 py-1.5 text-xs transition ${
                          isSubActive
                            ? 'bg-white/8 font-semibold text-white'
                            : 'text-gray-400 hover:bg-white/5 hover:text-gray-100'
                        }`}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
            {showDiscoverySubmenu && (
              <div className="my-1 rounded-xl border border-white/8 bg-[#13161c] p-2.5">
                <div className="mb-1.5 flex items-center gap-1.5 px-1.5 text-[10px] font-bold tracking-wider text-[#38bdf8] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
                  <span>GAME DISCOVERY</span>
                </div>
                <div className="flex flex-col gap-0.5 pl-2">
                  {DISCOVERY_SUB_LINKS.map((sub) => {
                    const isSubActive = sub.exact
                      ? location.pathname === sub.matchPrefix
                      : location.pathname.startsWith(sub.matchPrefix);

                    return (
                      <Link
                        key={sub.label}
                        to={sub.to}
                        onClick={onCloseMobile}
                        className={`rounded-md px-2 py-1.5 text-xs transition ${
                          isSubActive
                            ? 'bg-white/8 font-semibold text-white'
                            : 'text-gray-400 hover:bg-white/5 hover:text-gray-100'
                        }`}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop persistent left sidebar */}
      <aside className="hidden lg:flex lg:w-[215px] lg:shrink-0 lg:flex-col lg:border-r lg:border-white/8 lg:bg-[#0d0f12]">
        <div className="sticky top-14 pt-2">{navContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col border-r border-white/10 bg-[#0d0f12]">
            <div className="flex h-14 items-center justify-between border-b border-white/8 px-4">
              <span className="text-sm font-bold tracking-wide text-white uppercase">
                GAMEVERSEX
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-md p-1 text-gray-400 hover:bg-white/10 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {navContent}
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
