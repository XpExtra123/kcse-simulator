import React, { useMemo, useState } from 'react';
import type { ComputedCompany, Currency, MacroMonth, MarketEvent, Sector } from '../types';
import type { LiveOverlayMeta } from '../engine/liveMarket';
import { formatCap, formatPct, getReturnOverMonths, getYtdReturn } from '../engine/simulation';
import { formatMonthLabel, formatVennsaDate, TOTAL_MONTHS } from '../data/macro';
import { UNLISTED_VENNSA_DEFENSE } from '../data/vennsaCompanies';
import { CompanyLogo, CountryFlag } from './FlagsAndLogos';

interface MarketsOverviewProps {
  companies: ComputedCompany[];
  monthIndex: number;
  macro: MacroMonth;
  prevMonthMacro: MacroMonth;
  prevYearMacro: MacroMonth;
  ytdBaseMacro: MacroMonth;
  currency: Currency;
  events: MarketEvent[];
  liveMeta: LiveOverlayMeta;
  onSelectCompany: (id: string) => void;
  onJumpMonth: (m: number) => void;
}

const SECTOR_INDICES: { code: string; name: string; sector: Sector }[] = [
  { code: 'KCSE-SEMI', name: 'KCSE Semiconductors & Hardware', sector: 'Semiconductors & Hardware' },
  { code: 'KCSE-DEF', name: 'KCSE Defense & Aerospace', sector: 'Defense & Aerospace' },
  { code: 'KCSE-ENG', name: 'KCSE Energy & Nuclear Utilities', sector: 'Energy & Nuclear' },
  { code: 'KCSE-FIN', name: 'KCSE Financials & Banking', sector: 'Finance & Banking' },
  { code: 'KCSE-BIO', name: 'KCSE Biopharma & Healthcare', sector: 'Biopharma & Healthcare' },
  { code: 'KCSE-LOG', name: 'KCSE Shipping & Infrastructure', sector: 'Shipping & Infrastructure' },
];

