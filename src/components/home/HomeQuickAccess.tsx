import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Gamepad2, Puzzle, Store } from 'lucide-react';

const AMBIENT_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260421_072701_f6a01abb-eb30-4559-9d6e-774362defbc3.mp4';

/**
 * 3-column monochrome obsidian-chrome showcase cards with ambient glow
 * and center video fade — 100% GameVerseX routes and content.
 */
export const HomeQuickAccess: React.FC = () => {
  const [videoUnavailable, setVideoUnavailable] = useState(false);

  return (
    <section
      aria-labelledby="home-quick-access-heading"
      className="w-full py-2"
    >
      <h2
        id="home-quick-access-heading"
        className="mb-7 text-center text-2xl font-medium tracking-[-0.04em] text-white sm:mb-9 sm:text-3xl md:text-4xl"
      >
        Explore <em className="gvx-serif-em text-[1.08em]">GameVerseX</em>
      </h2>

      <div className="grid grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-3">
        {/* Card 1: Game Guide Hub */}
        <Link
          to="/guides"
          className="gvx-card group flex h-[340px] flex-col overflow-hidden p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:h-[390px] sm:p-8"
        >
          <div
            className="pointer-events-none absolute top-1/2 -left-[280px] h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-white opacity-[0.07] blur-[70px] transition-opacity duration-300 group-hover:opacity-[0.12]"
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full flex-col">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-xl font-medium leading-snug tracking-[-0.03em] text-white sm:text-2xl">
                Game Guide Hub
                <br />
                <em className="gvx-serif-em text-[1.08em]">&amp; Walkthroughs</em>
              </h3>
              <BookOpen
                className="h-5 w-5 shrink-0 text-[#d8d8d8] transition-transform duration-200 group-hover:scale-110"
                aria-hidden="true"
              />
            </div>

            <p className="mt-10 max-w-[280px] text-[13px] font-normal leading-relaxed text-[#9a9a9a] sm:mt-14 sm:text-sm">
              Community maps, level walkthroughs, optimization settings, and
              practical gameplay tips built for every session.
            </p>

            <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-medium text-white">
              <span>Browse Guides</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[#9a9a9a] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                aria-hidden="true"
              />
            </span>
          </div>
        </Link>

        {/* Card 2: Game Discovery (center ambient video with fade) */}
        <Link
          to="/discovery"
          className="gvx-card group flex h-[340px] flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:h-[390px]"
        >
          <div className="relative h-[70%] w-full overflow-hidden bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.14),#0a0a0a_75%)]">
            {!videoUnavailable && (
              <video
                autoPlay
                loop
                muted
                playsInline
                onError={() => setVideoUnavailable(true)}
                className="block h-full w-full object-cover opacity-85 grayscale transition-transform duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
                src={AMBIENT_VIDEO_URL}
              />
            )}
            <div
              className="pointer-events-none absolute right-0 bottom-0 left-0 h-28 bg-gradient-to-b from-transparent to-[#090909]"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 flex flex-1 items-center justify-between gap-3 px-6 pb-6 sm:px-8 sm:pb-8">
            <div className="flex items-center gap-2.5">
              <Gamepad2
                className="h-5 w-5 shrink-0 text-white"
                aria-hidden="true"
              />
              <h3 className="text-left text-xl font-medium leading-snug tracking-[-0.03em] text-white sm:text-2xl">
                Game Discovery
                <br />
                <em className="gvx-serif-em text-[1.08em]">Catalogue</em>
              </h3>
            </div>
            <ArrowUpRight
              className="h-4.5 w-4.5 shrink-0 text-[#9a9a9a] transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
              aria-hidden="true"
            />
          </div>
        </Link>

        {/* Card 3: Plugin Store & Marketplace */}
        <div className="gvx-card group flex h-[340px] flex-col overflow-hidden p-6 sm:h-[390px] sm:p-8">
          <div
            className="pointer-events-none absolute -top-[90px] -right-[90px] h-[220px] w-[220px] rounded-full bg-white opacity-[0.08] blur-[64px] transition-opacity duration-300 group-hover:opacity-[0.14]"
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full flex-col">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-xl font-medium leading-snug tracking-[-0.03em] text-white sm:text-2xl">
                Plugin Store
                <br />
                <em className="gvx-serif-em text-[1.08em]">&amp; Marketplace</em>
              </h3>
              <Puzzle
                className="h-5 w-5 shrink-0 text-[#d8d8d8]"
                aria-hidden="true"
              />
            </div>

            <div className="mt-auto space-y-4">
              <p className="max-w-[300px] text-[13px] font-normal leading-relaxed text-[#9a9a9a] sm:text-sm">
                Discover performance utilities, overlays, audio plugins, and
                curated gaming hardware inside GameVerseX.
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/plugins"
                  className="gvx-btn gvx-btn-solid h-9 px-3.5 text-xs"
                >
                  <Puzzle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Plugin Store</span>
                </Link>
                <Link
                  to="/marketplace"
                  className="gvx-btn gvx-btn-ghost h-9 px-3.5 text-xs"
                >
                  <Store className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Marketplace</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
