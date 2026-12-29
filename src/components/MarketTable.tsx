import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Plus, Check, Star, Download } from 'lucide-react';
import type { ComputedCompany, Currency, MacroMonth, Origin, Sector } from '../types';
import type { LiveOverlayMeta } from '../engine/liveMarket';
import { TOTAL_MONTHS } from '../data/macro';
import {
  formatCap,
  formatPct,
  formatPrice,
  getSharePriceUsd,
  get52WeekRange,
  getRunningAth,
  getReturnOverMonths,
  getYtdReturn,
  getEstimatedFundamentals,
  getCapWithPreHistory,
} from '../engine/simulation';
import { getExchangeCode, formatMonthLabel, formatVennsaDate } from '../data/macro';
import { CompanyLogo, CountryFlag } from './FlagsAndLogos';

interface MarketTableProps {
  companies: ComputedCompany[];
  monthIndex: number;
  macro: MacroMonth;
  currency: Currency;
  comparedIds: string[];
  watchlistIds: string[];
  liveMeta: LiveOverlayMeta;
  onToggleCompare: (id: string) => void;
  onToggleWatchlist: (id: string) => void;
  onSelectCompany: (id: string) => void;
}

type SortKey = 'rank' | 'cap' | 'price' | 'mom' | 'yoy' | 'ytd' | 'fiveY' | 'sinceStart' | 'ath' | 'pe' | 'rev' | 'name';
type TableMode = 'OVERVIEW' | 'VALUATION' | 'RETURNS';

const QUICK_FILTERS: { label: string; origin: 'ALL' | Origin; sector: 'ALL' | Sector }[] = [
  { label: 'All Listed', origin: 'ALL', sector: 'ALL' },
  { label: 'Vennsa (KCSE)', origin: 'Vennsa', sector: 'ALL' },
  { label: 'Global (Ex-Vennsa)', origin: 'Global', sector: 'ALL' },
  { label: 'Semiconductors', origin: 'ALL', sector: 'Semiconductors & Hardware' },
  { label: 'Cloud & AI', origin: 'ALL', sector: 'Software, Cloud & AI' },
  { label: 'Energy & Nuclear', origin: 'ALL', sector: 'Energy & Nuclear' },
  { label: 'Defense & Aero', origin: 'ALL', sector: 'Defense & Aerospace' },
  { label: 'Biopharma', origin: 'ALL', sector: 'Biopharma & Healthcare' },
  { label: 'Finance', origin: 'ALL', sector: 'Finance & Banking' },
];

