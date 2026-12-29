import React, { useMemo } from 'react';
import type { ComputedCompany, Currency } from '../types';
import { formatCap, formatPct } from '../engine/simulation';
import { TOTAL_MONTHS } from '../data/macro';

interface LiveTickerProps {
  companies: ComputedCompany[];
  monthIndex: number;
  currency: Currency;
  usdToVsd: number;
  jitterSeed: number;
  onSelectCompany: (id: string) => void;
}

export const LiveTicker: React.FC<LiveTickerProps> = ({
  companies,
  monthIndex,
  currency,
  usdToVsd,
  jitterSeed,
  onSelectCompany,
}) => {
  const isLiveSession = monthIndex >= TOTAL_MONTHS - 1;

  const items = useMemo(() => {
    const active = companies.filter((c) => c.caps[monthIndex] !== null);
    const vns = active
      .filter((c) => c.def.origin === 'Vennsa')
      .sort((a, b) => (b.caps[monthIndex] ?? 0) - (a.caps[monthIndex] ?? 0))
      .slice(0, 16);
    const glb = active
      .filter((c) => c.def.origin === 'Global')
      .sort((a, b) => (b.caps[monthIndex] ?? 0) - (a.caps[monthIndex] ?? 0))
      .slice(0, 20);

    const mixed: ComputedCompany[] = [];
    const maxLen = Math.max(vns.length, glb.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < vns.length) mixed.push(vns[i]);
      if (i < glb.length) mixed.push(glb[i]);
    }

    return mixed.map((c) => {
      const cap = c.caps[monthIndex] ?? 0;
      const prevIdx = Math.max(c.startMonth, monthIndex - 1);
      const prevCap = c.caps[prevIdx] ?? cap;
      // Only simulate live intraday bid/ask micro-ticks on the current Dec 2026 live session;
      // historical sessions display exact static archived closing figures.
      const micro = isLiveSession
        ? Math.sin(jitterSeed * 0.9 + c.def.ticker.charCodeAt(0) * 1.7) * 0.0022
        : 0;
      const shownCap = cap * (1 + micro);
      const momPct = prevCap > 0 ? ((shownCap - prevCap) / prevCap) * 100 : 0;
      return {
        id: c.def.id,
        ticker: c.def.ticker,
        isVennsa: c.def.origin === 'Vennsa',
        shownCap,
        momPct,
      };
    });
  }, [companies, monthIndex, isLiveSession, jitterSeed]);

  return (
    <div className="ticker-ribbon" aria-label="KCSE Market Tape">
      <div className="ticker-tag mono">
        <span className={`status-square ${isLiveSession ? '' : 'closed'}`} />
        <span>{isLiveSession ? 'LIVE · DEC 2026' : 'ARCHIVE TAPE'}</span>
      </div>

      <div className="ticker-viewport">
        <div className="ticker-marquee">
          {[...items, ...items].map((item, idx) => {
            const isUp = item.momPct >= 0;
            return (
              <button
                key={`${item.id}-${idx}`}
                className="tape-quote mono"
                onClick={() => onSelectCompany(item.id)}
                title={`Open ${item.ticker} security profile`}
              >
                {item.isVennsa && <span className="tape-vns-bar" title="KCSE Domestic" />}
                <strong style={{ color: '#f8fafc' }}>{item.ticker}</strong>
                <span style={{ color: '#94a3b8' }}>
                  {formatCap(item.shownCap, currency, usdToVsd)}
                </span>
                <span style={{ color: isUp ? '#34d399' : '#f87171', fontWeight: 600 }}>
                  {isUp ? '▲' : '▼'} {formatPct(item.momPct).replace('+', '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
