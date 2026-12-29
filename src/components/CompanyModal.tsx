import React, { useMemo, useState } from 'react';
import { X, Plus, Check, Star } from 'lucide-react';
import type { ComputedCompany, Currency, MacroMonth } from '../types';
import { VENNSA_PEER_BASKETS, type LiveOverlayMeta } from '../engine/liveMarket';
import {
  formatCap,
  formatPct,
  formatPrice,
  getSharePriceUsd,
  get52WeekRange,
  getRunningAth,
  getEstimatedFundamentals,
  getAnnualHistory,
  getReturnOverMonths,
} from '../engine/simulation';
import { formatMonthLabel, formatVennsaDate, getExchangeCode, TOTAL_MONTHS } from '../data/macro';
import { CompanyLogo, CountryFlag } from './FlagsAndLogos';

interface CompanyModalProps {
  company: ComputedCompany;
  allCompanies: ComputedCompany[];
  monthIndex: number;
  macro: MacroMonth[];
  currency: Currency;
  isCompared: boolean;
  isWatched: boolean;
  liveMeta: LiveOverlayMeta;
  onToggleCompare: (id: string) => void;
  onToggleWatchlist: (id: string) => void;
  onSelectCompany: (id: string) => void;
  onClose: () => void;
}

export const CompanyModal: React.FC<CompanyModalProps> = ({
  company,
  allCompanies,
  monthIndex,
  macro,
  currency,
  isCompared,
  isWatched,
  liveMeta,
  onToggleCompare,
  onToggleWatchlist,
  onSelectCompany,
  onClose,
}) => {
  const [revealFuture, setRevealFuture] = useState(false);
  const isLive1D = monthIndex >= TOTAL_MONTHS - 1 && liveMeta.isLiveConnected;
  const liveDayPct = isLive1D ? liveMeta.dayChanges[company.def.id] : undefined;
  const peerBasket = company.def.origin === 'Vennsa' ? VENNSA_PEER_BASKETS[company.def.id] ?? [] : [];

  const currMacro = macro[monthIndex];
  const cap = company.caps[monthIndex];
  const priceUsd = getSharePriceUsd(company, monthIndex);
  const isVennsa = company.def.origin === 'Vennsa';
  const exch = getExchangeCode(company.def.countryCode, company.def.ticker);
  const globalRank = company.globalRanks[monthIndex];
  const vennsaRank = company.vennsaRanks[monthIndex];

  const mom = getReturnOverMonths(company, monthIndex, 1);
  const yoy = getReturnOverMonths(company, monthIndex, 12);
  const startCap = company.caps[company.startMonth];
  const sinceStart = cap !== null && startCap ? ((cap - startCap) / startCap) * 100 : null;
  const range52 = get52WeekRange(company, monthIndex);
  const runningAth = getRunningAth(company, monthIndex);
  const fund = getEstimatedFundamentals(company, monthIndex);

  const annualHistory = useMemo(
    () => getAnnualHistory(company, monthIndex),
    [company, monthIndex]
  );

  // Top 4 same-sector peers at the current monthIndex
  const sectorPeers = useMemo(() => {
    return allCompanies
      .filter(
        (c) =>
          c.def.id !== company.def.id &&
          c.def.sector === company.def.sector &&
          c.caps[monthIndex] !== null
      )
      .sort((a, b) => (b.caps[monthIndex] ?? 0) - (a.caps[monthIndex] ?? 0))
      .slice(0, 4);
  }, [allCompanies, company, monthIndex]);

  // History Chart
  const endIdx = revealFuture ? TOTAL_MONTHS - 1 : Math.max(company.startMonth + 1, monthIndex);
  const series: { m: number; val: number }[] = [];
  for (let m = company.startMonth; m <= endIdx; m++) {
    const c = company.caps[m];
    if (c !== null) {
      series.push({ m, val: currency === 'VSD' ? c * macro[m].usdToVsd : c });
    }
  }

  const maxV = Math.max(1, ...series.map((s) => s.val));
  const minV = Math.min(...series.map((s) => s.val), maxV * 0.9);
  const W = 580;
  const H = 175;
  const padL = 8;
  const padR = 64;
  const padT = 12;
  const padB = 24;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (m: number) => {
    const span = Math.max(1, endIdx - company.startMonth);
    return padL + ((m - company.startMonth) / span) * plotW;
  };
  const yOf = (v: number) => {
    const range = Math.max(0.1, maxV - minV * 0.85);
    return padT + plotH - ((v - minV * 0.85) / range) * plotH;
  };

  const linePts = series.map((s) => `${xOf(s.m).toFixed(1)},${yOf(s.val).toFixed(1)}`).join(' ');
  const areaPts =
    series.length > 1
      ? `${xOf(series[0].m).toFixed(1)},${padT + plotH} ${linePts} ${xOf(series[series.length - 1].m).toFixed(1)},${padT + plotH}`
      : '';
  const lineColor = series.length > 1 && series[series.length - 1].val >= series[0].val ? 'var(--up)' : 'var(--down)';

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="tearsheet" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="tearsheet-head">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <CompanyLogo id={company.def.id} ticker={company.def.ticker} origin={company.def.origin} size={36} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5 }}>
                <span className="mono" style={{ fontWeight: 700, color: 'var(--brand)' }}>
                  {exch}: {company.def.ticker}
                </span>
                <span className="text-muted">·</span>
                <CountryFlag code={company.def.countryCode} size={15} />
                <span className="text-muted">{company.def.countryName}</span>
                <span className="text-muted">·</span>
                <span className="text-muted">{company.def.sector}</span>
              </div>
              <h2 className="serif" style={{ fontSize: 21, fontWeight: 700, marginTop: 2 }}>
                {company.def.name}
              </h2>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                {company.def.hq} · Est. {company.def.founded}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="ctrl-btn"
              onClick={() => onToggleWatchlist(company.def.id)}
              title={isWatched ? 'Remove from Watchlist' : 'Add to Watchlist'}
            >
              <Star size={12} fill={isWatched ? '#d97706' : 'none'} color={isWatched ? '#d97706' : 'currentColor'} />
              {isWatched ? 'Watched' : 'Watch'}
            </button>
            <button
              className={`ctrl-btn ${isCompared ? 'primary' : ''}`}
              onClick={() => onToggleCompare(company.def.id)}
            >
              {isCompared ? <Check size={12} /> : <Plus size={12} />}
              {isCompared ? 'Charted' : 'Compare'}
            </button>
            <button className="ctrl-btn" onClick={onClose} aria-label="Close Tearsheet">
              <X size={14} />
            </button>
          </div>
        </div>

        <div className="tearsheet-body">
          {/* Quote Strip */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 12,
              paddingBottom: 12,
              borderBottom: '1px solid var(--border)',
            }}
          >
            <div>
              <div className="text-muted" style={{ fontSize: 10.5, letterSpacing: '0.04em' }}>
                MARKET CAPITALIZATION · SESSION {formatVennsaDate(monthIndex)}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 2 }}>
                <span className="mono" style={{ fontSize: 26, fontWeight: 700 }}>
                  {cap !== null ? formatCap(cap, currency, currMacro.usdToVsd) : 'Pre-IPO'}
                </span>
                {typeof liveDayPct === 'number' && (
                  <span className={`mono ${liveDayPct >= 0 ? 'delta-up' : 'delta-down'}`} style={{ fontSize: 13 }}>
                    {liveDayPct >= 0 ? '▲' : '▼'} {Math.abs(liveDayPct).toFixed(2)}% (Today)
                  </span>
                )}
                {mom !== null && (
                  <span className={`mono ${mom >= 0 ? 'delta-up' : 'delta-down'}`} style={{ fontSize: 12.5 }}>
                    {mom >= 0 ? '▲' : '▼'} {Math.abs(mom).toFixed(1)}% (1M)
                  </span>
                )}
                {yoy !== null && (
                  <span className={`mono ${yoy >= 0 ? 'delta-up' : 'delta-down'}`} style={{ fontSize: 12.5 }}>
                    {formatPct(yoy)} (1Y)
                  </span>
                )}
              </div>
            </div>

            {priceUsd !== null && (
              <div style={{ textAlign: 'right' }}>
                <div className="text-muted" style={{ fontSize: 10.5 }}>INDICATIVE PRICE</div>
                <div className="mono" style={{ fontSize: 19, fontWeight: 700, marginTop: 2 }}>
                  {formatPrice(priceUsd, currency, currMacro.usdToVsd)}
                </div>
              </div>
            )}
          </div>

          {/* 52-Week Range Bar */}
          {range52 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 11.5 }}>
              <span className="text-muted" style={{ flexShrink: 0 }}>52W Range:</span>
              <span className="mono">{formatPrice(range52.low, currency, currMacro.usdToVsd)}</span>
              <div style={{ flex: 1, position: 'relative', height: 5, background: 'var(--border)', borderRadius: 2 }}>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${range52.posPct}%`, background: 'var(--brand)', borderRadius: 2 }} />
                <div style={{ position: 'absolute', left: `${range52.posPct}%`, top: -3, width: 3, height: 11, background: 'var(--text-primary)', transform: 'translateX(-50%)' }} />
              </div>
              <span className="mono">{formatPrice(range52.high, currency, currMacro.usdToVsd)}</span>
            </div>
          )}

          {/* Right-Axis Chart */}
          <div className="data-panel">
            <div className="data-panel-header" style={{ padding: '7px 12px' }}>
              <span style={{ fontSize: 12, fontWeight: 700 }}>
                Market Cap History ({currency})
                {sinceStart !== null && (
                  <span className={`mono ${sinceStart >= 0 ? 'delta-up' : 'delta-down'}`} style={{ marginLeft: 8, fontSize: 11.5 }}>
                    {formatPct(sinceStart)} since {formatMonthLabel(company.startMonth)}
                  </span>
                )}
              </span>
              <button
                className={`ctrl-btn ${revealFuture ? 'primary' : ''}`}
                style={{ padding: '2px 8px', fontSize: 11 }}
                onClick={() => setRevealFuture(!revealFuture)}
              >
                {revealFuture ? 'Full 2000–2026' : 'Show Full 2000–2026'}
              </button>
            </div>

            <div style={{ background: 'var(--chart-bg)', padding: '6px 6px 2px' }}>
              {series.length >= 2 ? (
                <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
                  <line x1={padL} x2={W - padR} y1={padT} y2={padT} stroke="var(--chart-grid)" />
                  <line x1={padL} x2={W - padR} y1={padT + plotH / 2} y2={padT + plotH / 2} stroke="var(--chart-grid)" />
                  <line x1={padL} x2={W - padR} y1={padT + plotH} y2={padT + plotH} stroke="var(--border)" />
                  <line x1={W - padR} x2={W - padR} y1={padT} y2={padT + plotH} stroke="var(--border)" />

                  <polygon points={areaPts} fill={lineColor} fillOpacity="0.1" />
                  <polyline fill="none" stroke={lineColor} strokeWidth="2" points={linePts} />

                  {monthIndex >= company.startMonth && (
                    <line x1={xOf(monthIndex)} x2={xOf(monthIndex)} y1={padT} y2={padT + plotH} stroke="var(--brand)" strokeDasharray="3,3" />
                  )}

                  <text x={W - padR + 6} y={padT + 8} fill="var(--chart-axis)" fontSize="10" className="mono">
                    {formatCap(maxV / (currency === 'VSD' ? currMacro.usdToVsd : 1), currency, currMacro.usdToVsd)}
                  </text>
                  <text x={W - padR + 6} y={padT + plotH} fill="var(--chart-axis)" fontSize="10" className="mono">
                    {formatCap((minV * 0.85) / (currency === 'VSD' ? currMacro.usdToVsd : 1), currency, currMacro.usdToVsd)}
                  </text>
                  <text x={padL} y={H - 5} fill="var(--chart-axis)" fontSize="10" className="mono">
                    {formatMonthLabel(company.startMonth)}
                  </text>
                  <text x={W - padR} y={H - 5} textAnchor="end" fill="var(--chart-axis)" fontSize="10" className="mono">
                    {formatMonthLabel(endIdx)}
                  </text>
                </svg>
              ) : (
                <div className="text-muted" style={{ padding: 24, textAlign: 'center', fontSize: 12 }}>
                  Security not yet listed on {formatMonthLabel(monthIndex)} (IPO: {formatMonthLabel(company.startMonth)}).
                </div>
              )}
            </div>
          </div>

          {/* Key Statistics (Yahoo / FT Dotted Key-Value Table) */}
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
              Key Statistics &amp; Valuation
            </div>
            <div className="kv-grid">
              <div className="kv-row">
                <span className="kv-label">Market Cap (USD)</span>
                <span className="kv-val mono">{cap !== null ? formatCap(cap, 'USD', currMacro.usdToVsd) : '—'}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Market Cap (VSD)</span>
                <span className="kv-val mono">{cap !== null ? formatCap(cap, 'VSD', currMacro.usdToVsd) : '—'}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Est. Annual Revenue</span>
                <span className="kv-val mono">{cap !== null ? formatCap(fund.revenueUsdB, currency, currMacro.usdToVsd) : '—'}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Fwd P/E · Div Yield</span>
                <span className="kv-val mono">{cap !== null ? `${fund.pe.toFixed(1)}× · ${fund.divYield.toFixed(1)}%` : '—'}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Global Cap Rank</span>
                <span className="kv-val mono">#{globalRank ?? '—'} (Peak #{company.bestGlobalRank})</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">{isVennsa ? 'KCSE Domestic Rank' : 'Primary Exchange'}</span>
                <span className="kv-val mono">{isVennsa ? `#${vennsaRank ?? '—'} (KCSE)` : exch}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Peak Cap to Date</span>
                <span className="kv-val mono">
                  {runningAth
                    ? `${formatCap(runningAth.athCap, currency, macro[runningAth.athMonth].usdToVsd)} (${formatMonthLabel(runningAth.athMonth)})`
                    : '—'}
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Distance from ATH</span>
                <span className={`kv-val mono ${runningAth && runningAth.drawdownPct > -2 ? 'delta-up' : 'delta-down'}`}>
                  {runningAth ? (runningAth.drawdownPct > -0.2 ? 'At All-Time High' : `${runningAth.drawdownPct.toFixed(1)}%`) : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Issuer Profile */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 5 }}>
              Issuer Profile &amp; Market History
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{company.def.description}</p>
            <p style={{ fontSize: 12.5, color: 'var(--text-primary)', lineHeight: 1.55, marginTop: 7 }}>
              <strong>Historical Record:</strong> {company.def.arcSummary}
            </p>
            <div style={{ marginTop: 7, fontSize: 11.5, color: 'var(--text-muted)' }}>
              <strong>Principal Segments:</strong> {company.def.keyProducts.join(' · ')}
            </div>
            {peerBasket.length > 0 && (
              <div
                style={{
                  marginTop: 10,
                  padding: '8px 10px',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  borderLeft: '3px solid var(--brand)',
                  fontSize: 11.5,
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--brand)', marginBottom: 3 }}>
                  Live Real-World Market Linkage (Peer Factor Basket + USD/VSD FX)
                </div>
                <div className="mono" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, color: 'var(--text-secondary)' }}>
                  {peerBasket.map((pb) => {
                    const peerComp = allCompanies.find((c) => c.def.ticker === pb.ticker);
                    const pDay = peerComp ? liveMeta.dayChanges[peerComp.def.id] : undefined;
                    return (
                      <span key={pb.ticker}>
                        <strong style={{ color: 'var(--text-primary)' }}>{pb.ticker}</strong> ({Math.round(pb.weight * 100)}%)
                        {typeof pDay === 'number' && (
                          <span className={pDay >= 0 ? 'delta-up' : 'delta-down'} style={{ marginLeft: 3 }}>
                            {formatPct(pDay)}
                          </span>
                        )}
                      </span>
                    );
                  })}
                  <span>· USD/VSD FX</span>
                </div>
              </div>
            )}
          </div>

          {/* Same-Sector Peers Comparison */}
          {sectorPeers.length > 0 && (
            <div className="data-panel">
              <div className="data-panel-header" style={{ padding: '7px 12px' }}>
                <span style={{ fontSize: 12, fontWeight: 700 }}>Sector Peers ({company.def.sector})</span>
              </div>
              <table className="cmc-table">
                <tbody>
                  {sectorPeers.map((peer) => {
                    const pCap = peer.caps[monthIndex] ?? 0;
                    const pYoy = getReturnOverMonths(peer, monthIndex, 12);
                    return (
                      <tr key={peer.def.id} onClick={() => onSelectCompany(peer.def.id)}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <CompanyLogo id={peer.def.id} ticker={peer.def.ticker} origin={peer.def.origin} size={18} />
                            <strong className="mono">{peer.def.ticker}</strong>
                            <span>{peer.def.name}</span>
                          </div>
                        </td>
                        <td>
                          <CountryFlag code={peer.def.countryCode} size={14} />
                        </td>
                        <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                          {formatCap(pCap, currency, currMacro.usdToVsd)}
                        </td>
                        <td className={`mono ${pYoy !== null && pYoy >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                          {formatPct(pYoy)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* CompaniesMarketCap-Style Year-by-Year Annual Market Cap History Table */}
          {annualHistory.length > 0 && (
            <div className="data-panel">
              <div className="data-panel-header" style={{ padding: '7px 12px' }}>
                <span style={{ fontSize: 12, fontWeight: 700 }}>
                  Annual Market Capitalization History ({annualHistory[annualHistory.length - 1].year}–{annualHistory[0].year})
                </span>
              </div>
              <div style={{ maxHeight: 240, overflowY: 'auto' }}>
                <table className="cmc-table">
                  <thead>
                    <tr>
                      <th>Year</th>
                      <th style={{ textAlign: 'right' }}>Year-End Market Cap ({currency})</th>
                      <th style={{ textAlign: 'right' }}>Annual Change</th>
                      <th style={{ textAlign: 'right' }}>Global Rank</th>
                    </tr>
                  </thead>
                  <tbody>
                    {annualHistory.map((row) => (
                      <tr key={row.year} style={{ cursor: 'default' }}>
                        <td className="mono" style={{ fontWeight: 600 }}>{row.year}</td>
                        <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                          {formatCap(row.capUsdB, currency, currMacro.usdToVsd)}
                        </td>
                        <td className={`mono ${row.yoyPct !== null && row.yoyPct >= 0 ? 'delta-up' : row.yoyPct !== null ? 'delta-down' : 'text-muted'}`} style={{ textAlign: 'right' }}>
                          {formatPct(row.yoyPct)}
                        </td>
                        <td className="mono text-muted" style={{ textAlign: 'right' }}>
                          {row.rank ? `#${row.rank}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
