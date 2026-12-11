import React from 'react';

interface FlagDef {
  code: string;
  label: string;
  render: () => React.ReactNode;
}

const ROW_ONE_FLAGS: FlagDef[] = [
  {
    code: 'US',
    label: 'United States',
    render: () => (
      <>
        <rect width="36" height="36" fill="#FFFFFF" />
        <rect y="0" width="36" height="3" fill="#B22234" />
        <rect y="6" width="36" height="3" fill="#B22234" />
        <rect y="12" width="36" height="3" fill="#B22234" />
        <rect y="18" width="36" height="3" fill="#B22234" />
        <rect y="24" width="36" height="3" fill="#B22234" />
        <rect y="30" width="36" height="3" fill="#B22234" />
        <rect width="17" height="18" fill="#3C3B6E" />
        <circle cx="5" cy="5" r="1.2" fill="#FFFFFF" />
        <circle cx="11" cy="5" r="1.2" fill="#FFFFFF" />
        <circle cx="8" cy="9" r="1.2" fill="#FFFFFF" />
        <circle cx="5" cy="13" r="1.2" fill="#FFFFFF" />
        <circle cx="11" cy="13" r="1.2" fill="#FFFFFF" />
      </>
    ),
  },
  {
    code: 'KR',
    label: 'South Korea',
    render: () => (
      <>
        <rect width="36" height="36" fill="#FFFFFF" />
        <circle cx="18" cy="18" r="8" fill="#CD2E3A" />
        <path d="M10 18a8 8 0 0 0 16 0 4 4 0 0 1-8 0 4 4 0 0 0-8 0Z" fill="#0047A0" />
        <rect x="6" y="7" width="6" height="1.5" transform="rotate(-35 6 7)" fill="#111111" />
        <rect x="24" y="25" width="6" height="1.5" transform="rotate(-35 24 25)" fill="#111111" />
      </>
    ),
  },
  {
    code: 'IT',
    label: 'Italy',
    render: () => (
      <>
        <rect width="12" height="36" x="0" fill="#009246" />
        <rect width="12" height="36" x="12" fill="#FFFFFF" />
        <rect width="12" height="36" x="24" fill="#CE2B37" />
      </>
    ),
  },
  {
    code: 'MX',
    label: 'Mexico',
    render: () => (
      <>
        <rect width="12" height="36" x="0" fill="#006847" />
        <rect width="12" height="36" x="12" fill="#FFFFFF" />
        <rect width="12" height="36" x="24" fill="#CE1126" />
        <circle cx="18" cy="18" r="3.4" fill="#8B5E3C" />
      </>
    ),
  },
  {
    code: 'SE',
    label: 'Sweden',
    render: () => (
      <>
        <rect width="36" height="36" fill="#006AA7" />
        <rect x="10" width="6" height="36" fill="#FECC00" />
        <rect y="15" width="36" height="6" fill="#FECC00" />
      </>
    ),
  },
  {
    code: 'ZA',
    label: 'South Africa',
    render: () => (
      <>
        <rect width="36" height="18" fill="#E03C31" />
        <rect y="18" width="36" height="18" fill="#001489" />
        <path d="M0 4 L16 18 L0 32 Z" fill="#111111" />
        <path d="M0 0 L18 15 H36 V21 H18 L0 36 V28 L12 18 L0 8 Z" fill="#007749" />
      </>
    ),
  },
  {
    code: 'TR',
    label: 'Turkey',
    render: () => (
      <>
        <rect width="36" height="36" fill="#E30A17" />
        <circle cx="15" cy="18" r="7" fill="#FFFFFF" />
        <circle cx="17.5" cy="18" r="5.5" fill="#E30A17" />
        <circle cx="23.5" cy="18" r="2.2" fill="#FFFFFF" />
      </>
    ),
  },
  {
    code: 'AR',
    label: 'Argentina',
    render: () => (
      <>
        <rect width="36" height="12" y="0" fill="#74ACDF" />
        <rect width="36" height="12" y="12" fill="#FFFFFF" />
        <rect width="36" height="12" y="24" fill="#74ACDF" />
        <circle cx="18" cy="18" r="3.5" fill="#F6B40E" />
      </>
    ),
  },
  {
    code: 'GB',
    label: 'United Kingdom',
    render: () => (
      <>
        <rect width="36" height="36" fill="#012169" />
        <path d="M0 0 L36 36 M36 0 L0 36" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M0 0 L36 36 M36 0 L0 36" stroke="#C8102E" strokeWidth="3" />
        <rect x="14" width="8" height="36" fill="#FFFFFF" />
        <rect y="14" width="36" height="8" fill="#FFFFFF" />
        <rect x="15.5" width="5" height="36" fill="#C8102E" />
        <rect y="15.5" width="36" height="5" fill="#C8102E" />
      </>
    ),
  },
  {
    code: 'ID',
    label: 'Indonesia',
    render: () => (
      <>
        <rect width="36" height="18" y="0" fill="#CE1126" />
        <rect width="36" height="18" y="18" fill="#FFFFFF" />
      </>
    ),
  },
  {
    code: 'DE',
    label: 'Germany',
    render: () => (
      <>
        <rect width="36" height="12" y="0" fill="#111111" />
        <rect width="36" height="12" y="12" fill="#DD0000" />
        <rect width="36" height="12" y="24" fill="#FFCE00" />
      </>
    ),
  },
  {
    code: 'CA',
    label: 'Canada',
    render: () => (
      <>
        <rect width="9" height="36" x="0" fill="#D80621" />
        <rect width="18" height="36" x="9" fill="#FFFFFF" />
        <rect width="9" height="36" x="27" fill="#D80621" />
        <path d="M18 10 L20 15 L24 14 L21 19 L23 22 L18 21 L18 26 L18 21 L13 22 L15 19 L12 14 L16 15 Z" fill="#D80621" />
      </>
    ),
  },
  {
    code: 'ES',
    label: 'Spain',
    render: () => (
      <>
        <rect width="36" height="9" y="0" fill="#AA151B" />
        <rect width="36" height="18" y="9" fill="#F1BF00" />
        <rect width="36" height="9" y="27" fill="#AA151B" />
        <rect x="10" y="14" width="5" height="8" rx="1" fill="#AA151B" />
      </>
    ),
  },
  {
    code: 'JP',
    label: 'Japan',
    render: () => (
      <>
        <rect width="36" height="36" fill="#FFFFFF" />
        <circle cx="18" cy="18" r="8" fill="#BC002D" />
      </>
    ),
  },
  {
    code: 'BR',
    label: 'Brazil',
    render: () => (
      <>
        <rect width="36" height="36" fill="#009C3B" />
        <polygon points="18,6 31,18 18,30 5,18" fill="#FFDF00" />
        <circle cx="18" cy="18" r="5.5" fill="#002776" />
      </>
    ),
  },
  {
    code: 'IN',
    label: 'India',
    render: () => (
      <>
        <rect width="36" height="12" y="0" fill="#FF9933" />
        <rect width="36" height="12" y="12" fill="#FFFFFF" />
        <rect width="36" height="12" y="24" fill="#138808" />
        <circle cx="18" cy="18" r="4.2" fill="none" stroke="#000080" strokeWidth="1.4" />
        <circle cx="18" cy="18" r="1.2" fill="#000080" />
      </>
    ),
  },
  {
    code: 'FR',
    label: 'France',
    render: () => (
      <>
        <rect width="12" height="36" x="0" fill="#0055A4" />
        <rect width="12" height="36" x="12" fill="#FFFFFF" />
        <rect width="12" height="36" x="24" fill="#EF4135" />
      </>
    ),
  },
];

