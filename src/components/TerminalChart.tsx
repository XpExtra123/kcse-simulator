import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { ComputedCompany, Currency, MacroMonth, MarketEvent } from '../types';
import { formatCap, formatPct } from '../engine/simulation';
import { formatMonthLabel, formatVennsaDate, TOTAL_MONTHS } from '../data/macro';

interface TerminalChartProps {
  companies: ComputedCompany[];
  companyMap: Record<string, ComputedCompany>;
  macro: MacroMonth[];
  events: MarketEvent[];
  monthIndex: number;
  currency: Currency;
  comparedIds: string[];
  onSetComparedIds: (ids: string[]) => void;
  onSelectCompany: (id: string) => void;
}

const SERIES_COLORS = ['#0f5c8a', '#d97706', '#0d8a4e', '#c92a2a', '#6d28d9', '#475569'];

const PRESETS = [
  { label: 'Semiconductors: VSC · NVDA · TSM · Samsung · SK Hynix · INTC', ids: ['vsc', 'nvda', 'tsm', 'samsung', 'skhynix', 'intc'] },
  { label: '2000 Leaders vs 2026: GE · CSCO · NOK · MSFT · NBV · VSC', ids: ['ge', 'csco', 'nok', 'msft', 'nbv', 'vsc'] },
  { label: 'Nuclear & Grid Power: PMEC · GEV · CEG · 6501.T', ids: ['pmec', 'gev', 'ceg', 'hitachi'] },
  { label: 'KCSE Top 6 Domestic', ids: ['vsc', 'pmec', 'prb', 'nbv', 'ais', 'tpcn'] },
  { label: 'Defense Primes: AIS · VED · KEG · KS · LMT · RHM', ids: ['ais', 'ved', 'keg', 'ks', 'lmt', 'rhm'] },
];

type RangeOpt = '1Y' | '3Y' | '5Y' | '10Y' | 'MAX';

