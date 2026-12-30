import React from 'react';
import type { ArtVariant } from '../../types';

interface GameArtworkProps {
  variant: ArtVariant;
  className?: string;
  alt?: string;
}

interface PaletteConfig {
  bg1: string;
  bg2: string;
  accent: string;
  glow: string;
  label?: string;
}

const PALETTES: Record<ArtVariant, PaletteConfig> = {
  rdr2: {
    bg1: '#7f1d1d',
    bg2: '#1c1010',
    accent: '#f59e0b',
    glow: '#ef4444',
    label: 'RED DEAD',
  },
  poe2: {
    bg1: '#451a03',
    bg2: '#140c08',
    accent: '#fbbf24',
    glow: '#d97706',
    label: 'PATH OF EXILE 2',
  },
  poe1: {
    bg1: '#1e3a5f',
    bg2: '#0c1524',
    accent: '#38bdf8',
    glow: '#0284c7',
    label: 'EXILE',
  },
  'do-pure': {
    bg1: '#7c2d12',
    bg2: '#1c120d',
    accent: '#fb923c',
    glow: '#ea580c',
    label: 'DO PURE',
  },
  palworld: {
    bg1: '#0369a1',
    bg2: '#0f2942',
    accent: '#4ade80',
    glow: '#22d3ee',
    label: 'PALWORLD',
  },
  'elden-ring': {
    bg1: '#3f3011',
    bg2: '#12100a',
    accent: '#fde047',
    glow: '#eab308',
  },
  cyberpunk: {
    bg1: '#a16207',
    bg2: '#1c1917',
    accent: '#facc15',
    glow: '#06b6d4',
  },
  'monster-hunter': {
    bg1: '#312e81',
    bg2: '#0f172a',
    accent: '#f97316',
    glow: '#6366f1',
  },
  'dragon-armor': {
    bg1: '#334155',
    bg2: '#0f172a',
    accent: '#38bdf8',
    glow: '#94a3b8',
  },
  'vanguard-squad': {
    bg1: '#3b0764',
    bg2: '#0f172a',
    accent: '#c084fc',
    glow: '#38bdf8',
  },
  'tactical-pistol': {
    bg1: '#27272a',
    bg2: '#141417',
    accent: '#a1a1aa',
    glow: '#38bdf8',
  },
  'assault-rifle': {
    bg1: '#3f2e1d',
    bg2: '#141210',
    accent: '#d97706',
    glow: '#78716c',
  },
  'overlay-pro': {
    bg1: '#1e293b',
    bg2: '#0b1120',
    accent: '#38bdf8',
    glow: '#0ea5e9',
  },
  'hud-telemetry': {
    bg1: '#292524',
    bg2: '#111827',
    accent: '#f59e0b',
    glow: '#10b981',
  },
  'rpg-leveling': {
    bg1: '#164e63',
    bg2: '#082f49',
    accent: '#22d3ee',
    glow: '#a855f7',
  },
  'boss-battle': {
    bg1: '#7f1d1d',
    bg2: '#18181b',
    accent: '#fb7185',
    glow: '#dc2626',
  },
  'beginner-guide': {
    bg1: '#065f46',
    bg2: '#06281e',
    accent: '#34d399',
    glow: '#10b981',
  },
  'achievement-trophy': {
    bg1: '#713f12',
    bg2: '#1c1408',
    accent: '#facc15',
    glow: '#f59e0b',
  },
  'lava-overload': {
    bg1: '#9a3412',
    bg2: '#1c0f0a',
    accent: '#fb923c',
    glow: '#f43f5e',
  },
  'scifi-vehicle': {
    bg1: '#312e81',
    bg2: '#090d1f',
    accent: '#c084fc',
    glow: '#38bdf8',
  },
  'game-stone': {
    bg1: '#0e7490',
    bg2: '#082032',
    accent: '#38bdf8',
    glow: '#22d3ee',
    label: 'GAME STONE',
  },
  'sword-strike': {
    bg1: '#854d0e',
    bg2: '#1e1b18',
    accent: '#facc15',
    glow: '#fb923c',
    label: 'SWORD STRIKE',
  },
  'cyber-maverick': {
    bg1: '#1d4ed8',
    bg2: '#0f172a',
    accent: '#60a5fa',
    glow: '#f43f5e',
    label: 'CYBER',
  },
  'shadow-pack': {
    bg1: '#4c1d95',
    bg2: '#111827',
    accent: '#a78bfa',
    glow: '#f472b6',
    label: 'SHADOW',
  },
  'weapon-sniper': {
    bg1: '#1e293b',
    bg2: '#0f172a',
    accent: '#38bdf8',
    glow: '#0ea5e9',
  },
  'weapon-smg': {
    bg1: '#3b1d14',
    bg2: '#130f0e',
    accent: '#fb923c',
    glow: '#f59e0b',
  },
  'cosmetic-ranger': {
    bg1: '#451a1a',
    bg2: '#18181b',
    accent: '#f87171',
    glow: '#ef4444',
  },
  'cosmetic-specter': {
    bg1: '#1e1b4b',
    bg2: '#09090b',
    accent: '#818cf8',
    glow: '#38bdf8',
  },
  'bundle-crate': {
    bg1: '#3b0764',
    bg2: '#0f0720',
    accent: '#e879f9',
    glow: '#a855f7',
  },
  'avatar-1': {
    bg1: '#0369a1',
    bg2: '#0f172a',
    accent: '#38bdf8',
    glow: '#22d3ee',
  },
  'avatar-2': {
    bg1: '#7e22ce',
    bg2: '#1e1b4b',
    accent: '#e879f9',
    glow: '#a855f7',
  },
  'avatar-3': {
    bg1: '#047857',
    bg2: '#064e3b',
    accent: '#34d399',
    glow: '#10b981',
  },
  'avatar-4': {
    bg1: '#b45309',
    bg2: '#451a03',
    accent: '#fbbf24',
    glow: '#f59e0b',
  },
};

