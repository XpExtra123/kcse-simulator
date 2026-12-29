import React, { useMemo, useState } from 'react';
import type { ComputedCompany, Currency, Sector } from '../types';
import type { LiveOverlayMeta } from '../engine/liveMarket';
import { formatCap, formatPct, formatPrice, getSharePriceUsd, getReturnOverMonths, getYtdReturn } from '../engine/simulation';
import { TOTAL_MONTHS } from '../data/macro';
import { layoutSquarifiedTreemap } from '../engine/treemap';
import { CountryFlag } from './FlagsAndLogos';

interface SectorHeatmapProps {
  companies: ComputedCompany[];
  monthIndex: number;
  currency: Currency;
  usdToVsd: number;
  liveMeta: LiveOverlayMeta;
  onSelectCompany: (id: string) => void;
}

type ColorMetric = '1D' | '1M' | 'YTD' | '1Y';

function finvizColor(pct: number, metric: ColorMetric): string {
  const scale = metric === '1D' ? 0.1 : metric === '1M' ? 0.35 : metric === 'YTD' ? 0.75 : 1;
  const v = pct / scale;
  if (v >= 45) return '#1a7f46';
  if (v >= 22) return '#226c43';
  if (v >= 8) return '#28563f';
  if (v >= 1.5) return '#2e453b';
  if (v > -1.5) return '#383d47';
  if (v > -10) return '#5c2d33';
  if (v > -25) return '#7d242b';
  return '#a11f28';
}

