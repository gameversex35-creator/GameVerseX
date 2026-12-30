import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Gamepad2,
  Puzzle,
  Store,
} from 'lucide-react';

const QUICK_ACCESS_ITEMS = [
  {
    title: 'Discover Games',
    description: 'Browse the shared GameVerseX game catalog and genres.',
    to: '/discovery',
    icon: Gamepad2,
    accent: 'text-[#38bdf8] bg-[#18a0fb]/12',
  },
  {
    title: 'Game Guides',
    description: 'Maps, level walkthroughs, optimization configs, and tips.',
    to: '/guides',
    icon: BookOpen,
    accent: 'text-emerald-300 bg-emerald-500/12',
  },
  {
    title: 'Plugin Store',
    description: 'Performance tools, overlays, audio utilities, and themes.',
    to: '/plugins',
    icon: Puzzle,
    accent: 'text-amber-300 bg-amber-500/12',
  },
  {
    title: 'Marketplace',
    description: 'Explore community items, packs, and digital gear.',
    to: '/marketplace',
    icon: Store,
    accent: 'text-indigo-300 bg-indigo-500/12',
  },
] as const;

export const HomeQuickAccess: React.FC = () => {
  return (
    <section aria-labelledby="home-quick-access-heading">
      <h2
        id="home-quick-access-heading"
        className="mb-3 text-sm sm:text-base font-bold text-white"
      >
        Quick Access
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_ACCESS_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex flex-col justify-between rounded-xl border border-white/8 bg-[#171a20] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#18a0fb]/50 hover:bg-[#1d2128] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18a0fb] motion-reduce:transform-none"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.accent}`}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-gray-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#38bdf8]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-3 text-sm font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-gray-400">
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
