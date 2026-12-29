import React from 'react';

/**
 * Clean, flat 18x12 rectangular SVG flags styled after CompaniesMarketCap / FT / ASX.
 * Includes a realistic, understated national flag for the Republic of Vennsa (VNS).
 */
export const CountryFlag: React.FC<{ code: string; title?: string; size?: number }> = ({
  code,
  title,
  size = 18,
}) => {
  const h = Math.round((size * 2) / 3);
  const commonProps = {
    width: size,
    height: h,
    viewBox: '0 0 18 12',
    style: {
      display: 'inline-block',
      verticalAlign: 'middle',
      borderRadius: 1.5,
      boxShadow: '0 0 0 0.5px rgba(15, 23, 42, 0.22)',
      flexShrink: 0,
    } as React.CSSProperties,
    role: 'img',
    'aria-label': title || code,
  };

  switch (code) {
    case 'VNS':
      // Official Flag of the Republic of Vennsa:
      // Black upper-left hoist, royal navy diagonal bend, golden yellow lower-right fly,
      // and golden 5-point star framed by a royal navy outer star outline in the canton.
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#16336b" />
          <polygon points="0,0 14.8,0 0,9.8" fill="#000000" />
          <polygon points="18,12 3.2,12 18,2.2" fill="#ecc62b" />
          {/* Outer royal navy star outline with black separation */}
          <polygon
            points="2.9,0.5 3.65,2.65 5.9,2.65 4.08,3.98 4.78,6.12 2.9,4.8 1.02,6.12 1.72,3.98 -0.1,2.65 2.15,2.65"
            fill="none"
            stroke="#16336b"
            strokeWidth="0.55"
            strokeLinejoin="miter"
          />
          {/* Inner golden yellow 5-point star */}
          <polygon
            points="2.9,1.35 3.38,2.85 4.95,2.85 3.68,3.78 4.16,5.28 2.9,4.36 1.64,5.28 2.12,3.78 0.85,2.85 2.42,2.85"
            fill="#ecc62b"
          />
        </svg>
      );
    case 'USA':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#ffffff" />
          {[0, 2, 4, 6, 8, 10].map((y) => (
            <rect key={y} y={y} width="18" height="1.05" fill="#b22234" />
          ))}
          <rect width="7.8" height="6.5" fill="#1f3b73" />
          <circle cx="2" cy="2" r="0.55" fill="#fff" />
          <circle cx="4" cy="2" r="0.55" fill="#fff" />
          <circle cx="6" cy="2" r="0.55" fill="#fff" />
          <circle cx="3" cy="3.3" r="0.55" fill="#fff" />
          <circle cx="5" cy="3.3" r="0.55" fill="#fff" />
          <circle cx="2" cy="4.6" r="0.55" fill="#fff" />
          <circle cx="4" cy="4.6" r="0.55" fill="#fff" />
          <circle cx="6" cy="4.6" r="0.55" fill="#fff" />
        </svg>
      );
    case 'TWN':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#cf142b" />
          <rect width="8.5" height="6.2" fill="#002b7f" />
          <circle cx="4.25" cy="3.1" r="1.75" fill="#ffffff" />
        </svg>
      );
    case 'KOR':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#ffffff" />
          <circle cx="9" cy="6" r="3" fill="#c60c30" />
          <path d="M6,6 A3,3 0 0,0 12,6 A1.5,1.5 0 0,1 9,6 A1.5,1.5 0 0,0 6,6 Z" fill="#003478" />
          <line x1="3" y1="2.5" x2="5" y2="4.2" stroke="#111" strokeWidth="0.9" />
          <line x1="15" y1="2.5" x2="13" y2="4.2" stroke="#111" strokeWidth="0.9" />
          <line x1="3" y1="9.5" x2="5" y2="7.8" stroke="#111" strokeWidth="0.9" />
          <line x1="15" y1="9.5" x2="13" y2="7.8" stroke="#111" strokeWidth="0.9" />
        </svg>
      );
    case 'JPN':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#ffffff" />
          <circle cx="9" cy="6" r="3.3" fill="#bc002d" />
        </svg>
      );
    case 'CHN':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#de2910" />
          <polygon points="3.5,1.7 4.1,3.5 5.9,3.5 4.4,4.5 5,6.2 3.5,5.2 2,6.2 2.6,4.5 1.1,3.5 2.9,3.5" fill="#ffde00" />
          <circle cx="7.2" cy="1.8" r="0.5" fill="#ffde00" />
          <circle cx="8.1" cy="3.1" r="0.5" fill="#ffde00" />
          <circle cx="8.1" cy="4.7" r="0.5" fill="#ffde00" />
          <circle cx="7.2" cy="6.0" r="0.5" fill="#ffde00" />
        </svg>
      );
    case 'SAU':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#006c35" />
          <rect x="4" y="4.2" width="10" height="1.4" rx="0.6" fill="#ffffff" />
          <rect x="4.5" y="7.4" width="9" height="0.9" fill="#ffffff" />
        </svg>
      );
    case 'GBR':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#012169" />
          <path d="M0,0 L18,12 M18,0 L0,12" stroke="#ffffff" strokeWidth="2.2" />
          <path d="M0,0 L18,12 M18,0 L0,12" stroke="#c8102e" strokeWidth="1" />
          <path d="M9,0 V12 M0,6 H18" stroke="#ffffff" strokeWidth="3.2" />
          <path d="M9,0 V12 M0,6 H18" stroke="#c8102e" strokeWidth="1.8" />
        </svg>
      );
    case 'CHE':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#d52b1e" />
          <rect x="7.6" y="2.6" width="2.8" height="6.8" fill="#ffffff" />
          <rect x="5.6" y="4.6" width="6.8" height="2.8" fill="#ffffff" />
        </svg>
      );
    case 'AUS':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#00247d" />
          <rect width="8" height="5.5" fill="#012169" />
          <path d="M4,0 V5.5 M0,2.75 H8" stroke="#fff" strokeWidth="1.4" />
          <path d="M4,0 V5.5 M0,2.75 H8" stroke="#cf142b" strokeWidth="0.7" />
          <circle cx="4" cy="8.8" r="1.2" fill="#fff" />
          <circle cx="13.5" cy="3.2" r="0.75" fill="#fff" />
          <circle cx="15.5" cy="5.8" r="0.65" fill="#fff" />
          <circle cx="12.2" cy="6.4" r="0.65" fill="#fff" />
          <circle cx="13.8" cy="9.2" r="0.75" fill="#fff" />
        </svg>
      );
    case 'CAN':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#ffffff" />
          <rect width="4.5" height="12" fill="#d80621" />
          <rect x="13.5" width="4.5" height="12" fill="#d80621" />
          <polygon points="9,2.6 10.2,5.6 12,5 10.7,7.4 11.4,8.2 9.4,7.9 9.4,9.6 8.6,9.6 8.6,7.9 6.6,8.2 7.3,7.4 6,5 7.8,5.6" fill="#d80621" />
        </svg>
      );
    case 'SGP':
      return (
        <svg {...commonProps}>
          <rect width="18" height="6" fill="#ef3340" />
          <rect y="6" width="18" height="6" fill="#ffffff" />
          <circle cx="4.5" cy="3" r="2.1" fill="#ffffff" />
          <circle cx="5.2" cy="3" r="1.8" fill="#ef3340" />
          <circle cx="6.2" cy="2.1" r="0.38" fill="#ffffff" />
          <circle cx="6.8" cy="3" r="0.38" fill="#ffffff" />
          <circle cx="6.2" cy="3.9" r="0.38" fill="#ffffff" />
        </svg>
      );
    case 'BRA':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#009c3b" />
          <polygon points="9,1.6 16,6 9,10.4 2,6" fill="#ffdf00" />
          <circle cx="9" cy="6" r="2.5" fill="#002776" />
          <path d="M6.7,5.7 Q9,5.0 11.3,6.3" fill="none" stroke="#ffffff" strokeWidth="0.6" />
        </svg>
      );
    case 'SWE':
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#006aa7" />
          <rect x="5" width="2.4" height="12" fill="#fecc02" />
          <rect y="4.8" width="18" height="2.4" fill="#fecc02" />
        </svg>
      );
    case 'ITA':
      return (
        <svg {...commonProps}>
          <rect width="6" height="12" fill="#009246" />
          <rect x="6" width="6" height="12" fill="#ffffff" />
          <rect x="12" width="6" height="12" fill="#ce2b37" />
        </svg>
      );
    case 'ESP':
      return (
        <svg {...commonProps}>
          <rect width="18" height="3" fill="#aa151b" />
          <rect y="3" width="18" height="6" fill="#f1bf00" />
          <rect y="9" width="18" height="3" fill="#aa151b" />
          <rect x="4.5" y="4.4" width="2.2" height="3.2" rx="0.4" fill="#aa151b" />
        </svg>
      );
    case 'FRA':
      return (
        <svg {...commonProps}>
          <rect width="6" height="12" fill="#002395" />
          <rect x="6" width="6" height="12" fill="#ffffff" />
          <rect x="12" width="6" height="12" fill="#ed2939" />
        </svg>
      );
    case 'DEU':
      return (
        <svg {...commonProps}>
          <rect width="18" height="4" fill="#000000" />
          <rect y="4" width="18" height="4" fill="#dd0000" />
          <rect y="8" width="18" height="4" fill="#ffce00" />
        </svg>
      );
    case 'NLD':
      return (
        <svg {...commonProps}>
          <rect width="18" height="4" fill="#ae1c28" />
          <rect y="4" width="18" height="4" fill="#ffffff" />
          <rect y="8" width="18" height="4" fill="#21468b" />
        </svg>
      );
    case 'IND':
      return (
        <svg {...commonProps}>
          <rect width="18" height="4" fill="#ff9933" />
          <rect y="4" width="18" height="4" fill="#ffffff" />
          <rect y="8" width="18" height="4" fill="#138808" />
          <circle cx="9" cy="6" r="1.35" fill="none" stroke="#000080" strokeWidth="0.7" />
        </svg>
      );
    default:
      // EUR (European Union / European listings)
      return (
        <svg {...commonProps}>
          <rect width="18" height="12" fill="#003399" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={9 + Math.cos(rad) * 3.4}
                cy={6 + Math.sin(rad) * 3.4}
                r="0.55"
                fill="#ffcc00"
              />
            );
          })}
        </svg>
      );
  }
};

