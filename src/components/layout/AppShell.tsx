import React, { useEffect, useState } from 'react';
import { PanelRightClose, PanelRightOpen, X } from 'lucide-react';
import { Header } from './Header';
import { SidebarNav } from './SidebarNav';
import { Footer } from './Footer';

interface AppShellProps {
  children: React.ReactNode;
  rightSidebar?: React.ReactNode;
  searchPlaceholder?: string;
  isHome?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  rightSidebar,
  searchPlaceholder,
  isHome = false,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);
  const [mobileRightOpen, setMobileRightOpen] = useState(false);

  useEffect(() => {
    if (!mobileRightOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileRightOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileRightOpen]);

  return (
    <div className="flex min-h-dvh flex-col bg-[#0d0f12] text-gray-100">
      <Header
        searchPlaceholder={searchPlaceholder}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <div className="flex flex-1 min-w-0">
        <SidebarNav
          isHome={isHome}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="relative flex flex-1 min-w-0 overflow-x-clip bg-[#101216]">
          <main className="flex-1 min-w-0 p-4 sm:p-5 lg:p-6 transition-all duration-300 ease-in-out">
            {/* Compact reopen button on desktop when side panel is hidden */}
            {rightSidebar && !rightSidebarOpen && (
              <div className="mb-3 hidden justify-end xl:flex">
                <button
                  type="button"
                  onClick={() => setRightSidebarOpen(true)}
                  aria-expanded={false}
                  aria-label="Show side panel"
                  title="Show side panel"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#161920] px-2.5 py-1.5 text-xs font-medium text-gray-300 transition hover:border-white/25 hover:bg-[#1e222a] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
                >
                  <PanelRightOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show panel</span>
                </button>
              </div>
            )}

            {/* Mobile / Tablet open button over content when drawer is closed */}
            {rightSidebar && (
              <div className="mb-3 flex justify-end xl:hidden">
                <button
                  type="button"
                  onClick={() => setMobileRightOpen(true)}
                  aria-expanded={mobileRightOpen}
                  aria-label="Show side panel"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#161920] px-2.5 py-1.5 text-xs font-medium text-gray-300 transition hover:border-white/25 hover:bg-[#1e222a] hover:text-white"
                >
                  <PanelRightOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Side panel</span>
                </button>
              </div>
            )}

            {children}
          </main>

          {/* Desktop Slide-In / Slide-Out Right Sidebar */}
          {rightSidebar && (
            <aside
              aria-hidden={!rightSidebarOpen}
              className={`hidden xl:block shrink-0 overflow-hidden bg-[#121419] transition-[width,opacity,transform,border-color] duration-300 ease-in-out ${
                rightSidebarOpen
                  ? 'w-[272px] translate-x-0 border-l border-white/8 opacity-100'
                  : 'pointer-events-none w-0 translate-x-6 border-l border-transparent opacity-0'
              }`}
            >
              <div className="flex w-[272px] flex-col gap-5 p-4 sm:p-5">
                <div className="-mb-2 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setRightSidebarOpen(false)}
                    aria-expanded={true}
                    aria-label="Hide side panel"
                    title="Hide side panel"
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#171a20] px-2 py-1 text-[11px] font-medium text-gray-300 transition hover:border-white/25 hover:bg-[#1e222a] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb]"
                  >
                    <PanelRightClose className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hide</span>
                  </button>
                </div>
                {rightSidebar}
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Slide-In Right Drawer */}
      {rightSidebar && (
        <div
          className={`fixed inset-0 z-40 xl:hidden transition-opacity duration-300 ${
            mobileRightOpen
              ? 'pointer-events-auto opacity-100'
              : 'pointer-events-none opacity-0'
          }`}
          aria-hidden={!mobileRightOpen}
        >
          <div
            className="absolute inset-0 bg-black/65 backdrop-blur-[1px]"
            onClick={() => setMobileRightOpen(false)}
          />
          <aside
            className={`gvx-scrollbar fixed inset-y-0 right-0 z-50 flex w-[280px] max-w-[85vw] flex-col overflow-y-auto border-l border-white/10 bg-[#121419] p-4 shadow-2xl transition-transform duration-300 ease-in-out sm:p-5 ${
              mobileRightOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div className="mb-3 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setMobileRightOpen(false)}
                aria-label="Close side panel"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-gray-300 transition hover:bg-white/8 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-5">{rightSidebar}</div>
          </aside>
        </div>
      )}

      <Footer />
    </div>
  );
};