export const MarketsOverview: React.FC<MarketsOverviewProps> = ({
  companies,
  monthIndex,
  macro,
  prevMonthMacro,
  prevYearMacro,
  ytdBaseMacro,
  currency,
  events,
  liveMeta,
  onSelectCompany,
  onJumpMonth,
}) => {
  const isLive1D = monthIndex >= TOTAL_MONTHS - 1 && liveMeta.isLiveConnected;
  const [moversScope, setMoversScope] = useState<'ALL' | 'VENNSA'>('ALL');
  const [moversPeriod, setMoversPeriod] = useState<'1D' | '1M' | '1Y'>('1Y');

  // Compute benchmark + KCSE sector index rows
  const indexRows = useMemo(() => {
    const pct = (curr: number, prev: number) => (prev > 0 ? ((curr - prev) / prev) * 100 : 0);

    const kcseRow = {
      code: 'KCSE-15',
      name: 'KCSE-15 Vennsa Composite',
      level: macro.kcseIndex.toLocaleString('en-US', { maximumFractionDigits: 1 }),
      capStr: formatCap(macro.totalVennsaCapUsdB, currency, macro.usdToVsd),
      m1: pct(macro.kcseIndex, prevMonthMacro.kcseIndex),
      ytd: pct(macro.kcseIndex, ytdBaseMacro.kcseIndex),
      y1: pct(macro.kcseIndex, prevYearMacro.kcseIndex),
    };

    const globalRow = {
      code: 'KCSE-G100',
      name: 'KCSE Global 100 Benchmark',
      level: macro.globalIndex.toLocaleString('en-US', { maximumFractionDigits: 1 }),
      capStr: formatCap(macro.totalGlobalCapUsdB, currency, macro.usdToVsd),
      m1: pct(macro.globalIndex, prevMonthMacro.globalIndex),
      ytd: pct(macro.globalIndex, ytdBaseMacro.globalIndex),
      y1: pct(macro.globalIndex, prevYearMacro.globalIndex),
    };

    const m1Idx = Math.max(0, monthIndex - 1);
    const y1Idx = Math.max(0, monthIndex - 12);
    const ytdIdx = Math.max(0, Math.floor(monthIndex / 12) * 12 - 1);

    const sectorRows = SECTOR_INDICES.map((si) => {
      const members = companies.filter((c) => c.def.origin === 'Vennsa' && c.def.sector === si.sector);
      const sumAt = (idx: number) =>
        members.reduce((acc, c) => acc + (c.caps[idx] ?? 0), 0);
      const curr = sumAt(monthIndex);
      const m1Sum = sumAt(m1Idx);
      const ytdSum = sumAt(ytdIdx);
      const y1Sum = sumAt(y1Idx);
      const count = members.filter((c) => c.caps[monthIndex] !== null).length;
      return {
        code: si.code,
        name: si.name,
        level: `${count} ${count === 1 ? 'issue' : 'issues'}`,
        capStr: formatCap(curr, currency, macro.usdToVsd),
        m1: pct(curr, m1Sum),
        ytd: pct(curr, ytdSum),
        y1: pct(curr, y1Sum),
      };
    });

    return [kcseRow, globalRow, ...sectorRows];
  }, [companies, monthIndex, macro, prevMonthMacro, prevYearMacro, ytdBaseMacro, currency]);

  // Top Gainers & Top Losers
  const { gainers, losers } = useMemo(() => {
    const effectivePeriod = moversPeriod === '1D' && !isLive1D ? '1M' : moversPeriod;
    const lookback = effectivePeriod === '1Y' ? 12 : 1;
    const pool = companies
      .filter((c) => c.caps[monthIndex] !== null)
      .filter((c) => (moversScope === 'VENNSA' ? c.def.origin === 'Vennsa' : true))
      .map((c) => ({
        comp: c,
        cap: c.caps[monthIndex] ?? 0,
        chg:
          effectivePeriod === '1D'
            ? (liveMeta.dayChanges[c.def.id] ?? null)
            : getReturnOverMonths(c, monthIndex, lookback),
        ytd: getYtdReturn(c, monthIndex),
      }))
      .filter((x): x is { comp: ComputedCompany; cap: number; chg: number; ytd: number | null } => x.chg !== null);

    const sorted = [...pool].sort((a, b) => b.chg - a.chg);
    return {
      gainers: sorted.slice(0, 8),
      losers: sorted.slice(-8).reverse(),
    };
  }, [companies, monthIndex, moversScope, moversPeriod, isLive1D, liveMeta.dayChanges]);

  const visibleEvents = useMemo(
    () => events.filter((e) => e.monthIndex <= monthIndex).reverse(),
    [events, monthIndex]
  );

  return (
    <div className="chronicle-grid">
      {/* Left Column: Benchmark Indices Matrix + Top Gainers/Losers + Sovereign Macro */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Benchmark & Sector Indices Table (JPX / NYSE / Bloomberg style) */}
        <div className="data-panel">
          <div className="data-panel-header">
            <span className="data-panel-title">Benchmark &amp; KCSE Sector Indices ({formatMonthLabel(monthIndex)})</span>
            <span className="mono text-muted" style={{ fontSize: 11 }}>
              Closing Session {formatVennsaDate(monthIndex)}
            </span>
          </div>
          <div className="table-scroll">
            <table className="cmc-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Index Name</th>
                  <th style={{ textAlign: 'right' }}>Level / Count</th>
                  <th style={{ textAlign: 'right' }}>Agg. Cap ({currency})</th>
                  <th style={{ textAlign: 'right' }}>1M</th>
                  <th style={{ textAlign: 'right' }}>YTD</th>
                  <th style={{ textAlign: 'right' }}>1Y</th>
                </tr>
              </thead>
              <tbody>
                {indexRows.map((row, idx) => (
                  <tr key={row.code} className={idx === 0 ? 'vennsa-listing' : ''} style={{ cursor: 'default' }}>
                    <td className="mono" style={{ fontWeight: 700, color: idx === 0 ? 'var(--brand)' : 'var(--text-primary)' }}>
                      {row.code}
                    </td>
                    <td style={{ fontWeight: idx < 2 ? 600 : 400 }}>{row.name}</td>
                    <td className="mono text-muted" style={{ textAlign: 'right' }}>{row.level}</td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>{row.capStr}</td>
                    <td className={`mono ${row.m1 >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                      {formatPct(row.m1)}
                    </td>
                    <td className={`mono ${row.ytd >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                      {formatPct(row.ytd)}
                    </td>
                    <td className={`mono ${row.y1 >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                      {formatPct(row.y1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Gainers & Top Losers Side-by-Side (Yahoo Finance / Finviz / ASX style) */}
        <div className="data-panel">
          <div className="data-panel-header">
            <span className="data-panel-title">Market Movers: Top Gainers &amp; Losers</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <div className="ctrl-group">
                <button className={`ctrl-seg ${moversScope === 'ALL' ? 'active' : ''}`} onClick={() => setMoversScope('ALL')}>
                  All Listed
                </button>
                <button className={`ctrl-seg ${moversScope === 'VENNSA' ? 'active' : ''}`} onClick={() => setMoversScope('VENNSA')}>
                  KCSE Domestic
                </button>
              </div>
              <div className="ctrl-group">
                {isLive1D && (
                  <button className={`ctrl-seg mono ${moversPeriod === '1D' ? 'active' : ''}`} onClick={() => setMoversPeriod('1D')}>
                    Today
                  </button>
                )}
                <button className={`ctrl-seg mono ${moversPeriod === '1M' ? 'active' : ''}`} onClick={() => setMoversPeriod('1M')}>
                  1M
                </button>
                <button className={`ctrl-seg mono ${moversPeriod === '1Y' ? 'active' : ''}`} onClick={() => setMoversPeriod('1Y')}>
                  1Y
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
            {/* Top Gainers */}
            <div style={{ borderRight: '1px solid var(--border)' }}>
              <div style={{ padding: '7px 12px', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)', fontSize: 11, fontWeight: 700, color: 'var(--up)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Top Advancers ({moversPeriod})
              </div>
              <table className="cmc-table">
                <tbody>
                  {gainers.map(({ comp, cap, chg }) => (
                    <tr key={comp.def.id} onClick={() => onSelectCompany(comp.def.id)}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          <CompanyLogo id={comp.def.id} ticker={comp.def.ticker} origin={comp.def.origin} size={18} />
                          <strong className="mono">{comp.def.ticker}</strong>
                          <CountryFlag code={comp.def.countryCode} size={13} />
                        </div>
                      </td>
                      <td className="text-muted" style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 11.5 }}>
                        {comp.def.name}
                      </td>
                      <td className="mono" style={{ textAlign: 'right', fontSize: 11.5 }}>
                        {formatCap(cap, currency, macro.usdToVsd)}
                      </td>
                      <td className="mono delta-up" style={{ textAlign: 'right' }}>
                        {formatPct(chg)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Top Losers */}
            <div>
              <div style={{ padding: '7px 12px', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)', fontSize: 11, fontWeight: 700, color: 'var(--down)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Top Decliners ({moversPeriod})
              </div>
              <table className="cmc-table">
                <tbody>
                  {losers.map(({ comp, cap, chg }) => (
                    <tr key={comp.def.id} onClick={() => onSelectCompany(comp.def.id)}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          <CompanyLogo id={comp.def.id} ticker={comp.def.ticker} origin={comp.def.origin} size={18} />
                          <strong className="mono">{comp.def.ticker}</strong>
                          <CountryFlag code={comp.def.countryCode} size={13} />
                        </div>
                      </td>
                      <td className="text-muted" style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 11.5 }}>
                        {comp.def.name}
                      </td>
                      <td className="mono" style={{ textAlign: 'right', fontSize: 11.5 }}>
                        {formatCap(cap, currency, macro.usdToVsd)}
                      </td>
                      <td className={`mono ${chg >= 0 ? 'delta-up' : 'delta-down'}`} style={{ textAlign: 'right' }}>
                        {formatPct(chg)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sovereign Monetary & Fixed Income Monitor */}
        <div className="data-panel">
          <div className="data-panel-header">
            <span className="data-panel-title">Republic of Vennsa · Sovereign Rates, FX &amp; Macro</span>
            <span className="mono text-muted" style={{ fontSize: 11 }}>S&amp;P AA+ · Moody’s Aa1 · Fitch AA+</span>
          </div>
          <div style={{ padding: '10px 14px' }}>
            <div className="kv-grid">
              <div className="kv-row">
                <span className="kv-label">Nominal GDP (Annualized)</span>
                <span className="kv-val mono">${(macro.vennsaGdpUsdB / 1000).toFixed(3)}T USD</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">USD / VSD Spot Rate</span>
                <span className="kv-val mono">1 USD = {macro.usdToVsd.toFixed(3)} VSD</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">RBV Official Cash Rate</span>
                <span className="kv-val mono">{macro.rbvRate.toFixed(2)}%</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">10-Year VGB Sovereign Yield</span>
                <span className="kv-val mono">{macro.vgb10yYield.toFixed(2)}%</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Vennsa Headline CPI (YoY)</span>
                <span className="kv-val mono">{macro.vennsaCpi.toFixed(1)}% (Target 2.0%)</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">US Dollar Index (DXY) / Fed Funds</span>
                <span className="kv-val mono">{macro.dxy.toFixed(1)} · {macro.fedRate.toFixed(2)}%</span>
              </div>
              {isLive1D && liveMeta.liveMacroExtras && (
                <>
                  <div className="kv-row">
                    <span className="kv-label">Monetary Gold Reserves (415 t)</span>
                    <span className="kv-val mono">
                      ${liveMeta.liveMacroExtras.vennsaGoldReservesUsdB.toFixed(2)}B (${liveMeta.liveMacroExtras.goldUsdOz.toLocaleString('en-US', { maximumFractionDigits: 0 })}/oz)
                    </span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-label">Global Benchmarks (Today)</span>
                    <span className="kv-val mono">
                      US10Y {liveMeta.liveMacroExtras.us10y.toFixed(2)}% · WTI ${liveMeta.liveMacroExtras.wtiOilUsd.toFixed(1)} · SOX {formatPct(liveMeta.liveMacroExtras.soxDayPct)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Unlisted / Privately Held Vennsan Defense Contractors */}
        <div className="data-panel">
          <div className="data-panel-header">
            <span className="data-panel-title">Unlisted &amp; Privately Held Vennsan Defense Contractors</span>
            <span className="mono text-muted" style={{ fontSize: 11 }}>Non-Public Registry</span>
          </div>
          <div className="table-scroll">
            <table className="cmc-table">
              <thead>
                <tr>
                  <th>Contractor</th>
                  <th>HQ</th>
                  <th>Ownership / Status</th>
                  <th>Primary Defense Programs</th>
                </tr>
              </thead>
              <tbody>
                {UNLISTED_VENNSA_DEFENSE.map((firm) => (
                  <tr key={firm.name} style={{ cursor: 'default' }}>
                    <td style={{ fontWeight: 600 }}>{firm.name}</td>
                    <td className="text-muted" style={{ fontSize: 11.5 }}>{firm.hq}</td>
                    <td className="mono text-muted" style={{ fontSize: 11 }}>{firm.status}</td>
                    <td className="text-muted" style={{ fontSize: 11.5, whiteSpace: 'normal', lineHeight: 1.4 }}>{firm.focus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right Column: Kalon Financial Wire (Historical News & Market Notices) */}
      <div className="data-panel">
        <div className="data-panel-header">
          <span className="data-panel-title">Kalon Financial Wire · Market Notices</span>
          <span className="mono text-muted" style={{ fontSize: 11 }}>{visibleEvents.length} archived</span>
        </div>

        <div className="wire-list" style={{ maxHeight: 790 }}>
          {visibleEvents.map((ev, idx) => (
            <div
              key={ev.id}
              className={`wire-item ${idx === 0 ? 'latest' : ''}`}
              onClick={() => onJumpMonth(ev.monthIndex)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span className="mono text-muted" style={{ fontSize: 11, fontWeight: 600 }}>
                  {formatVennsaDate(ev.monthIndex)}
                </span>
                <span className={`wire-tag ${ev.category === 'crisis' ? 'crisis' : ev.category === 'energy' ? 'energy' : ''}`}>
                  {ev.category}
                </span>
              </div>

              <div style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.3 }}>{ev.title}</div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.45 }}>
                {ev.summary}
              </p>
              <p style={{ fontSize: 11.5, color: 'var(--text-primary)', marginTop: 5, lineHeight: 1.4 }}>
                <strong style={{ color: 'var(--brand)' }}>KCSE Impact:</strong> {ev.vennsaImpact}
              </p>

              {ev.featuredTickers.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                  {ev.featuredTickers.map((t) => {
                    const found = companies.find((c) => c.def.ticker === t);
                    return (
                      <button
                        key={t}
                        className="ctrl-btn mono"
                        style={{ padding: '1px 6px', fontSize: 10.5 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (found) onSelectCompany(found.def.id);
                        }}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
