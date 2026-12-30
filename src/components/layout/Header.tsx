import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LogOut,
  Map as MapIcon,
  Menu,
  Search,
  Shield,
  User,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { resolveMediaUrl } from '../../config/api';

interface HeaderProps {
  searchPlaceholder?: string;
  onToggleMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchPlaceholder,
  onToggleMobileMenu,
}) => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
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

  const handleSignOut = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-white/8 bg-[#0d0f12] px-3 sm:px-4 lg:px-5">
      {/* Left: Mobile toggle + Logo + Support + Optional Contextual Search */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-4 lg:gap-5">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="inline-flex shrink-0 items-center justify-center rounded-md p-1.5 text-gray-300 hover:bg-white/8 hover:text-white lg:hidden"
          aria-label="Toggle navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 sm:gap-2.5 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] rounded-md"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0d0f12] shadow-xs">
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="7" />
              <circle cx="12" cy="12" r="2.2" fill="currentColor" />
              <line x1="12" y1="5" x2="12" y2="9.5" />
              <line x1="6.5" y1="15.5" x2="10" y2="13.5" />
              <line x1="17.5" y1="15.5" x2="14" y2="13.5" />
            </svg>
          </span>
          <span className="text-sm sm:text-[15px] font-extrabold tracking-wide uppercase">
            GAMEVERSE
          </span>
        </Link>

        <button
          type="button"
          className="hidden sm:inline-flex shrink-0 items-center gap-1 text-xs font-medium text-gray-300 transition hover:text-white"
        >
          <span>Support</span>
          {searchPlaceholder && <ChevronDown className="h-3.5 w-3.5 text-gray-400" />}
        </button>

        {searchPlaceholder && (
          <div className="relative hidden md:block w-52 lg:w-64">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              type="search"
              readOnly
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full rounded-md border border-white/10 bg-[#171a20] py-1.5 pl-8 pr-3 text-xs text-gray-200 placeholder:text-gray-500 focus:border-[#18a0fb] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Right: Account / Sign In + Download */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        {isAuthenticated && user ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label={`${user.displayName || user.username} account menu`}
              title={user.displayName || user.username}
              className={`flex h-8 w-8 items-center justify-center overflow-hidden rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] ${
                menuOpen
                  ? 'ring-2 ring-white/40'
                  : 'hover:ring-2 hover:ring-white/25'
              }`}
            >
              {user.profileImage ? (
                <img
                  src={resolveMediaUrl(user.profileImage)}
                  alt={user.displayName || user.username}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center rounded-full bg-[#689f38] text-sm font-medium text-white select-none">
                  {(user.email || user.displayName || user.username)
                    .charAt(0)
                    .toUpperCase()}
                </span>
              )}
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-white/12 bg-[#161920] py-1.5 shadow-2xl"
              >
                <div className="border-b border-white/8 px-3 py-2">
                  <div className="truncate text-xs font-semibold text-white">
                    {user.displayName}
                  </div>
                  <div className="truncate text-[11px] text-gray-400">
                    @{user.username}
                  </div>
                </div>
                <Link
                  to="/profile"
                  role="menuitem"
                  className="flex items-center gap-2 px-3 py-2 text-xs text-gray-200 transition hover:bg-white/6 hover:text-white"
                >
                  <User className="h-3.5 w-3.5 text-gray-400" />
                  <span>Profile &amp; Settings</span>
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    role="menuitem"
                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#38bdf8] transition hover:bg-[#18a0fb]/10"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span>Admin Dashboard</span>
                  </Link>
                )}
                <Link
                  to="/guides/maps"
                  role="menuitem"
                  className="flex items-center gap-2 px-3 py-2 text-xs text-gray-200 transition hover:bg-white/6 hover:text-white"
                >
                  <MapIcon className="h-3.5 w-3.5 text-gray-400" />
                  <span>Maps &amp; Locations</span>
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleSignOut()}
                  className="flex w-full items-center gap-2 border-t border-white/8 px-3 py-2 text-left text-xs text-rose-300 transition hover:bg-rose-500/10"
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
            className={`inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#16191f] px-2.5 sm:px-3 py-1.5 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:bg-[#1e222a] ${
              isLoading ? 'opacity-70' : ''
            }`}
          >
            <UserCircle2 className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
            <span>Sign In</span>
          </Link>
        )}

        <Link
          to="/download"
          className="rounded-md bg-[#18a0fb] px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#35b2ff]"
        >
          Download
        </Link>
      </div>
    </header>
  );
};