const ROW_TWO_FLAGS: FlagDef[] = [
  {
    code: 'NL',
    label: 'Netherlands',
    render: () => (
      <>
        <rect width="36" height="12" y="0" fill="#AE1C28" />
        <rect width="36" height="12" y="12" fill="#FFFFFF" />
        <rect width="36" height="12" y="24" fill="#21468B" />
      </>
    ),
  },
  {
    code: 'CO',
    label: 'Colombia',
    render: () => (
      <>
        <rect width="36" height="18" y="0" fill="#FCD116" />
        <rect width="36" height="9" y="18" fill="#003893" />
        <rect width="36" height="9" y="27" fill="#CE1126" />
      </>
    ),
  },
  {
    code: 'GR',
    label: 'Greece',
    render: () => (
      <>
        <rect width="36" height="36" fill="#0D5EAF" />
        <rect y="5" width="36" height="4" fill="#FFFFFF" />
        <rect y="14" width="36" height="4" fill="#FFFFFF" />
        <rect y="23" width="36" height="4" fill="#FFFFFF" />
        <rect width="16" height="18" fill="#0D5EAF" />
        <rect x="6" width="4" height="18" fill="#FFFFFF" />
        <rect y="7" width="16" height="4" fill="#FFFFFF" />
      </>
    ),
  },
  {
    code: 'TH',
    label: 'Thailand',
    render: () => (
      <>
        <rect width="36" height="6" y="0" fill="#A51931" />
        <rect width="36" height="6" y="6" fill="#FFFFFF" />
        <rect width="36" height="12" y="12" fill="#2D2A4A" />
        <rect width="36" height="6" y="24" fill="#FFFFFF" />
        <rect width="36" height="6" y="30" fill="#A51931" />
      </>
    ),
  },
  {
    code: 'PL',
    label: 'Poland',
    render: () => (
      <>
        <rect width="36" height="18" y="0" fill="#FFFFFF" />
        <rect width="36" height="18" y="18" fill="#DC143C" />
      </>
    ),
  },
  {
    code: 'IE',
    label: 'Ireland',
    render: () => (
      <>
        <rect width="12" height="36" x="0" fill="#169B62" />
        <rect width="12" height="36" x="12" fill="#FFFFFF" />
        <rect width="12" height="36" x="24" fill="#FF883E" />
      </>
    ),
  },
  {
    code: 'VN',
    label: 'Vietnam',
    render: () => (
      <>
        <rect width="36" height="36" fill="#DA251D" />
        <polygon points="18,9 20.5,16 28,16 22,20.5 24,27 18,23 12,27 14,20.5 8,16 15.5,16" fill="#FFFF00" />
      </>
    ),
  },
  {
    code: 'NO',
    label: 'Norway',
    render: () => (
      <>
        <rect width="36" height="36" fill="#BA0C2F" />
        <rect x="10" width="8" height="36" fill="#FFFFFF" />
        <rect y="14" width="36" height="8" fill="#FFFFFF" />
        <rect x="12" width="4" height="36" fill="#00205B" />
        <rect y="16" width="36" height="4" fill="#00205B" />
      </>
    ),
  },
  {
    code: 'PK',
    label: 'Pakistan',
    render: () => (
      <>
        <rect width="10" height="36" fill="#FFFFFF" />
        <rect x="10" width="26" height="36" fill="#01411C" />
        <circle cx="23" cy="18" r="6" fill="#FFFFFF" />
        <circle cx="25" cy="17" r="5" fill="#01411C" />
      </>
    ),
  },
  {
    code: 'CH',
    label: 'Switzerland',
    render: () => (
      <>
        <rect width="36" height="36" fill="#D52B1E" />
        <rect x="15" y="9" width="6" height="18" fill="#FFFFFF" />
        <rect x="9" y="15" width="18" height="6" fill="#FFFFFF" />
      </>
    ),
  },
  {
    code: 'DK',
    label: 'Denmark',
    render: () => (
      <>
        <rect width="36" height="36" fill="#C60C30" />
        <rect x="11" width="5" height="36" fill="#FFFFFF" />
        <rect y="15.5" width="36" height="5" fill="#FFFFFF" />
      </>
    ),
  },
  {
    code: 'FI',
    label: 'Finland',
    render: () => (
      <>
        <rect width="36" height="36" fill="#FFFFFF" />
        <rect x="11" width="6" height="36" fill="#003580" />
        <rect y="15" width="36" height="6" fill="#003580" />
      </>
    ),
  },
  {
    code: 'BE',
    label: 'Belgium',
    render: () => (
      <>
        <rect width="12" height="36" x="0" fill="#111111" />
        <rect width="12" height="36" x="12" fill="#FDDA24" />
        <rect width="12" height="36" x="24" fill="#EF3340" />
      </>
    ),
  },
  {
    code: 'UA',
    label: 'Ukraine',
    render: () => (
      <>
        <rect width="36" height="18" y="0" fill="#005BBB" />
        <rect width="36" height="18" y="18" fill="#FFD500" />
      </>
    ),
  },
  {
    code: 'AT',
    label: 'Austria',
    render: () => (
      <>
        <rect width="36" height="12" y="0" fill="#ED2939" />
        <rect width="36" height="12" y="12" fill="#FFFFFF" />
        <rect width="36" height="12" y="24" fill="#ED2939" />
      </>
    ),
  },
  {
    code: 'SG',
    label: 'Singapore',
    render: () => (
      <>
        <rect width="36" height="18" y="0" fill="#EF3340" />
        <rect width="36" height="18" y="18" fill="#FFFFFF" />
        <circle cx="11" cy="9" r="4.5" fill="#FFFFFF" />
        <circle cx="13" cy="9" r="4" fill="#EF3340" />
      </>
    ),
  },
  {
    code: 'PT',
    label: 'Portugal',
    render: () => (
      <>
        <rect width="14" height="36" x="0" fill="#006600" />
        <rect width="22" height="36" x="14" fill="#FF0000" />
        <circle cx="14" cy="18" r="5" fill="#FFCC00" />
      </>
    ),
  },
];

