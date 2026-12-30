import React from 'react';

interface TerrainMapArtworkProps {
  variant: 'poi' | 'regional' | 'location';
  className?: string;
}

export const TerrainMapArtwork: React.FC<TerrainMapArtworkProps> = ({
  variant,
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 320 190"
      preserveAspectRatio="xMidYMid slice"
      className={`block h-full w-full select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sea-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1b4d6e" />
          <stop offset="100%" stopColor="#0f2c44" />
        </linearGradient>
        <linearGradient id={`land-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5e7f4b" />
          <stop offset="55%" stopColor="#838b54" />
          <stop offset="100%" stopColor="#46633b" />
        </linearGradient>
      </defs>

      <rect width="320" height="190" fill={`url(#sea-${variant})`} />

      {/* Topographic islands */}
      {variant === 'poi' && (
        <>
          <path
            d="M35,145 C30,100 68,46 125,38 C178,30 220,50 264,34 C296,24 306,85 288,125 C270,164 214,178 156,168 C108,160 66,178 35,145 Z"
            fill={`url(#land-${variant})`}
            stroke="#a7b87e"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
          <path
            d="M84,118 C82,86 116,66 154,68 C196,70 226,95 212,126 C198,154 134,152 84,118 Z"
            fill="#9b8b5c"
            fillOpacity="0.55"
          />
          {/* Subtle grid lines */}
          <g stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1">
            <line x1="80" y1="0" x2="80" y2="190" />
            <line x1="160" y1="0" x2="160" y2="190" />
            <line x1="240" y1="0" x2="240" y2="190" />
            <line x1="0" y1="64" x2="320" y2="64" />
            <line x1="0" y1="128" x2="320" y2="128" />
          </g>
          {/* Pin markers */}
          {[
            { x: 96, y: 74 },
            { x: 122, y: 118 },
            { x: 186, y: 66 },
            { x: 224, y: 108 },
            { x: 158, y: 138 },
            { x: 248, y: 76 },
          ].map((pin, idx) => (
            <g key={idx} transform={`translate(${pin.x}, ${pin.y})`}>
              <circle r="7" fill="#0f172a" fillOpacity="0.72" />
              <circle r="3.5" fill="#e2e8f0" />
            </g>
          ))}
          {/* Active Center Blue Pin */}
          <g transform="translate(154, 92)">
            <circle r="13" fill="#18a0fb" fillOpacity="0.28" />
            <path
              d="M0,-12 C-5.5,-12 -10,-7.5 -10,-2 C-10,5.5 0,14 0,14 C0,14 10,5.5 10,-2 C10,-7.5 5.5,-12 0,-12 Z"
              fill="#18a0fb"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <circle cy="-2" r="3" fill="#ffffff" />
          </g>
        </>
      )}

      {variant === 'regional' && (
        <>
          <path
            d="M16,130 C44,72 95,44 156,52 C214,60 264,28 308,58 L308,168 C258,150 202,166 142,158 C88,150 48,176 16,130 Z"
            fill={`url(#land-${variant})`}
            stroke="#c4b27a"
            strokeOpacity="0.4"
            strokeWidth="2"
          />
          <path
            d="M112,86 C144,68 192,76 226,104 C202,134 148,136 112,86 Z"
            fill="#b08b53"
            fillOpacity="0.6"
          />
        </>
      )}

      {variant === 'location' && (
        <>
          <path
            d="M0,44 C64,26 124,62 194,42 C250,26 286,48 320,38 L320,190 L0,190 Z"
            fill={`url(#land-${variant})`}
          />
          <path
            d="M36,112 C94,76 176,84 268,128"
            fill="none"
            stroke="#e2c88c"
            strokeOpacity="0.55"
            strokeWidth="3"
            strokeDasharray="6 4"
          />
          <circle cx="192" cy="96" r="6" fill="#18a0fb" stroke="#fff" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
};