export const SectorHeatmap: React.FC<SectorHeatmapProps> = ({
  companies,
  monthIndex,
  currency,
  usdToVsd,
  liveMeta,
  onSelectCompany,
}) => {
  const isLive1D = monthIndex >= TOTAL_MONTHS - 1 && liveMeta.isLiveConnected;
  const [scope, setScope] = useState<'ALL' | 'VENNSA'>('ALL');
  const [metric, setMetric] = useState<ColorMetric>('1Y');
  const [hovered, setHovered] = useState<{
    comp: ComputedCompany;
    cap: number;
    pct: number;
    yoy: number;
    mom: number;
  } | null>(null);

  const W = 1200;
  const H = 640;

  const sectorLayouts = useMemo(() => {
    const filtered = companies.filter((c) => {
      if (c.caps[monthIndex] === null) return false;
      if (scope === 'VENNSA' && c.def.origin !== 'Vennsa') return false;
      return true;
    });

    const map = new Map<
      Sector,
      {
        sector: Sector;
        totalCap: number;
        items: { comp: ComputedCompany; cap: number; pct: number; yoy: number; mom: number }[];
      }
    >();

    for (const c of filtered) {
      const cap = c.caps[monthIndex] ?? 0;
      const mom = getReturnOverMonths(c, monthIndex, 1) ?? 0;
      const yoy = getReturnOverMonths(c, monthIndex, 12) ?? 0;
      const ytd = getYtdReturn(c, monthIndex) ?? 0;
      const day = liveMeta.dayChanges[c.def.id] ?? 0;
      const effectiveMetric = metric === '1D' && !isLive1D ? '1M' : metric;
      const pct = effectiveMetric === '1D' ? day : effectiveMetric === '1M' ? mom : effectiveMetric === 'YTD' ? ytd : yoy;

      if (!map.has(c.def.sector)) {
        map.set(c.def.sector, { sector: c.def.sector, totalCap: 0, items: [] });
      }
      const g = map.get(c.def.sector)!;
      g.totalCap += cap;
      g.items.push({ comp: c, cap, pct, yoy, mom });
    }

    const sectorRects = layoutSquarifiedTreemap(
      Array.from(map.values()).map((g) => ({ value: g.totalCap, data: g })),
      0,
      0,
      W,
      H
    );

    return sectorRects.map((sr) => {
      const headerH = sr.h > 40 ? 18 : 0;
      const pad = 2;
      const children = layoutSquarifiedTreemap(
        sr.data.items.map((it) => ({ value: it.cap, data: it })),
        sr.x + pad,
        sr.y + headerH + pad,
        Math.max(0, sr.w - pad * 2),
        Math.max(0, sr.h - headerH - pad * 2)
      );
      return { ...sr, headerH, children };
    });
  }, [companies, monthIndex, scope, metric, isLive1D, liveMeta.dayChanges]);

  const effectiveMetric = metric === '1D' && !isLive1D ? '1M' : metric;
  const legendStops =
    effectiveMetric === '1D'
      ? ['-3%', '-1.5%', '0%', '+1.5%', '+3%+']
      : effectiveMetric === '1M'
      ? ['-12%', '-5%', '0%', '+5%', '+15%']
      : effectiveMetric === 'YTD'
      ? ['-25%', '-10%', '0%', '+10%', '+35%']
      : ['-35%', '-15%', '0%', '+15%', '+45%'];
  const legendColors = ['#a11f28', '#7d242b', '#383d47', '#28563f', '#1a7f46'];

  return (
    <div className="data-panel">
      <div className="data-panel-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <span className="data-panel-title">Market Map (Squarified Treemap)</span>
          <div className="ctrl-group">
            <button className={`ctrl-seg ${scope === 'ALL' ? 'active' : ''}`} onClick={() => setScope('ALL')}>
              Global + KCSE
            </button>
            <button className={`ctrl-seg ${scope === 'VENNSA' ? 'active' : ''}`} onClick={() => setScope('VENNSA')}>
              KCSE Domestic
            </button>
          </div>
          <div className="ctrl-group" title="Color by Performance Period">
            {(isLive1D ? (['1D', '1M', 'YTD', '1Y'] as ColorMetric[]) : (['1M', 'YTD', '1Y'] as ColorMetric[])).map((m) => (
              <button key={m} className={`ctrl-seg mono ${effectiveMetric === m ? 'active' : ''}`} onClick={() => setMetric(m)}>
                {m === '1D' ? 'Today' : m}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11 }}>
          <span className="text-muted">{metric} Change:</span>
          <div style={{ display: 'inline-flex', borderRadius: 2, overflow: 'hidden', border: '1px solid var(--border-strong)' }}>
            {legendStops.map((lbl, idx) => (
              <span
                key={lbl}
                className="mono"
                style={{ background: legendColors[idx], color: '#f1f5f9', padding: '2px 7px', fontSize: 10, fontWeight: 600 }}
              >
                {lbl}
              </span>
            ))}
          </div>
          <span className="text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 8, height: 8, background: '#38bdf8', display: 'inline-block' }} />
            KCSE
          </span>
        </div>
      </div>

      <div
        style={{
          minHeight: 34,
          padding: '6px 14px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 12,
        }}
      >
        {hovered ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CountryFlag code={hovered.comp.def.countryCode} size={16} />
              <strong className="mono">{hovered.comp.def.ticker}</strong>
              <span>{hovered.comp.def.name}</span>
              <span className="text-muted">· {hovered.comp.def.sector}</span>
            </div>
            <div className="mono" style={{ display: 'flex', gap: 16 }}>
              <span>Cap: <strong>{formatCap(hovered.cap, currency, usdToVsd)}</strong></span>
              <span>Price: <strong>{formatPrice(getSharePriceUsd(hovered.comp, monthIndex) ?? 0, currency, usdToVsd)}</strong></span>
              <span className={hovered.yoy >= 0 ? 'delta-up' : 'delta-down'}>1Y: {formatPct(hovered.yoy)}</span>
              <span className={hovered.mom >= 0 ? 'delta-up' : 'delta-down'}>1M: {formatPct(hovered.mom)}</span>
            </div>
          </>
        ) : (
          <span className="text-muted">
            Rectangle area is proportional to {currency} market capitalization. Hover any security for quote details or click to open its tearsheet.
          </span>
        )}
      </div>

      <div className="treemap-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
          {sectorLayouts.map((sec) => (
            <g key={sec.data.sector}>
              <rect
                x={sec.x + 0.5}
                y={sec.y + 0.5}
                width={Math.max(0, sec.w - 1)}
                height={Math.max(0, sec.h - 1)}
                fill="#1b1f29"
                stroke="#0d1016"
                strokeWidth="1.5"
              />
              {sec.headerH > 0 && sec.w > 75 && (
                <text
                  x={sec.x + 5}
                  y={sec.y + 13}
                  fill="#cbd5e1"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Sans, sans-serif"
                  letterSpacing="0.04em"
                >
                  {sec.data.sector.toUpperCase().slice(0, Math.floor(sec.w / 6.8))}
                </text>
              )}

              {sec.children.map((tile) => {
                const { comp, cap, pct } = tile.data;
                const isVennsa = comp.def.origin === 'Vennsa';
                const minDim = Math.min(tile.w, tile.h);
                const cx = tile.x + tile.w / 2;
                const cy = tile.y + tile.h / 2;
                const tickerSize = Math.max(8, Math.min(18, Math.floor(minDim / 4.2)));
                const showTicker = tile.w > 28 && tile.h > 16;
                const showPct = tile.w > 40 && tile.h > 30;
                const showCap = tile.w > 66 && tile.h > 50;

                return (
                  <g
                    key={comp.def.id}
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHovered(tile.data)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => onSelectCompany(comp.def.id)}
                  >
                    <rect
                      x={tile.x + 0.6}
                      y={tile.y + 0.6}
                      width={Math.max(0, tile.w - 1.2)}
                      height={Math.max(0, tile.h - 1.2)}
                      fill={finvizColor(pct, effectiveMetric)}
                      stroke={isVennsa ? '#38bdf8' : '#11141a'}
                      strokeWidth={isVennsa ? 1.4 : 0.8}
                    />

                    {isVennsa && tile.w > 24 && tile.h > 18 && (
                      <polygon
                        points={`${tile.x + 1.2},${tile.y + 1.2} ${tile.x + 9},${tile.y + 1.2} ${tile.x + 1.2},${tile.y + 9}`}
                        fill="#38bdf8"
                      />
                    )}

                    {showTicker && (
                      <text
                        x={cx}
                        y={showPct ? cy - 3 : cy + 3}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize={tickerSize}
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                        style={{ pointerEvents: 'none' }}
                      >
                        {comp.def.ticker.replace(/\..*$/, '')}
                      </text>
                    )}

                    {showPct && (
                      <text
                        x={cx}
                        y={cy + Math.max(9, tickerSize * 0.78)}
                        textAnchor="middle"
                        fill="rgba(255,255,255,0.88)"
                        fontSize={Math.max(8, Math.min(11.5, tickerSize - 3))}
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, monospace"
                        style={{ pointerEvents: 'none' }}
                      >
                        {formatPct(pct)}
                      </text>
                    )}

                    {showCap && (
                      <text
                        x={cx}
                        y={cy + Math.max(20, tickerSize * 1.5)}
                        textAnchor="middle"
                        fill="rgba(226,232,240,0.75)"
                        fontSize="9.5"
                        fontFamily="IBM Plex Mono, monospace"
                        style={{ pointerEvents: 'none' }}
                      >
                        {formatCap(cap, currency, usdToVsd)}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};
