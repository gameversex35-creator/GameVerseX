import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Map as MapIcon,
  Shield,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { resolveMediaUrl } from '../../config/api';

interface HeaderProps {
  searchPlaceholder?: string;
  transparent?: boolean;
  onToggleMobileMenu?: () => void;
}

const PRIMARY_LINKS = [
  { to: '/', label: 'Home', exact: true },
  { to: '/discovery', label: 'Discovery', exact: false },
  { to: '/guides', label: 'Guides', exact: false },
  { to: '/plugins', label: 'Plugins', exact: false },
  { to: '/news-hub', label: 'News Hub', exact: false },
];

export const GameVerseXLogoMark: React.FC<{ className?: string }> = ({
  className = 'h-[22px] w-[22px]',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <g transform="rotate(-30 12 12)">
      <circle cx="7.3" cy="3.2" r="1.45" />
      <rect x="5.5" y="4.7" width="3.6" height="14.6" rx="1.8" />
      <rect x="14.9" y="4.7" width="3.6" height="14.6" rx="1.8" />
      <circle cx="16.7" cy="20.8" r="1.45" />
    </g>
  </svg>
);

export const Header: React.FC<HeaderProps> = ({ transparent = false }) => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
    setMobileNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  useEffect(() => {
    if (!mobileNavOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleResize = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileNavOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    mq.addEventListener('change', handleResize);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKey);
      mq.removeEventListener('change', handleResize);
    };
  }, [mobileNavOpen]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    setMobileNavOpen(false);
    await logout();
    navigate('/');
  };

  const isActiveLink = (to: string, exact: boolean) =>
    exact
      ? location.pathname === '/'
      : location.pathname === to || location.pathname.startsWith(`${to}/`);

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-colors duration-300 ${
          transparent
            ? 'bg-gradient-to-b from-black/75 via-black/35 to-transparent backdrop-blur-[2px]'
            : 'border-b border-white/12 bg-black/85 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto grid h-[72px] w-full max-w-[1600px] grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:px-10">
          {/* Left: Logo */}
          <Link
            to="/"
            aria-label="GameVerseX"
            className="gvx-appear gvx-appear--scale inline-flex items-center gap-2.5 justify-self-start text-[15.5px] font-semibold tracking-[-0.03em] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-md"
            style={{ '--d': '0.06s' } as React.CSSProperties}
          >
            <GameVerseXLogoMark className="h-[22px] w-[22px] text-white" />
            <span>
              GameVerse<span className="font-normal text-[#9a9a9a]">X</span>
            </span>
          </Link>

          {/* Center: Metallic pill navigation (desktop) */}
          <nav
            id="gvx-primary-nav"
            aria-label="Primary"
            className="hidden items-center gap-2 justify-self-center lg:flex"
          >
            {PRIMARY_LINKS.map((item, idx) => {
              const active = isActiveLink(item.to, item.exact);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  style={{ '--d': `${0.12 + idx * 0.08}s` } as React.CSSProperties}
                  className={`gvx-appear ${
                    idx % 2 === 0 ? 'gvx-appear--scale' : 'gvx-appear--soft'
                  } gvx-nav-pill ${active ? 'gvx-nav-pill--active' : ''}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Auth + Download + Mobile Burger */}
          <div className="flex items-center gap-2 justify-self-end">
            {isAuthenticated && user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label={`${user.displayName || user.username} account menu`}
                  title={user.displayName || user.username}
                  className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                    menuOpen
                      ? 'border-white/70 ring-2 ring-white/20'
                      : 'border-white/25 hover:border-white/55'
                  }`}
                >
                  {user.profileImage ? (
                    <img
                      src={resolveMediaUrl(user.profileImage)}
                      alt={user.displayName || user.username}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center rounded-full bg-[#1a1a1a] text-sm font-medium text-white select-none">
                      {(user.email || user.displayName || user.username)
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  )}
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2.5 w-52 overflow-hidden rounded-xl border border-white/16 bg-[#0a0a0a]/95 py-1.5 shadow-2xl backdrop-blur-xl"
                  >
                    <div className="border-b border-white/10 px-3.5 py-2.5">
                      <div className="truncate text-xs font-semibold text-white">
                        {user.displayName}
                      </div>
                      <div className="truncate text-[11px] text-[#9a9a9a]">
                        @{user.username}
                      </div>
                    </div>
                    <Link
                      to="/profile"
                      role="menuitem"
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d8d8d8] transition hover:bg-white/8 hover:text-white"
                    >
                      <User className="h-3.5 w-3.5 text-[#9a9a9a]" />
                      <span>Profile &amp; Settings</span>
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        role="menuitem"
                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-white/10"
                      >
                        <Shield className="h-3.5 w-3.5 text-white" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}
                    <Link
                      to="/guides/maps"
                      role="menuitem"
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d8d8d8] transition hover:bg-white/8 hover:text-white"
                    >
                      <MapIcon className="h-3.5 w-3.5 text-[#9a9a9a]" />
                      <span>Maps &amp; Locations</span>
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleSignOut()}
                      className="flex w-full items-center gap-2.5 border-t border-white/10 px-3.5 py-2 text-left text-xs text-rose-300 transition hover:bg-rose-500/10"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/signin"
                state={{ from: location }}
                className={`gvx-btn gvx-btn-ghost hidden sm:inline-flex ${
                  isLoading ? 'opacity-70' : ''
                }`}
              >
                Sign In
              </Link>
            )}

            <Link
              to="/download"
              style={{ '--d': '0.28s' } as React.CSSProperties}
              className="gvx-appear gvx-appear--scale gvx-btn gvx-btn-solid px-3.5 sm:px-4"
            >
              Download
            </Link>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-controls="gvx-mobile-nav"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              className="grid h-10 w-10 place-content-center gap-[5px] rounded-md border border-white/16 bg-black/60 backdrop-blur-md transition hover:border-white/35 hover:bg-white/5 lg:hidden"
            >
              <span
                className={`block h-[1.5px] w-4 rounded-sm bg-white transition-transform duration-200 ${
                  mobileNavOpen ? 'translate-y-[6.5px] rotate-45' : ''
                }`}
              />
              <span
                className={`block h-[1.5px] w-4 rounded-sm bg-white transition-opacity duration-200 ${
                  mobileNavOpen ? 'opacity-0' : ''
                }`}
              />
              <span
                className={`block h-[1.5px] w-4 rounded-sm bg-white transition-transform duration-200 ${
                  mobileNavOpen ? '-translate-y-[6.5px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Frosted Glass Drawer */}
      <div
        onClick={() => setMobileNavOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/50 transition-all duration-300 lg:hidden ${
          mobileNavOpen
            ? 'visible opacity-100 backdrop-blur-2xl'
            : 'invisible opacity-0'
        }`}
      />
      <nav
        id="gvx-mobile-nav"
        aria-label="Mobile Primary"
        className={`fixed inset-0 z-40 flex flex-col justify-center gap-3 px-6 pt-24 pb-10 transition-all duration-300 lg:hidden ${
          mobileNavOpen
            ? 'visible opacity-100'
            : 'pointer-events-none invisible opacity-0'
        }`}
      >
        {PRIMARY_LINKS.map((item) => {
          const active = isActiveLink(item.to, item.exact);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`gvx-nav-pill h-14 w-full rounded-[10px] text-[18px] ${
                active ? 'gvx-nav-pill--active' : ''
              }`}
            >
              {item.label}
            </Link>
          );
        })}
        {!isAuthenticated && (
          <Link
            to="/signin"
            state={{ from: location }}
            className="gvx-btn gvx-btn-ghost mt-2 h-14 w-full rounded-[10px] text-[16px]"
          >
            Sign In
          </Link>
        )}
      </nav>
    </>
  );
};