export const TerminalChart: React.FC<TerminalChartProps> = ({
  companies,
  companyMap,
  macro,
  events,
  monthIndex,
  currency,
  comparedIds,
  onSetComparedIds,
  onSelectCompany,
}) => {
  const [chartMode, setChartMode] = useState<'COMPANIES' | 'INDICES'>('COMPANIES');
  const [metricMode, setMetricMode] = useState<'CAP' | 'PCT'>('CAP');
  const [rangeOpt, setRangeOpt] = useState<RangeOpt>('MAX');
  const [logScale, setLogScale] = useState<boolean>(true);
  const [showFullHistory, setShowFullHistory] = useState<boolean>(false);
  const [hoverMonth, setHoverMonth] = useState<number | null>(null);
  const [addTickerId, setAddTickerId] = useState<string>('');

  const endMonth = showFullHistory ? TOTAL_MONTHS - 1 : Math.max(12, monthIndex);
  const startMonth = useMemo(() => {
    if (rangeOpt === '1Y') return Math.max(0, endMonth - 12);
    if (rangeOpt === '3Y') return Math.max(0, endMonth - 36);
    if (rangeOpt === '5Y') return Math.max(0, endMonth - 60);
    if (rangeOpt === '10Y') return Math.max(0, endMonth - 120);
    return 0;
  }, [rangeOpt, endMonth]);

  const activeMonth = hoverMonth !== null ? Math.max(startMonth, Math.min(hoverMonth, endMonth)) : Math.max(startMonth, Math.min(monthIndex, endMonth));
  const useLog = logScale && metricMode === 'CAP';

  const selectedCompanies = useMemo(
    () => comparedIds.map((id) => companyMap[id]).filter(Boolean),
    [comparedIds, companyMap]
  );

  const W = 1040;
  const H = 440;
  const padL = 16;
  const padR = 78;
  const padT = 18;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const getValueAt = (comp: ComputedCompany, m: number): number | null => {
    const raw = comp.caps[m];
    if (raw === null) return null;
    const val = currency === 'VSD' ? raw * macro[m].usdToVsd : raw;
    if (metricMode === 'CAP') return val;
    const baseMonth = Math.max(startMonth, comp.startMonth);
    const baseRaw = comp.caps[baseMonth];
    if (!baseRaw || baseRaw <= 0) return null;
    const baseVal = currency === 'VSD' ? baseRaw * macro[baseMonth].usdToVsd : baseRaw;
    return ((val - baseVal) / baseVal) * 100;
  };

  const { minVal, maxVal, yTicks } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;

    if (chartMode === 'COMPANIES') {
      for (const comp of selectedCompanies) {
        for (let m = startMonth; m <= endMonth; m++) {
          const v = getValueAt(comp, m);
          if (v !== null) {
            if (v < min) min = v;
            if (v > max) max = v;
          }
        }
      }
      if (!Number.isFinite(min) || !Number.isFinite(max)) {
        min = 0;
        max = 100;
      }
      if (metricMode === 'PCT') {
        const pad = Math.max(10, (max - min) * 0.12);
        const lo = Math.min(-10, min - pad);
        const hi = Math.max(10, max + pad);
        const ticks: number[] = [];
        for (let i = 0; i <= 5; i++) ticks.push(lo + ((hi - lo) / 5) * i);
        return { minVal: lo, maxVal: hi, yTicks: ticks };
      }
      const lo = useLog ? Math.max(1, min * 0.78) : 0;
      const hi = max * 1.12;
      const ticks: number[] = [];
      if (useLog) {
        const candidates = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
        for (const c of candidates) if (c >= lo * 0.9 && c <= hi * 1.05) ticks.push(c);
      } else {
        for (let i = 0; i <= 5; i++) ticks.push((hi / 5) * i);
      }
      return { minVal: lo, maxVal: hi, yTicks: ticks };
    } else {
      const kBase = macro[startMonth].kcseIndex;
      const gBase = macro[startMonth].globalIndex;
      for (let m = startMonth; m <= endMonth; m++) {
        const a = metricMode === 'PCT' ? ((macro[m].kcseIndex - kBase) / kBase) * 100 : macro[m].kcseIndex;
        const b = metricMode === 'PCT' ? ((macro[m].globalIndex - gBase) / gBase) * 100 : macro[m].globalIndex;
        min = Math.min(min, a, b);
        max = Math.max(max, a, b);
      }
      const lo = useLog ? Math.max(200, min * 0.85) : Math.min(0, min * 1.1);
      const hi = max * 1.1;
      const ticks: number[] = [];
      for (let i = 0; i <= 5; i++) ticks.push(lo + ((hi - lo) / 5) * i);
      return { minVal: lo, maxVal: hi, yTicks: ticks };
    }
  }, [chartMode, metricMode, selectedCompanies, startMonth, endMonth, currency, macro, useLog]);

  const xOf = (m: number) => padL + ((m - startMonth) / Math.max(1, endMonth - startMonth)) * plotW;
  const yOf = (val: number) => {
    if (useLog) {
      const lMin = Math.log10(Math.max(0.5, minVal));
      const lMax = Math.log10(Math.max(1, maxVal));
      const lVal = Math.log10(Math.max(0.5, val));
      const norm = (lVal - lMin) / Math.max(0.001, lMax - lMin);
      return padT + plotH - norm * plotH;
    }
    const norm = (val - minVal) / Math.max(0.001, maxVal - minVal);
    return padT + plotH - norm * plotH;
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const norm = (relX - padL) / plotW;
    if (norm < 0 || norm > 1) {
      setHoverMonth(null);
      return;
    }
    setHoverMonth(Math.round(startMonth + norm * (endMonth - startMonth)));
  };

  const formatYLabel = (v: number) => {
    if (metricMode === 'PCT') return `${v >= 0 ? '+' : ''}${Math.round(v)}%`;
    if (chartMode === 'INDICES') return Math.round(v).toLocaleString();
    const sym = currency === 'VSD' ? 'V$' : '$';
    if (v >= 1000) return `${sym}${(v / 1000).toFixed(v >= 2000 ? 0 : 1)}T`;
    return `${sym}${Math.round(v)}B`;
  };

  const yearTicks = useMemo(() => {
    const res: { m: number; label: string }[] = [];
    const minYear = 2000 + Math.ceil(startMonth / 12);
    const maxYear = 2000 + Math.floor(endMonth / 12);
    const step = maxYear - minYear > 16 ? 2 : 1;
    for (let y = minYear; y <= maxYear; y += step) {
      const m = (y - 2000) * 12;
      if (m >= startMonth && m <= endMonth) res.push({ m, label: String(y) });
    }
    return res;
  }, [startMonth, endMonth]);

  const majorEventsInRange = useMemo(
    () => events.filter((e) => e.severity === 'major' && e.monthIndex >= startMonth && e.monthIndex <= endMonth),
    [events, startMonth, endMonth]
  );

  const nearestEvent = useMemo(() => {
    for (const ev of events) {
      if (Math.abs(ev.monthIndex - activeMonth) <= 2) return ev;
    }
    return null;
  }, [events, activeMonth]);

  const kBase = macro[startMonth].kcseIndex;
  const gBase = macro[startMonth].globalIndex;

  return (
    <div className="data-panel">
      <div className="data-panel-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <span className="data-panel-title">Historical Chart Terminal</span>
          <div className="ctrl-group">
            <button className={`ctrl-seg ${chartMode === 'COMPANIES' ? 'active' : ''}`} onClick={() => setChartMode('COMPANIES')}>
              Equities
            </button>
            <button className={`ctrl-seg ${chartMode === 'INDICES' ? 'active' : ''}`} onClick={() => setChartMode('INDICES')}>
              KCSE-15 vs Global 100
            </button>
          </div>
          <div className="ctrl-group">
            <button className={`ctrl-seg ${metricMode === 'CAP' ? 'active' : ''}`} onClick={() => setMetricMode('CAP')}>
              {chartMode === 'INDICES' ? 'Index Level' : 'Market Cap'}
            </button>
            <button className={`ctrl-seg ${metricMode === 'PCT' ? 'active' : ''}`} onClick={() => setMetricMode('PCT')}>
              % Return
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <div className="ctrl-group" title="Chart Window">
            {(['1Y', '3Y', '5Y', '10Y', 'MAX'] as RangeOpt[]).map((r) => (
              <button key={r} className={`ctrl-seg mono ${rangeOpt === r ? 'active' : ''}`} onClick={() => setRangeOpt(r)}>
                {r}
              </button>
            ))}
          </div>

          {metricMode === 'CAP' && (
            <div className="ctrl-group">
              <button className={`ctrl-seg ${!logScale ? 'active' : ''}`} onClick={() => setLogScale(false)}>
                Linear
              </button>
              <button className={`ctrl-seg ${logScale ? 'active' : ''}`} onClick={() => setLogScale(true)}>
                Log
              </button>
            </div>
          )}

          <div className="ctrl-group">
            <button className={`ctrl-seg ${!showFullHistory ? 'active' : ''}`} onClick={() => setShowFullHistory(false)}>
              To Session
            </button>
            <button className={`ctrl-seg ${showFullHistory ? 'active' : ''}`} onClick={() => setShowFullHistory(true)}>
              Through Dec 2026
            </button>
          </div>
        </div>
      </div>

      {chartMode === 'COMPANIES' && (
        <div
          style={{
            padding: '9px 14px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <span className="text-muted" style={{ fontSize: 11, fontWeight: 600 }}>BASKETS:</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                className="filter-tab"
                style={{ border: '1px solid var(--border)', fontSize: 11.5 }}
                onClick={() => onSetComparedIds(p.ids)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            {selectedCompanies.map((c, idx) => {
              const color = SERIES_COLORS[idx % SERIES_COLORS.length];
              const currVal = getValueAt(c, activeMonth);
              return (
                <div
                  key={c.def.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '3px 8px',
                    borderRadius: 2,
                    border: '1px solid var(--border)',
                    borderLeft: `3px solid ${color}`,
                    background: 'var(--bg-subtle)',
                    fontSize: 12,
                  }}
                >
                  <button
                    className="mono"
                    style={{ background: 'none', border: 'none', color: 'var(--text-primary)', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => onSelectCompany(c.def.id)}
                  >
                    {c.def.ticker}
                  </button>
                  <span className="mono text-muted" style={{ fontSize: 11.5 }}>
                    {currVal === null
                      ? 'Pre-IPO'
                      : metricMode === 'PCT'
                      ? formatPct(currVal)
                      : formatCap(c.caps[activeMonth] ?? 0, currency, macro[activeMonth].usdToVsd)}
                  </span>
                  {selectedCompanies.length > 1 && (
                    <button
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}
                      onClick={() => onSetComparedIds(comparedIds.filter((id) => id !== c.def.id))}
                    >
                      <X size={11} />
                    </button>
                  )}
                </div>
              );
            })}

            {selectedCompanies.length < 6 && (
              <select
                className="select-flat"
                value={addTickerId}
                onChange={(e) => {
                  const id = e.target.value;
                  if (id && !comparedIds.includes(id)) onSetComparedIds([...comparedIds, id]);
                  setAddTickerId('');
                }}
              >
                <option value="">+ Add ticker...</option>
                {companies
                  .filter((c) => !comparedIds.includes(c.def.id))
                  .map((c) => (
                    <option key={c.def.id} value={c.def.id}>
                      {c.def.ticker} | {c.def.name} ({c.def.countryCode})
                    </option>
                  ))}
              </select>
            )}
          </div>
        </div>
      )}

      {chartMode === 'INDICES' && (
        <div
          style={{
            padding: '9px 14px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-surface)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 18,
            fontSize: 12,
          }}
        >
          <span className="mono">
            <span style={{ display: 'inline-block', width: 10, height: 3, background: '#0f5c8a', marginRight: 6, verticalAlign: 'middle' }} />
            <strong>KCSE-15 Composite:</strong>{' '}
            {metricMode === 'PCT'
              ? formatPct(((macro[activeMonth].kcseIndex - kBase) / kBase) * 100)
              : macro[activeMonth].kcseIndex.toLocaleString('en-US', { maximumFractionDigits: 1 })}
          </span>
          <span className="mono">
            <span style={{ display: 'inline-block', width: 10, height: 3, background: '#6c7788', marginRight: 6, verticalAlign: 'middle' }} />
            <strong>KCSE Global 100:</strong>{' '}
            {metricMode === 'PCT'
              ? formatPct(((macro[activeMonth].globalIndex - gBase) / gBase) * 100)
              : macro[activeMonth].globalIndex.toLocaleString('en-US', { maximumFractionDigits: 1 })}
          </span>
          <span className="mono text-muted">
            Session {formatVennsaDate(activeMonth)} · Vennsa Cap/GDP:{' '}
            <strong>{((macro[activeMonth].totalVennsaCapUsdB / macro[activeMonth].vennsaGdpUsdB) * 100).toFixed(1)}%</strong>
          </span>
        </div>
      )}

      <div style={{ background: 'var(--chart-bg)', padding: '8px 6px 4px' }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{ width: '100%', height: 'auto', display: 'block', cursor: 'crosshair' }}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverMonth(null)}
        >
          {yTicks.map((tv, i) => {
            const y = yOf(tv);
            return (
              <g key={i}>
                <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="var(--chart-grid)" strokeWidth="1" />
                <text x={W - padR + 8} y={y + 3.5} textAnchor="start" fill="var(--chart-axis)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                  {formatYLabel(tv)}
                </text>
              </g>
            );
          })}

          {/* 0% reference baseline in % Return mode */}
          {metricMode === 'PCT' && minVal < 0 && maxVal > 0 && (
            <line x1={padL} x2={W - padR} y1={yOf(0)} y2={yOf(0)} stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="4,3" />
          )}

          <line x1={W - padR} x2={W - padR} y1={padT} y2={H - padB} stroke="var(--border)" strokeWidth="1" />
          <line x1={padL} x2={W - padR} y1={H - padB} y2={H - padB} stroke="var(--border)" strokeWidth="1" />

          {yearTicks.map((yt) => {
            const x = xOf(yt.m);
            return (
              <g key={yt.label}>
                <line x1={x} x2={x} y1={padT} y2={H - padB} stroke="var(--chart-grid)" strokeWidth="1" />
                <text x={x} y={H - padB + 16} textAnchor="middle" fill="var(--chart-axis)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                  {yt.label}
                </text>
              </g>
            );
          })}

          {chartMode === 'COMPANIES' ? (
            selectedCompanies.map((comp, idx) => {
              const color = SERIES_COLORS[idx % SERIES_COLORS.length];
              const pts: string[] = [];
              let dotVal: number | null = null;
              for (let m = Math.max(startMonth, comp.startMonth); m <= endMonth; m++) {
                const val = getValueAt(comp, m);
                if (val !== null) {
                  pts.push(`${xOf(m).toFixed(1)},${yOf(val).toFixed(1)}`);
                  if (m === activeMonth) dotVal = val;
                }
              }
              if (pts.length < 2) return null;
              return (
                <g key={comp.def.id}>
                  <polyline fill="none" stroke={color} strokeWidth={comp.def.origin === 'Vennsa' ? 2.2 : 1.7} strokeLinejoin="round" points={pts.join(' ')} />
                  {dotVal !== null && <circle cx={xOf(activeMonth)} cy={yOf(dotVal)} r="3.2" fill={color} />}
                </g>
              );
            })
          ) : (
            <>
              <polyline
                fill="none"
                stroke="#6c7788"
                strokeWidth="1.8"
                points={macro
                  .slice(startMonth, endMonth + 1)
                  .map((m) => {
                    const v = metricMode === 'PCT' ? ((m.globalIndex - gBase) / gBase) * 100 : m.globalIndex;
                    return `${xOf(m.monthIndex).toFixed(1)},${yOf(v).toFixed(1)}`;
                  })
                  .join(' ')}
              />
              <polyline
                fill="none"
                stroke="#0f5c8a"
                strokeWidth="2.4"
                points={macro
                  .slice(startMonth, endMonth + 1)
                  .map((m) => {
                    const v = metricMode === 'PCT' ? ((m.kcseIndex - kBase) / kBase) * 100 : m.kcseIndex;
                    return `${xOf(m.monthIndex).toFixed(1)},${yOf(v).toFixed(1)}`;
                  })
                  .join(' ')}
              />
            </>
          )}

          {majorEventsInRange.map((ev) => {
            const x = xOf(ev.monthIndex);
            const fill = ev.category === 'crisis' ? '#c92a2a' : ev.category === 'vennsa' ? '#0f5c8a' : '#6c7788';
            return (
              <g key={ev.id}>
                <line x1={x} x2={x} y1={padT} y2={H - padB} stroke={fill} strokeOpacity="0.16" strokeDasharray="2,3" />
                <circle cx={x} cy={H - padB - 10} r="7" fill="var(--bg-surface)" stroke={fill} strokeWidth="1.2">
                  <title>{`${formatMonthLabel(ev.monthIndex)}: ${ev.title}`}</title>
                </circle>
                <text x={x} y={H - padB - 6.8} textAnchor="middle" fill={fill} fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace" style={{ pointerEvents: 'none' }}>
                  {ev.category === 'crisis' ? '!' : 'E'}
                </text>
              </g>
            );
          })}

          <line x1={xOf(activeMonth)} x2={xOf(activeMonth)} y1={padT} y2={H - padB} stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="3,3" />
          <rect x={Math.min(W - padR - 78, Math.max(padL, xOf(activeMonth) - 39))} y={H - padB + 2} width="78" height="18" rx="2" fill="var(--brand)" />
          <text
            x={Math.min(W - padR - 39, Math.max(padL + 39, xOf(activeMonth)))}
            y={H - padB + 14.5}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="10"
            fontWeight="600"
            fontFamily="IBM Plex Mono, monospace"
          >
            {formatMonthLabel(activeMonth)}
          </text>
        </svg>
      </div>

      <div
        style={{
          padding: '7px 14px',
          borderTop: '1px solid var(--border)',
          background: 'var(--bg-subtle)',
          fontSize: 11.5,
          color: 'var(--text-secondary)',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <span>
          {nearestEvent ? (
            <>
              <strong className="mono" style={{ color: 'var(--text-primary)' }}>[{formatMonthLabel(nearestEvent.monthIndex)}]</strong>{' '}
              <strong>{nearestEvent.title}:</strong> {nearestEvent.vennsaImpact}
            </>
          ) : (
            'Move cursor across chart to inspect monthly closing valuations or toggle % Return to compare relative performance.'
          )}
        </span>
        <span className="mono text-muted" style={{ flexShrink: 0 }}>
          {metricMode === 'PCT' ? 'INDEXED % RETURN' : useLog ? 'LOGARITHMIC' : 'LINEAR'} · {currency}
        </span>
      </div>
    </div>
  );
};
