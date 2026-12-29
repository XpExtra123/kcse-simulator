import React from 'react';
import { X, Star, LineChart } from 'lucide-react';
import type { ComputedCompany, Currency } from '../types';
import { formatCap, formatPct, getReturnOverMonths } from '../engine/simulation';
import { formatVennsaDate } from '../data/macro';
import { CompanyLogo, CountryFlag } from './FlagsAndLogos';

interface WatchlistDrawerProps {
  watchlistIds: string[];
  companyMap: Record<string, ComputedCompany>;
  monthIndex: number;
  currency: Currency;
  usdToVsd: number;
  onToggleWatchlist: (id: string) => void;
  onSelectCompany: (id: string) => void;
  onChartWatchlist: () => void;
  onClose: () => void;
}

export const WatchlistDrawer: React.FC<WatchlistDrawerProps> = ({
  watchlistIds,
  companyMap,
  monthIndex,
  currency,
  usdToVsd,
  onToggleWatchlist,
  onSelectCompany,
  onChartWatchlist,
  onClose,
}) => {
  const items = watchlistIds
    .map((id) => companyMap[id])
    .filter(Boolean)
    .sort((a, b) => (b.caps[monthIndex] ?? -1) - (a.caps[monthIndex] ?? -1));

  const combinedCap = items.reduce((acc, c) => acc + (c.caps[monthIndex] ?? 0), 0);

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="tearsheet" onClick={(e) => e.stopPropagation()}>
        <div className="tearsheet-head">
          <div>
            <h2 className="serif" style={{ fontSize: 19, fontWeight: 700 }}>
              Tracked Watchlist ({items.length})
            </h2>
            <div className="mono text-muted" style={{ fontSize: 11.5, marginTop: 2 }}>
              Session {formatVennsaDate(monthIndex)} · Combined Cap: {formatCap(combinedCap, currency, usdToVsd)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {items.length > 0 && (
              <button className="ctrl-btn primary" onClick={onChartWatchlist}>
                <LineChart size={12} /> Compare in Chart
              </button>
            )}
            <button className="ctrl-btn" onClick={onClose} aria-label="Close Watchlist">
              <X size={14} />
            </button>
          </div>
        </div>

        <div className="tearsheet-body">
          <div className="data-panel">
            {items.length === 0 ? (
              <div className="text-muted" style={{ padding: 24, textAlign: 'center', fontSize: 12.5 }}>
                Your watchlist is empty. Click the star icon (★) on any company row or tearsheet to track it across the 2000–2026 registry.
              </div>
            ) : (
              <table className="cmc-table">
                <thead>
                  <tr>
                    <th style={{ width: 28 }}></th>
                    <th>Company</th>
                    <th style={{ textAlign: 'right' }}>Market Cap</th>
                    <th style={{ textAlign: 'right' }}>1Y</th>
                    <th style={{ textAlign: 'right' }}>Rank</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((comp) => {
                    const cap = comp.caps[monthIndex];
                    const yoy = getReturnOverMonths(comp, monthIndex, 12);
                    const rank = comp.globalRanks[monthIndex];
                    return (
                      <tr
                        key={comp.def.id}
                        className={comp.def.origin === 'Vennsa' ? 'vennsa-listing' : ''}
                        onClick={() => {
                          onClose();
                          onSelectCompany(comp.def.id);
                        }}
                      >
                        <td>
                          <button
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#d97706', display: 'flex' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleWatchlist(comp.def.id);
                            }}
                            title="Remove from Watchlist"
                          >
                            <Star size={13} fill="#d97706" />
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <CompanyLogo id={comp.def.id} ticker={comp.def.ticker} origin={comp.def.origin} size={20} />
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                <strong className="mono">{comp.def.ticker}</strong>
                                <CountryFlag code={comp.def.countryCode} size={13} />
                              </div>
                              <div className="text-muted" style={{ fontSize: 11 }}>{comp.def.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>
                          {cap !== null ? formatCap(cap, currency, usdToVsd) : 'Pre-IPO'}
                        </td>
                        <td className={`mono ${yoy !== null && yoy >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                          {formatPct(yoy)}
                        </td>
                        <td className="mono text-muted" style={{ textAlign: 'right' }}>
                          {rank ? `#${rank}` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