function TrendSparkline({
  comp,
  monthIndex,
}: {
  comp: ComputedCompany;
  monthIndex: number;
}) {
  const slice: number[] = [];
  const windowStart =
    comp.startMonth === 0 ? monthIndex - 35 : Math.max(comp.startMonth, monthIndex - 35);
  for (let i = windowStart; i <= monthIndex; i++) {
    const v = getCapWithPreHistory(comp, i);
    if (v !== null) slice.push(v);
  }
  if (slice.length < 2) {
    return <span className="mono text-muted" style={{ fontSize: 10 }}>NEW</span>;
  }

  const min = Math.min(...slice);
  const max = Math.max(...slice);
  const range = Math.max(0.01, max - min);
  const w = 86;
  const h = 22;

  const pts = slice
    .map((v, idx) => {
      const x = (idx / (slice.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const isUp = slice[slice.length - 1] >= slice[0];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      <polyline fill="none" stroke={isUp ? 'var(--up)' : 'var(--down)'} strokeWidth="1.5" points={pts} />
    </svg>
  );
}

export const MarketTable: React.FC<MarketTableProps> = ({
  companies,
  monthIndex,
  macro,
  currency,
  comparedIds,
  watchlistIds,
  liveMeta,
  onToggleCompare,
  onToggleWatchlist,
  onSelectCompany,
}) => {
  const isLive1D = monthIndex >= TOTAL_MONTHS - 1 && liveMeta.isLiveConnected;
  const [search, setSearch] = useState('');
  const [activePreset, setActivePreset] = useState(0);
  const [tableMode, setTableMode] = useState<TableMode>('OVERVIEW');
  const [sortKey, setSortKey] = useState<SortKey>('cap');
  const [sortAsc, setSortAsc] = useState(false);

  const filterCfg = QUICK_FILTERS[activePreset];

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(key === 'rank' || key === 'name');
    }
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companies
      .filter((c) => c.caps[monthIndex] !== null)
      .filter((c) => (filterCfg.origin === 'ALL' ? true : c.def.origin === filterCfg.origin))
      .filter((c) => (filterCfg.sector === 'ALL' ? true : c.def.sector === filterCfg.sector))
      .filter((c) => {
        if (!q) return true;
        return (
          c.def.ticker.toLowerCase().includes(q) ||
          c.def.name.toLowerCase().includes(q) ||
          c.def.countryName.toLowerCase().includes(q) ||
          c.def.sector.toLowerCase().includes(q) ||
          c.def.hq.toLowerCase().includes(q)
        );
      })
      .map((c) => {
        const cap = c.caps[monthIndex] ?? 0;
        const price = getSharePriceUsd(c, monthIndex) ?? 0;
        const mom =
          isLive1D && typeof liveMeta.dayChanges[c.def.id] === 'number'
            ? liveMeta.dayChanges[c.def.id]
            : getReturnOverMonths(c, monthIndex, 1) ?? 0;
        const yoy = getReturnOverMonths(c, monthIndex, 12) ?? 0;
        const ytd = getYtdReturn(c, monthIndex) ?? 0;
        const fiveY = getReturnOverMonths(c, monthIndex, 60);
        const startC = c.caps[c.startMonth] ?? cap;
        const sinceStart = startC > 0 ? ((cap - startC) / startC) * 100 : 0;
        const ath = getRunningAth(c, monthIndex);
        const range52 = get52WeekRange(c, monthIndex);
        const fund = getEstimatedFundamentals(c, monthIndex);
        const rank = c.globalRanks[monthIndex] ?? 999;
        return { comp: c, cap, price, mom, yoy, ytd, fiveY, sinceStart, ath, range52, fund, rank };
      })
      .sort((a, b) => {
        const dir = sortAsc ? 1 : -1;
        switch (sortKey) {
          case 'rank': return (a.rank - b.rank) * dir;
          case 'name': return a.comp.def.name.localeCompare(b.comp.def.name) * dir;
          case 'price': return (a.price - b.price) * dir;
          case 'mom': return (a.mom - b.mom) * dir;
          case 'yoy': return (a.yoy - b.yoy) * dir;
          case 'ytd': return (a.ytd - b.ytd) * dir;
          case 'fiveY': return ((a.fiveY ?? -9999) - (b.fiveY ?? -9999)) * dir;
          case 'sinceStart': return (a.sinceStart - b.sinceStart) * dir;
          case 'ath': return ((a.ath?.drawdownPct ?? -100) - (b.ath?.drawdownPct ?? -100)) * dir;
          case 'pe': return (a.fund.pe - b.fund.pe) * dir;
          case 'rev': return (a.fund.revenueUsdB - b.fund.revenueUsdB) * dir;
          default: return (a.cap - b.cap) * dir;
        }
      });
  }, [companies, monthIndex, search, filterCfg, sortKey, sortAsc, isLive1D, liveMeta.dayChanges]);

  const handleExportCsv = () => {
    const header = ['Rank', 'Exchange', 'Ticker', 'Company', 'Country', 'Sector', `MarketCap_${currency}_B`, 'Price_USD', '1M_%', '1Y_%', 'Est_PE', 'Est_Rev_USD_B'];
    const lines = rows.map((r) => [
      r.rank,
      getExchangeCode(r.comp.def.countryCode, r.comp.def.ticker),
      r.comp.def.ticker,
      `"${r.comp.def.name}"`,
      r.comp.def.countryName,
      `"${r.comp.def.sector}"`,
      (currency === 'VSD' ? r.cap * macro.usdToVsd : r.cap).toFixed(2),
      r.price.toFixed(2),
      r.mom.toFixed(2),
      r.yoy.toFixed(2),
      r.fund.pe.toFixed(1),
      r.fund.revenueUsdB.toFixed(1),
    ].join(','));
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kcse-market-caps-${macro.date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const vennsaShare = (macro.totalVennsaCapUsdB / Math.max(1, macro.totalGlobalCapUsdB)) * 100;
  const vennsaCapToGdp = (macro.totalVennsaCapUsdB / Math.max(1, macro.vennsaGdpUsdB)) * 100;
  const topVennsa = useMemo(() => {
    return companies
      .filter((c) => c.def.origin === 'Vennsa' && c.caps[monthIndex] !== null)
      .sort((a, b) => (b.caps[monthIndex] ?? 0) - (a.caps[monthIndex] ?? 0))[0];
  }, [companies, monthIndex]);

  return (
    <>
      {/* Summary Stats Band */}
      <div className="summary-band">
        <div className="summary-metric">
          <div className="summary-metric-label">Combined Tracked Cap ({formatMonthLabel(monthIndex)})</div>
          <div className="summary-metric-val mono">
            {formatCap(macro.totalGlobalCapUsdB, currency, macro.usdToVsd)}
          </div>
          <div className="summary-metric-sub">
            {companies.filter((c) => c.caps[monthIndex] !== null).length} active public corporations
          </div>
        </div>

        <div className="summary-metric">
          <div className="summary-metric-label">KCSE Domestic Cap (Vennsa)</div>
          <div className="summary-metric-val mono" style={{ color: 'var(--brand)' }}>
            {formatCap(macro.totalVennsaCapUsdB, currency, macro.usdToVsd)}
          </div>
          <div className="summary-metric-sub mono">
            {vennsaShare.toFixed(2)}% of tracked global cap
          </div>
        </div>

        <div className="summary-metric">
          <div className="summary-metric-label">Largest KCSE Domestic Issuer</div>
          <div className="summary-metric-val" style={{ fontSize: 16 }}>
            {topVennsa ? `${topVennsa.def.ticker} · ${formatCap(topVennsa.caps[monthIndex] ?? 0, currency, macro.usdToVsd)}` : '-'}
          </div>
          <div className="summary-metric-sub">
            {topVennsa ? `${topVennsa.def.name} (Global #${topVennsa.globalRanks[monthIndex]})` : ''}
          </div>
        </div>

        <div className="summary-metric">
          <div className="summary-metric-label">Vennsa Nominal GDP &amp; Cap/GDP</div>
          <div className="summary-metric-val mono">
            ${(macro.vennsaGdpUsdB / 1000).toFixed(2)}T
          </div>
          <div className="summary-metric-sub mono">
            Cap/GDP: {vennsaCapToGdp.toFixed(1)}% · VGB 10Y: {macro.vgb10yYield.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Main Screener & Rankings Table */}
      <div className="data-panel">
        <div className="cmc-toolbar">
          <div className="filter-pills">
            {QUICK_FILTERS.map((f, idx) => (
              <button
                key={f.label}
                className={`filter-tab ${activePreset === idx ? 'active' : ''}`}
                onClick={() => setActivePreset(idx)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <div className="ctrl-group" title="Table Columns Preset">
              <button className={`ctrl-seg ${tableMode === 'OVERVIEW' ? 'active' : ''}`} onClick={() => setTableMode('OVERVIEW')}>
                Overview
              </button>
              <button className={`ctrl-seg ${tableMode === 'VALUATION' ? 'active' : ''}`} onClick={() => setTableMode('VALUATION')}>
                Valuation &amp; 52W
              </button>
              <button className={`ctrl-seg ${tableMode === 'RETURNS' ? 'active' : ''}`} onClick={() => setTableMode('RETURNS')}>
                Returns &amp; ATH
              </button>
            </div>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter ticker, company, country..."
              className="text-input"
              style={{ width: 205 }}
            />

            <button className="ctrl-btn" onClick={handleExportCsv} title={`Export ${formatVennsaDate(monthIndex)} snapshot to CSV`}>
              <Download size={12} /> CSV
            </button>
          </div>
        </div>

        <div className="table-scroll">
          <table className="cmc-table">
            <thead>
              <tr>
                <th style={{ width: 32, textAlign: 'center' }} title="Watchlist">★</th>
                <th style={{ width: 48, textAlign: 'right' }} onClick={() => handleSort('rank')}>
                  Rank <ArrowUpDown size={10} style={{ display: 'inline' }} />
                </th>
                <th onClick={() => handleSort('name')}>Name</th>
                <th style={{ textAlign: 'right' }} onClick={() => handleSort('cap')}>
                  Market Cap ({currency}) <ArrowUpDown size={10} style={{ display: 'inline' }} />
                </th>

                {tableMode === 'OVERVIEW' && (
                  <>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('price')}>Price</th>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('mom')}>
                      {isLive1D ? 'Today' : '1M'}
                    </th>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('yoy')}>1Y</th>
                    <th>Price (3Y)</th>
                    <th>Country</th>
                  </>
                )}

                {tableMode === 'VALUATION' && (
                  <>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('rev')}>Est. Revenue</th>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('pe')}>Fwd P/E</th>
                    <th style={{ textAlign: 'right' }}>Div Yield</th>
                    <th style={{ width: 170 }}>52-Week Price Range</th>
                    <th>Country</th>
                  </>
                )}

                {tableMode === 'RETURNS' && (
                  <>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('mom')}>
                      {isLive1D ? 'Today' : '1M'}
                    </th>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('ytd')}>YTD</th>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('yoy')}>1Y</th>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('fiveY')}>5Y</th>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('sinceStart')}>Since 2000/IPO</th>
                    <th style={{ textAlign: 'right' }} onClick={() => handleSort('ath')}>From ATH</th>
                  </>
                )}

                <th style={{ textAlign: 'center', width: 46 }}>Chart</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ comp, cap, price, mom, yoy, ytd, fiveY, sinceStart, ath, range52, fund, rank }) => {
                const isVennsa = comp.def.origin === 'Vennsa';
                const isCompared = comparedIds.includes(comp.def.id);
                const isWatched = watchlistIds.includes(comp.def.id);
                const exch = getExchangeCode(comp.def.countryCode, comp.def.ticker);
                const vRank = comp.vennsaRanks[monthIndex];

                return (
                  <tr
                    key={comp.def.id}
                    className={isVennsa ? 'vennsa-listing' : ''}
                    onClick={() => onSelectCompany(comp.def.id)}
                  >
                    <td style={{ textAlign: 'center' }}>
                      <button
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: isWatched ? '#d97706' : 'var(--border-strong)',
                          display: 'inline-flex',
                          padding: 2,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWatchlist(comp.def.id);
                        }}
                        title={isWatched ? 'Remove from Watchlist' : 'Add to Watchlist'}
                      >
                        <Star size={13} fill={isWatched ? '#d97706' : 'none'} />
                      </button>
                    </td>

                    <td className="mono text-muted" style={{ textAlign: 'right', fontWeight: 600 }}>
                      {rank}
                    </td>

                    <td>
                      <div className="company-cell">
                        <CompanyLogo id={comp.def.id} ticker={comp.def.ticker} origin={comp.def.origin} size={24} />
                        <div>
                          <div className="company-name">{comp.def.name}</div>
                          <div className="company-sub mono">
                            <span className={isVennsa ? 'exchange-code' : ''}>
                              {exch}: {comp.def.ticker}
                            </span>
                            <span>·</span>
                            <span style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>{comp.def.sector}</span>
                            {isVennsa && vRank && (
                              <>
                                <span>·</span>
                                <span style={{ color: 'var(--brand)', fontWeight: 600 }}>KCSE #{vRank}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700, fontSize: 13 }}>
                      {formatCap(cap, currency, macro.usdToVsd)}
                    </td>

                    {tableMode === 'OVERVIEW' && (
                      <>
                        <td className="mono" style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>
                          {formatPrice(price, currency, macro.usdToVsd)}
                        </td>
                        <td className={`mono ${mom >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                          {mom >= 0 ? '▲ ' : '▼ '}
                          {Math.abs(mom).toFixed(1)}%
                        </td>
                        <td className={`mono ${yoy >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                          {formatPct(yoy)}
                        </td>
                        <td>
                          <TrendSparkline comp={comp} monthIndex={monthIndex} />
                        </td>
                        <td>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12 }}>
                            <CountryFlag code={comp.def.countryCode} title={comp.def.countryName} size={18} />
                            <span>{comp.def.countryName}</span>
                          </div>
                        </td>
                      </>
                    )}

                    {tableMode === 'VALUATION' && (
                      <>
                        <td className="mono" style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>
                          {formatCap(fund.revenueUsdB, currency, macro.usdToVsd)}
                        </td>
                        <td className="mono" style={{ textAlign: 'right' }}>{fund.pe.toFixed(1)}×</td>
                        <td className="mono text-muted" style={{ textAlign: 'right' }}>
                          {fund.divYield.toFixed(1)}%
                        </td>
                        <td>
                          {range52 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 145 }}>
                              <div style={{ position: 'relative', height: 5, background: 'var(--border)', borderRadius: 2 }}>
                                <div
                                  style={{
                                    position: 'absolute',
                                    left: 0,
                                    top: 0,
                                    bottom: 0,
                                    width: `${range52.posPct}%`,
                                    background: 'var(--brand)',
                                    borderRadius: 2,
                                  }}
                                />
                                <div
                                  style={{
                                    position: 'absolute',
                                    left: `${range52.posPct}%`,
                                    top: -2,
                                    width: 3,
                                    height: 9,
                                    background: 'var(--text-primary)',
                                    transform: 'translateX(-50%)',
                                  }}
                                />
                              </div>
                              <div className="mono text-muted" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9.5 }}>
                                <span>{formatPrice(range52.low, currency, macro.usdToVsd)}</span>
                                <span>{formatPrice(range52.high, currency, macro.usdToVsd)}</span>
                              </div>
                            </div>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                            <CountryFlag code={comp.def.countryCode} size={16} />
                            <span>{comp.def.countryCode}</span>
                          </div>
                        </td>
                      </>
                    )}

                    {tableMode === 'RETURNS' && (
                      <>
                        <td className={`mono ${mom >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                          {formatPct(mom)}
                        </td>
                        <td className={`mono ${ytd >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                          {formatPct(ytd)}
                        </td>
                        <td className={`mono ${yoy >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                          {formatPct(yoy)}
                        </td>
                        <td className={`mono ${fiveY !== null && fiveY >= 0 ? 'delta-up' : fiveY !== null ? 'delta-down' : 'text-muted'}`} style={{ textAlign: 'right' }}>
                          {fiveY === null ? 'N/A' : fiveY >= 1000 ? `+${(fiveY / 100).toFixed(1)}x` : formatPct(fiveY)}
                        </td>
                        <td className={`mono ${sinceStart >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                          {sinceStart >= 1000 ? `+${(sinceStart / 100).toFixed(1)}x` : formatPct(sinceStart)}
                        </td>
                        <td className={`mono ${ath && ath.drawdownPct > -2 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                          {ath ? (ath.drawdownPct > -0.2 ? 'ATH' : `${ath.drawdownPct.toFixed(1)}%`) : 'N/A'}
                        </td>
                      </>
                    )}

                    <td style={{ textAlign: 'center' }}>
                      <button
                        className={`ctrl-btn ${isCompared ? 'primary' : ''}`}
                        style={{ padding: '3px 6px' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleCompare(comp.def.id);
                        }}
                        title={isCompared ? 'Remove from Chart Terminal' : 'Add to Chart Terminal'}
                      >
                        {isCompared ? <Check size={11} /> : <Plus size={11} />}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