/**
 * Clean 24x24 corporate brand marks modeled after real exchange/CompaniesMarketCap icons.
 * Every Vennsa company has a bespoke geometric corporate identity mark (no AI icons/emojis).
 */
export const CompanyLogo: React.FC<{
  id: string;
  ticker: string;
  origin: 'Vennsa' | 'Global';
  size?: number;
}> = ({ id, ticker, origin, size = 24 }) => {
  const s = size;
  const style: React.CSSProperties = {
    display: 'inline-block',
    flexShrink: 0,
    borderRadius: 4,
  };

  // Custom geometric marks for major Vennsa & Global entities
  switch (id) {
    case 'vsc':
      // Wafer die grid mark in deep silicon navy & steel
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#0d2240" />
          <rect x="5" y="5" width="6" height="6" rx="1" fill="#38bdf8" />
          <rect x="13" y="5" width="6" height="6" rx="1" fill="#e2e8f0" />
          <rect x="5" y="13" width="6" height="6" rx="1" fill="#e2e8f0" />
          <rect x="13" y="13" width="6" height="6" rx="1" fill="#0284c7" />
        </svg>
      );
    case 'pmec':
      // Turbine / nuclear core ring in industrial teal & amber
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#133a44" />
          <circle cx="12" cy="12" r="6.5" fill="none" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="12" cy="12" r="2.2" fill="#f8fafc" />
          <path d="M12,3.5 V7 M12,17 V20.5 M3.5,12 H7 M17,12 H20.5" stroke="#94d2bd" strokeWidth="1.6" />
        </svg>
      );
    case 'prb':
      // Biopharma cross / double capsule
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#0f5132" />
          <rect x="10" y="5" width="4" height="14" rx="1.5" fill="#ffffff" />
          <rect x="5" y="10" width="14" height="4" rx="1.5" fill="#6ee7b7" />
        </svg>
      );
    case 'nbv':
      // Classical bank columns
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#1b2a4a" />
          <polygon points="12,4 20,8.5 4,8.5" fill="#d4af37" />
          <rect x="6" y="10" width="2.2" height="7" fill="#f1f5f9" />
          <rect x="10.9" y="10" width="2.2" height="7" fill="#f1f5f9" />
          <rect x="15.8" y="10" width="2.2" height="7" fill="#f1f5f9" />
          <rect x="4.5" y="18" width="15" height="2" fill="#d4af37" />
        </svg>
      );
    case 'ais':
      // Swept aerospace delta wing
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#1e293b" />
          <polygon points="12,4 20,18 12,14.5 4,18" fill="#e2e8f0" />
          <polygon points="12,4 16,16.2 12,14.5" fill="#38bdf8" />
        </svg>
      );
    case 'tpcn':
      // Maritime compass / container chevron
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#0c4a6e" />
          <path d="M4,15 L12,7 L20,15" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="square" />
          <path d="M6,18.5 H18" stroke="#f59e0b" strokeWidth="2.2" />
        </svg>
      );
    case 'synt':
      // Chemical hexagon lattice
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#312e81" />
          <polygon points="12,4.5 18.5,8.25 18.5,15.75 12,19.5 5.5,15.75 5.5,8.25" fill="none" stroke="#a5b4fc" strokeWidth="2" />
          <circle cx="12" cy="12" r="2.5" fill="#ffffff" />
        </svg>
      );
    case 'ptc':
      // Classic telecom signal wave in slate navy
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#1e293b" />
          <path d="M5,16 Q12,6 19,16" fill="none" stroke="#94a3b8" strokeWidth="2" />
          <path d="M8,16 Q12,10 16,16" fill="none" stroke="#e2e8f0" strokeWidth="2" />
          <circle cx="12" cy="17" r="2" fill="#38bdf8" />
        </svg>
      );
    case 'mpf':
      // Meridian Pacific Financial crest
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#2c243b" />
          <polygon points="12,4 19.5,12 12,20 4.5,12" fill="none" stroke="#cbd5e1" strokeWidth="1.8" />
          <line x1="6" y1="12" x2="18" y2="12" stroke="#d4af37" strokeWidth="1.8" />
        </svg>
      );
    case 'kds':
      // Kalon Data Systems stacked racks
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="5" y="6" width="14" height="3.2" rx="1" fill="#0ea5e9" />
          <rect x="5" y="10.6" width="10" height="3.2" rx="1" fill="#ffffff" />
          <rect x="5" y="15.2" width="14" height="3.2" rx="1" fill="#38bdf8" />
        </svg>
      );
    case 'pva':
      // Pacific Vennsa Airlines tail fin
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#0d2b4e" />
          <path d="M6,18 L13,5 L18,5 L14,18 Z" fill="#f8fafc" />
          <path d="M12.5,12 L17.5,12 L16.2,15 L11.5,15 Z" fill="#0284c7" />
        </svg>
      );
    case 'cog':
      // Autonomous flight reticle
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#18181b" />
          <circle cx="12" cy="12" r="6" fill="none" stroke="#e4e4e7" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="2" fill="#ef4444" />
          <path d="M12,3 V6 M12,18 V21 M3,12 H6 M18,12 H21" stroke="#a1a1aa" strokeWidth="1.5" />
        </svg>
      );
    case 'aapl':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#18181b" />
          <circle cx="12" cy="13.5" r="5.5" fill="#f8fafc" />
          <circle cx="16.8" cy="12.5" r="2.2" fill="#18181b" />
          <path d="M12.2,7.4 C12.5,5.5 14,4.5 15.2,4.5 C15,6.2 13.8,7.3 12.2,7.4 Z" fill="#f8fafc" />
        </svg>
      );
    case 'msft':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#f1f5f9" />
          <rect x="4.5" y="4.5" width="7" height="7" fill="#f25022" />
          <rect x="12.5" y="4.5" width="7" height="7" fill="#7fba00" />
          <rect x="4.5" y="12.5" width="7" height="7" fill="#00a4ef" />
          <rect x="12.5" y="12.5" width="7" height="7" fill="#ffb900" />
        </svg>
      );
    case 'nvda':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#76b900" />
          <path d="M5,12 C8,7 16,7 19,12 C16,17 8,17 5,12 Z" fill="none" stroke="#ffffff" strokeWidth="2.1" />
          <circle cx="12" cy="12" r="2.3" fill="#ffffff" />
        </svg>
      );
    case 'googl':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#ffffff" stroke="#e2e8f0" />
          <text x="12" y="16.5" textAnchor="middle" fontWeight="800" fontSize="14" fontFamily="Inter, sans-serif" fill="#2563eb">
            G
          </text>
        </svg>
      );
    case 'amzn':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#131921" />
          <text x="12" y="15" textAnchor="middle" fontWeight="800" fontSize="12" fontFamily="Inter, sans-serif" fill="#ffffff">
            a
          </text>
          <path d="M6,17.2 Q12,20.5 18,17.2" fill="none" stroke="#ff9900" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'tsm':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill="#b91c1c" />
          <circle cx="12" cy="12" r="6.8" fill="none" stroke="#ffffff" strokeWidth="1.6" />
          <text x="12" y="14.5" textAnchor="middle" fontWeight="700" fontSize="7.2" fontFamily="Inter, sans-serif" fill="#ffffff">
            tsmc
          </text>
        </svg>
      );
    default: {
      // Deterministic clean institutional monogram (like real exchanges/Yahoo Finance/Bloomberg)
      const palette =
        origin === 'Vennsa'
          ? ['#0d2b4e', '#134e4a', '#1e3a5f', '#1f2937', '#164e63', '#27364b']
          : ['#1e293b', '#334155', '#374151', '#1f2937', '#2c3e50', '#3f3f46', '#1e3a8a', '#7c2d12'];
      let hash = 0;
      for (let i = 0; i < ticker.length; i++) hash = (hash * 31 + ticker.charCodeAt(i)) | 0;
      const bg = palette[Math.abs(hash) % palette.length];
      const clean = ticker.replace(/\..*$/, '').slice(0, 3);
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" style={style}>
          <rect width="24" height="24" rx="4" fill={bg} />
          <text
            x="12"
            y="15.2"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize={clean.length >= 3 ? '7.5' : '9.5'}
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            {clean}
          </text>
        </svg>
      );
    }
  }
};
