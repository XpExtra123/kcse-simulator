import React, { useMemo } from 'react';
import type { ComputedCompany, Currency } from '../types';
import type { LiveOverlayMeta } from '../engine/liveMarket';
import { formatCap, formatPct } from '../engine/simulation';
import { TOTAL_MONTHS } from '../data/macro';

interface LiveTickerProps {
  companies: ComputedCompany[];
  monthIndex: number;
  currency: Currency;
  usdToVsd: number;
  liveMeta: LiveOverlayMeta;
  onSelectCompany: (id: string) => void;
}

export const LiveTicker: React.FC<LiveTickerProps> = ({
  companies,
  monthIndex,
  currency,
  usdToVsd,
  liveMeta,
  onSelectCompany,
}) => {
  const isLiveSession = monthIndex >= TOTAL_MONTHS - 1;
  const useLive1D = isLiveSession && liveMeta.isLiveConnected;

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
      const liveDay = liveMeta.dayChanges[c.def.id];
      const deltaPct =
        useLive1D && typeof liveDay === 'number'
          ? liveDay
          : prevCap > 0
          ? ((cap - prevCap) / prevCap) * 100
          : 0;
      return {
        id: c.def.id,
        ticker: c.def.ticker,
        isVennsa: c.def.origin === 'Vennsa',
        cap,
        deltaPct,
      };
    });
  }, [companies, monthIndex, useLive1D, liveMeta.dayChanges]);

  return (
    <div className="ticker-ribbon" aria-label="KCSE Market Tape">
      <div className="ticker-tag mono">
        <span className={`status-square ${isLiveSession ? '' : 'closed'}`} />
        <span>
          {useLive1D ? 'LIVE · 1D FEED' : isLiveSession ? 'DEC 2026 CLOSE' : 'ARCHIVE TAPE'}
        </span>
      </div>

      <div className="ticker-viewport">
        <div className="ticker-marquee">
          {[...items, ...items].map((item, idx) => {
            const isUp = item.deltaPct >= 0;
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
                  {formatCap(item.cap, currency, usdToVsd)}
                </span>
                <span style={{ color: isUp ? '#34d399' : '#f87171', fontWeight: 600 }}>
                  {isUp ? '▲' : '▼'} {formatPct(item.deltaPct).replace('+', '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