function renderSubject(variant: ArtVariant, accent: string, glow: string) {
  if (variant.startsWith('avatar-')) {
    return (
      <g>
        <circle cx="80" cy="40" r="18" fill={accent} fillOpacity="0.88" />
        <path
          d="M44 96 C44 72 116 72 116 96 Z"
          fill={glow}
          fillOpacity="0.72"
        />
        <circle cx="74" cy="38" r="2.2" fill="#0f172a" />
        <circle cx="86" cy="38" r="2.2" fill="#0f172a" />
      </g>
    );
  }

  if (variant === 'tactical-pistol' || variant === 'assault-rifle' || variant === 'weapon-sniper' || variant === 'weapon-smg') {
    const isRifle = variant !== 'tactical-pistol';
    return (
      <g transform="rotate(-14 80 50)">
        {isRifle ? (
          <>
            <rect x="26" y="44" width="96" height="11" rx="3" fill="#cbd5e1" />
            <rect x="116" y="47" width="24" height="4" rx="1.5" fill={accent} />
            <rect x="58" y="34" width="28" height="7" rx="2" fill={accent} />
            <path d="M52 55 L60 76 L72 76 L66 55 Z" fill="#94a3b8" />
            <path d="M84 55 L92 78 L101 76 L94 55 Z" fill={glow} />
            <rect x="20" y="45" width="16" height="16" rx="2" fill="#64748b" />
          </>
        ) : (
          <>
            <rect x="44" y="36" width="66" height="14" rx="3" fill="#e2e8f0" />
            <rect x="56" y="50" width="18" height="28" rx="3" fill="#94a3b8" />
            <rect x="48" y="38" width="54" height="4" rx="1" fill={accent} />
            <circle cx="82" cy="54" r="5" fill="none" stroke="#cbd5e1" strokeWidth="2.5" />
          </>
        )}
      </g>
    );
  }

  if (variant === 'dragon-armor' || variant === 'cosmetic-ranger' || variant === 'cosmetic-specter' || variant === 'vanguard-squad') {
    return (
      <g>
        <path d="M80 18 L104 34 L98 84 L62 84 L56 34 Z" fill="#1e293b" stroke={accent} strokeWidth="2" />
        <polygon points="80,24 91,38 80,50 69,38" fill={accent} fillOpacity="0.85" />
        <path d="M50 40 L62 34 L62 56 L46 52 Z" fill={glow} fillOpacity="0.7" />
        <path d="M110 40 L98 34 L98 56 L114 52 Z" fill={glow} fillOpacity="0.7" />
        {variant === 'vanguard-squad' && (
          <>
            <circle cx="42" cy="48" r="10" fill={accent} fillOpacity="0.55" />
            <circle cx="118" cy="48" r="10" fill={glow} fillOpacity="0.55" />
          </>
        )}
      </g>
    );
  }

  if (variant === 'elden-ring' || variant === 'achievement-trophy') {
    return (
      <g>
        <circle cx="80" cy="48" r="26" fill="none" stroke={accent} strokeWidth="3.5" strokeOpacity="0.85" />
        <circle cx="71" cy="54" r="16" fill="none" stroke={glow} strokeWidth="2.5" strokeOpacity="0.8" />
        <circle cx="89" cy="54" r="16" fill="none" stroke={glow} strokeWidth="2.5" strokeOpacity="0.8" />
        <path d="M80 16 L80 84" stroke={accent} strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }

  if (variant === 'boss-battle' || variant === 'sword-strike') {
    return (
      <g>
        <path d="M44 76 L112 22 L118 28 L50 82 Z" fill="#f8fafc" />
        <path d="M116 76 L48 22 L42 28 L110 82 Z" fill={accent} />
        <circle cx="80" cy="50" r="12" fill={glow} fillOpacity="0.4" />
      </g>
    );
  }

  if (variant === 'scifi-vehicle') {
    return (
      <g>
        <path d="M24 68 L52 44 L106 44 L136 64 L124 76 L32 76 Z" fill="#1e1b4b" stroke={accent} strokeWidth="2" />
        <path d="M58 46 L74 34 L98 34 L110 46 Z" fill={glow} fillOpacity="0.7" />
        <circle cx="48" cy="74" r="10" fill="#0f172a" stroke={accent} strokeWidth="3" />
        <circle cx="112" cy="74" r="10" fill="#0f172a" stroke={accent} strokeWidth="3" />
      </g>
    );
  }

  if (variant === 'bundle-crate' || variant === 'lava-overload') {
    return (
      <g>
        <polygon points="80,18 118,36 118,74 80,90 42,74 42,36" fill="#1f122b" stroke={accent} strokeWidth="2.5" />
        <polyline points="42,36 80,54 118,36" fill="none" stroke={glow} strokeWidth="2.5" />
        <line x1="80" y1="54" x2="80" y2="90" stroke={accent} strokeWidth="2.5" />
      </g>
    );
  }

  // Atmospheric landscape / hero emblem for game titles
  return (
    <g>
      <circle cx="118" cy="26" r="16" fill={glow} fillOpacity="0.32" />
      <circle cx="118" cy="26" r="8" fill={accent} fillOpacity="0.85" />
      <path d="M0 78 L34 48 L64 66 L98 38 L136 68 L160 54 L160 100 L0 100 Z" fill="#090b10" fillOpacity="0.78" />
      <path d="M62 84 L80 28 L98 84 Z" fill={accent} fillOpacity="0.22" />
      <circle cx="80" cy="48" r="18" fill="none" stroke={accent} strokeWidth="2" strokeOpacity="0.45" />
    </g>
  );
}

export const GameArtwork: React.FC<GameArtworkProps> = ({
  variant,
  className = '',
  alt = '',
}) => {
  const palette = PALETTES[variant];
  const gradientId = `gvx-art-${variant}`;
  const glowId = `gvx-glow-${variant}`;

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      <svg
        viewBox="0 0 160 100"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.bg1} />
            <stop offset="100%" stopColor={palette.bg2} />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="40%" r="55%">
            <stop offset="0%" stopColor={palette.glow} stopOpacity="0.45" />
            <stop offset="100%" stopColor={palette.bg2} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="160" height="100" fill={`url(#${gradientId})`} />
        <rect width="160" height="100" fill={`url(#${glowId})`} />
        <g opacity="0.25">
          <circle cx="22" cy="18" r="1.2" fill="#ffffff" />
          <circle cx="48" cy="12" r="1" fill="#ffffff" />
          <circle cx="138" cy="16" r="1.3" fill="#ffffff" />
          <circle cx="144" cy="36" r="1" fill="#ffffff" />
        </g>
        {renderSubject(variant, palette.accent, palette.glow)}
      </svg>
    </div>
  );
};