function CircleFlag({ flag }: { flag: FlagDef }) {
  const clipId = `flag-clip-${flag.code}`;
  return (
    <div
      className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-black/8 bg-white shadow-2xs sm:h-10 sm:w-10"
      title={flag.label}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="h-full w-full">
        <defs>
          <clipPath id={clipId}>
            <circle cx="18" cy="18" r="18" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>{flag.render()}</g>
      </svg>
    </div>
  );
}

export function FlagMarquee() {
  return (
    <div className="relative w-full overflow-hidden py-3 select-none" aria-hidden="true">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[var(--bg-canvas)] to-transparent sm:w-28" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[var(--bg-canvas)] to-transparent sm:w-28" />

      <div className="flex w-max animate-marquee-left gap-3">
        {[...ROW_ONE_FLAGS, ...ROW_ONE_FLAGS].map((flag, i) => (
          <CircleFlag key={`r1-${flag.code}-${i}`} flag={flag} />
        ))}
      </div>

      <div className="mt-3 flex w-max animate-marquee-right gap-3">
        {[...ROW_TWO_FLAGS, ...ROW_TWO_FLAGS].map((flag, i) => (
          <CircleFlag key={`r2-${flag.code}-${i}`} flag={flag} />
        ))}
      </div>
    </div>
  );
}
