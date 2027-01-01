import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

interface AppShellProps {
  children: React.ReactNode;
  /** Retained as optional for caller compatibility while the right panel is disabled. */
  rightSidebar?: React.ReactNode;
  searchPlaceholder?: string;
  isHome?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  searchPlaceholder,
  isHome = false,
}) => {
  return (
    <div className="relative flex min-h-dvh flex-col bg-black text-white">
      {/* Subtle fixed film-grain texture across the entire site */}
      <div className="gvx-grain" aria-hidden="true" />

      <Header searchPlaceholder={searchPlaceholder} transparent={isHome} />

      <div className="relative z-10 flex flex-1 flex-col min-w-0">
        {isHome ? (
          <main className="flex-1 min-w-0">{children}</main>
        ) : (
          <main className="mx-auto w-full max-w-[1440px] flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
            {children}
          </main>
        )}
      </div>

      <Footer />
    </div>
  );
};
