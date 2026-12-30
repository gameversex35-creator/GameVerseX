import React, { useEffect, useState } from 'react';
import {
  FUTURE_PLATFORMS,
  WINDOWS_DOWNLOAD,
  type FuturePlatformItem,
} from './downloadConfig';
import './downloadPage.css';

const BACKGROUND_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_064122_c4750c0e-7476-4b44-94a2-a85a65c63bf2.mp4';

const WindowsIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M2 4.6 10.6 3.4v8H2v-6.8Zm9.8-1.4L22 1.8v9.6H11.8V3.2ZM2 12.6h8.6v8L2 19.4v-6.8Zm9.8 0H22v9.6l-10.2-1.4v-8.2Z" />
  </svg>
);

const AppleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 384 512"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
  </svg>
);

const LinuxIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2.5c-2.3 0-3.8 1.7-3.8 4.4 0 1.5.2 2.6-.5 3.8-.9 1.6-2.4 3.5-2.4 6.1 0 1.8.8 3.2 2.1 4" />
    <path d="M12 2.5c2.3 0 3.8 1.7 3.8 4.4 0 1.5-.2 2.6.5 3.8.9 1.6 2.4 3.5 2.4 6.1 0 1.8-.8 3.2-2.1 4" />
    <path d="M9.6 10.6c.7.9 1.5 1.3 2.4 1.3s1.7-.4 2.4-1.3" />
    <path d="M9 13.3c-.6 1-.9 2.3-.9 3.6 0 2.1 1.7 3.6 3.9 3.6s3.9-1.5 3.9-3.6c0-1.3-.3-2.6-.9-3.6" />
    <path d="M6.4 20.8c1 .7 2.3.9 3.3.3M17.6 20.8c-1 .7-2.3.9-3.3.3" />
    <circle cx="10.4" cy="7.4" r=".7" fill="currentColor" stroke="none" />
    <circle cx="13.6" cy="7.4" r=".7" fill="currentColor" stroke="none" />
  </svg>
);

const ChevronRightIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const FUTURE_PLATFORM_ICONS: Record<
  FuturePlatformItem['id'],
  React.ComponentType<{ className?: string }>
> = {
  macos: AppleIcon,
  linux: LinuxIcon,
};

/**
 * Standalone GameVerseX Desktop Download page (/download).
 * Applies the liquid-glass visual presentation strictly to this page while
 * keeping GameVerseX's own download configuration and status rules.
 */
export const DownloadPage: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);

  const isWindowsReady =
    WINDOWS_DOWNLOAD.status === 'available' &&
    Boolean(WINDOWS_DOWNLOAD.downloadUrl);

  useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setVisible(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[#0d0f12] text-white">
      {/* Ambient video backdrop with instant CSS gradient fallback */}
      <div
        className="gvx-dl-ambient-fallback pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      >
        {!videoUnavailable && (
          <video
            autoPlay
            loop
            muted
            playsInline
            onError={() => setVideoUnavailable(true)}
            className="pointer-events-none h-full w-full object-cover"
            src={BACKGROUND_VIDEO_URL}
          />
        )}
      </div>

      {/* Subtle architectural guide lines */}
      <div
        className="gvx-dl-guide-left pointer-events-none fixed top-0 bottom-0 left-1/2 z-[5] hidden w-px bg-white/10 md:block"
        aria-hidden="true"
      />
      <div
        className="gvx-dl-guide-right pointer-events-none fixed top-0 bottom-0 left-1/2 z-[5] hidden w-px bg-white/10 md:block"
        aria-hidden="true"
      />

      <main className="relative z-10 flex min-h-dvh flex-col items-center justify-center px-6 py-16 md:py-24">
        <div
          className={`gvx-dl-rise mx-auto flex w-full max-w-5xl flex-col gap-6 ${
            visible ? 'is-visible' : ''
          }`}
        >
          {/* SECTIONS 1 & 2: Introduction + Windows Download Liquid-Glass Card */}
          <section aria-labelledby="download-heading">
            <div className="gvx-dl-liquid-glass rounded-3xl px-7 py-14 text-center sm:px-10 md:py-20">
              <div
                className="gvx-dl-glow pointer-events-none absolute inset-0 opacity-30"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,10,14,0.48)_0%,rgba(8,10,14,0.14)_65%,transparent_100%)]"
                aria-hidden="true"
              />

              <div className="relative">
                {/* Status badge */}
                <span className="inline-flex items-center gap-2 rounded-full border border-[#18a0fb]/40 bg-[#18a0fb]/15 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#9ed8ff] uppercase backdrop-blur-sm">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#18a0fb]"
                    aria-hidden="true"
                  />
                  <span>{isWindowsReady ? 'Available' : 'IN DEVELOPMENT'}</span>
                </span>

                {/* SECTION 1: Page Introduction */}
                <h1
                  id="download-heading"
                  className="mt-6 text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] sm:text-5xl md:text-6xl"
                >
                  Download GameVerseX
                </h1>

                <p className="mx-auto mt-3 text-sm font-medium text-white/85 [text-shadow:0_1px_12px_rgba(0,0,0,0.5)] sm:text-base">
                  Your gaming experience, powered by GameVerseX Desktop.
                </p>

                {/* SECTION 2: Windows Download Details & Button */}
                <div className="mx-auto mt-7 max-w-xl">
                  <p className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                    {WINDOWS_DOWNLOAD.applicationName} ·{' '}
                    {WINDOWS_DOWNLOAD.platformLabel}
                  </p>
                  <p className="mx-auto mt-2.5 text-balance text-sm leading-relaxed text-white/75 [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]">
                    {WINDOWS_DOWNLOAD.description}
                  </p>
                </div>

                <div className="mt-9 flex flex-col items-center gap-3.5">
                  {isWindowsReady && WINDOWS_DOWNLOAD.downloadUrl ? (
                    <a
                      href={WINDOWS_DOWNLOAD.downloadUrl}
                      download={WINDOWS_DOWNLOAD.fileName ?? undefined}
                      className="group inline-flex min-h-11 items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition-all duration-200 hover:bg-white/90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <WindowsIcon className="h-4 w-4 shrink-0" />
                      <span>Download for Windows</span>
                      <ChevronRightIcon className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-px" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-white/25 bg-white/85 px-6 py-3 text-sm font-medium text-black/65 shadow-sm"
                    >
                      <WindowsIcon className="h-4 w-4 shrink-0" />
                      <span>Download for Windows</span>
                      <ChevronRightIcon className="h-4 w-4 shrink-0" />
                    </button>
                  )}

                  {!isWindowsReady && (
                    <p className="max-w-md text-xs leading-relaxed text-white/60 [text-shadow:0_1px_10px_rgba(0,0,0,0.5)]">
                      {WINDOWS_DOWNLOAD.pendingNote}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: Future Platforms (macOS & Linux) */}
          <section
            aria-labelledby="future-platforms-heading"
            className="mx-auto w-full max-w-2xl pt-2 text-center"
          >
            <h2
              id="future-platforms-heading"
              className="text-[11px] font-semibold tracking-[0.14em] text-white/55 uppercase"
            >
              Coming in the Future
            </h2>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FUTURE_PLATFORMS.map((platform) => {
                const Icon = FUTURE_PLATFORM_ICONS[platform.id];
                return (
                  <div
                    key={platform.id}
                    className="flex items-center justify-between gap-4 rounded-full border border-white/15 bg-black/35 px-5 py-3 backdrop-blur-md"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0 text-white/80" />
                      <span className="text-sm font-medium text-white/90">
                        {platform.name}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-white/55">
                      {platform.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
