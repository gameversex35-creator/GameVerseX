import React from 'react';
import { Link } from 'react-router-dom';

interface HolidaySaleBannerProps {
  compact?: boolean;
}

export const HolidaySaleBanner: React.FC<HolidaySaleBannerProps> = ({
  compact = false,
}) => {
  return (
    <section
      aria-label="Holiday Sale Banner"
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 ${
        compact ? 'min-h-[148px] sm:min-h-[170px]' : 'min-h-[248px] sm:min-h-[280px]'
      }`}
    >
      {/* Pixel-art winter night sky background matching Reference 1 & 2 */}
      <svg
        viewBox="0 0 1200 340"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 block h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="holiday-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e0b4b" />
            <stop offset="48%" stopColor="#4c1d95" />
            <stop offset="84%" stopColor="#3b3898" />
            <stop offset="100%" stopColor="#60a5fa" />
          </linearGradient>
          <radialGradient id="holiday-moon-glow" cx="76%" cy="32%" r="16%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1200" height="340" fill="url(#holiday-sky)" />
        <rect width="1200" height="340" fill="url(#holiday-moon-glow)" />

        {/* Subtle pixel scanline grid feel */}
        <g opacity="0.22" fill="#0f0728">
          <rect x="0" y="34" width="1200" height="2" />
          <rect x="0" y="74" width="1200" height="2" />
          <rect x="0" y="114" width="1200" height="2" />
          <rect x="0" y="154" width="1200" height="2" />
          <rect x="0" y="194" width="1200" height="2" />
          <rect x="0" y="234" width="1200" height="2" />
        </g>

        {/* Stars */}
        <g fill="#ffffff" opacity="0.8">
          <rect x="70" y="36" width="4" height="4" />
          <rect x="148" y="88" width="3" height="3" />
          <rect x="260" y="26" width="4" height="4" />
          <rect x="338" y="64" width="3" height="3" />
          <rect x="424" y="40" width="4" height="4" />
          <rect x="520" y="22" width="3" height="3" />
          <rect x="655" y="42" width="4" height="4" />
          <rect x="742" y="88" width="3" height="3" />
          <rect x="830" y="28" width="4" height="4" />
          <rect x="975" y="46" width="3" height="3" />
          <rect x="1080" y="34" width="4" height="4" />
          <rect x="1140" y="112" width="3" height="3" />
          <rect x="186" y="158" width="3" height="3" />
          <rect x="1028" y="168" width="4" height="4" />
        </g>

        {/* Pixel Cloud Left */}
        <g transform="translate(88, 72)">
          <rect x="28" y="18" width="120" height="24" fill="#dbeafe" />
          <rect x="52" y="4" width="70" height="20" fill="#eff6ff" />
          <rect x="10" y="30" width="154" height="16" fill="#bfdbfe" />
          <rect x="0" y="40" width="170" height="10" fill="#93c5fd" />
        </g>

        {/* Pixel Moon + Right Cloud */}
        <g transform="translate(815, 42)">
          <rect x="98" y="0" width="66" height="66" rx="18" fill="#f59e0b" />
          <rect x="104" y="6" width="54" height="54" rx="14" fill="#facc15" />
          <rect x="112" y="14" width="32" height="32" rx="8" fill="#fef08a" />
          <rect x="12" y="48" width="110" height="18" fill="#dbeafe" />
          <rect x="36" y="36" width="64" height="16" fill="#eff6ff" />
          <rect x="0" y="60" width="132" height="12" fill="#93c5fd" />
        </g>

        {/* Pine Trees Silhouette */}
        <g fill="#1e2952" opacity="0.9">
          <polygon points="50,295 72,248 94,295" />
          <polygon points="82,295 98,262 114,295" />
          <polygon points="1095,295 1122,238 1148,295" />
          <polygon points="1132,295 1152,256 1172,295" />
        </g>

        {/* Pixel Snow Ground */}
        <rect x="0" y="294" width="1200" height="46" fill="#93c5fd" />
        <rect x="0" y="290" width="1200" height="12" fill="#dbeafe" />
        <rect x="80" y="284" width="180" height="8" fill="#eff6ff" />
        <rect x="440" y="284" width="290" height="8" fill="#eff6ff" />
        <rect x="880" y="284" width="210" height="8" fill="#eff6ff" />
      </svg>

      {/* Center Content */}
      <div
        className={`relative z-10 flex h-full flex-col items-center justify-center px-4 text-center ${
          compact ? 'py-5' : 'py-7 sm:py-8'
        }`}
      >
        {/* Pixelated HOLIDAY SALE Graphic */}
        <div className="relative mb-3 select-none">
          <span
            aria-hidden="true"
            className="absolute -top-2 -left-4 text-yellow-300 text-xs font-bold"
          >
            ✦
          </span>
          <span
            aria-hidden="true"
            className="absolute -bottom-1 -right-4 text-yellow-300 text-sm font-bold"
          >
            ✦
          </span>
          <div className="font-pixel tracking-wider uppercase leading-tight drop-shadow-[0_4px_0_rgba(30,27,75,0.95)]">
            <div
              className={`text-amber-300 ${
                compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl md:text-4xl'
              }`}
              style={{
                textShadow:
                  '0 3px 0 #b45309, 0 5px 0 #1e1b4b, -2px -2px 0 #312e81, 2px -2px 0 #312e81',
              }}
            >
              HOLIDAY
            </div>
            <div
              className={`mt-1 text-yellow-200 ${
                compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl md:text-[42px]'
              }`}
              style={{
                textShadow:
                  '0 3px 0 #d97706, 0 6px 0 #1e1b4b, -2px -2px 0 #312e81, 2px -2px 0 #312e81',
              }}
            >
              SALE
            </div>
          </div>
        </div>

        {!compact && (
          <>
            <h2 className="text-sm sm:text-base font-bold text-white drop-shadow">
              GameVerseX Holiday Sale is Here!
            </h2>
            <p className="mt-1 max-w-xl text-[11px] sm:text-xs text-slate-200/90">
              Save up to 72% on select games, DLC, and add-ons, plus free PC and mobile games. Ends Jan 7, 11am ET.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                to="/marketplace"
                className="rounded-md bg-white px-4 py-1.5 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100"
              >
                Save Now
              </Link>
              <Link
                to="/discovery"
                className="rounded-md border border-white/30 bg-slate-950/60 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-slate-900/80"
              >
                Explore
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
