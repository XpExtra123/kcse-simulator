import type { ComputedCompany, CompanyDefinition, MacroMonth } from '../types';
import { VENNSA_COMPANIES } from '../data/vennsaCompanies';
import { GLOBAL_COMPANIES } from '../data/globalCompanies';
import { GLOBAL_COMPANIES_EXPANDED } from '../data/globalCompaniesExpanded';
import {
  buildRawMacroSeries,
  dateToMonthIndex,
  TOTAL_MONTHS,
} from '../data/macro';

/**
 * Deterministic fast hash for repeatable market noise per company & month.
 */
function seededNoise(seed: number): number {
  let x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
  x = x - Math.floor(x);
  return x * 2 - 1; // [-1, 1]
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 100000;
}

/**
 * Global macro shock profile applied cleanly between anchors so crisis troughs
 * feel sharp and synchronized without distorting exact anchor dates (e.g. Dec 2024 Vennsa.md).
 */
function macroPulse(monthIndex: number): number {
  let pulse = 0;
  // 2001-09 9/11 shock
  pulse += -0.055 * Math.exp(-Math.pow((monthIndex - 20) / 1.4, 2));
  // 2008-10 Lehman panic
  pulse += -0.095 * Math.exp(-Math.pow((monthIndex - 105) / 2.2, 2));
  // 2011-08 US downgrade / Euro stress
  pulse += -0.045 * Math.exp(-Math.pow((monthIndex - 139) / 1.5, 2));
  // 2015-08 China devaluation flash dip
  pulse += -0.042 * Math.exp(-Math.pow((monthIndex - 187) / 1.4, 2));
  // 2018-12 Fed QT selloff
  pulse += -0.062 * Math.exp(-Math.pow((monthIndex - 227) / 1.4, 2));
  // 2020-03 COVID crash spike
  pulse += -0.11 * Math.exp(-Math.pow((monthIndex - 242) / 1.1, 2));
  // 2022-09 Rate-hike peak fear
  pulse += -0.055 * Math.exp(-Math.pow((monthIndex - 272) / 2.2, 2));
  // 2025-04 Tariff shock trough
  pulse += -0.068 * Math.exp(-Math.pow((monthIndex - 303) / 1.1, 2));
  return pulse;
}

const CANONICAL_VENNSA_2024_IDS = new Set([
  'vsc', 'prb', 'nbv', 'pmec', 'ais', 'tpcn', 'synt', 'gpha', 'tmve', 'kccg',
]);

function computeCompanySeries(def: CompanyDefinition): {
  startMonth: number;
  caps: (number | null)[];
  preHistory1999: number[];
} {
  const sortedAnchors = [...def.anchors]
    .map((a) => ({ idx: dateToMonthIndex(a.date), cap: a.cap }))
    .sort((a, b) => a.idx - b.idx);

  const startMonth = def.ipoDate
    ? dateToMonthIndex(def.ipoDate)
    : sortedAnchors[0].idx;

  const caps: (number | null)[] = new Array(TOTAL_MONTHS).fill(null);
  const seedBase = hashString(def.id);

  // Subtle deterministic closing-price variance (+/-0.45%) on non-canonical anchors so real-world
  // listings never display artificial round-integer ".00B" duplicates across rows.
  const jitterAnchor = (cap: number, idx: number): number => {
    if (idx === 299 && CANONICAL_VENNSA_2024_IDS.has(def.id)) return cap; // Exact Vennsa.md Dec 2024
    const micro = seededNoise(seedBase * 7 + idx * 3.17) * 0.0048;
    return Number(Math.max(0.2, cap * (1 + micro)).toFixed(2));
  };

  for (let i = startMonth; i < TOTAL_MONTHS; i++) {
    if (i <= sortedAnchors[0].idx) {
      caps[i] = jitterAnchor(sortedAnchors[0].cap, i);
      continue;
    }
    if (i >= sortedAnchors[sortedAnchors.length - 1].idx) {
      caps[i] = jitterAnchor(sortedAnchors[sortedAnchors.length - 1].cap, i);
      continue;
    }

    let seg = 0;
    for (let k = 0; k < sortedAnchors.length - 1; k++) {
      if (i >= sortedAnchors[k].idx && i <= sortedAnchors[k + 1].idx) {
        seg = k;
        break;
      }
    }

    const left = sortedAnchors[seg];
    const right = sortedAnchors[seg + 1];
    const span = right.idx - left.idx;
    const t = span === 0 ? 0 : (i - left.idx) / span;

    const lCap = jitterAnchor(left.cap, left.idx);
    const rCap = jitterAnchor(right.cap, right.idx);
    const logL = Math.log(Math.max(0.1, lCap));
    const logR = Math.log(Math.max(0.1, rCap));
    const smoothT = t * 0.72 + (t * t * (3 - 2 * t)) * 0.28;
    const baseLog = logL + (logR - logL) * smoothT;

    const bridge = Math.sin(Math.PI * t);
    const n1 = seededNoise(seedBase + i * 1.37);
    const n2 = seededNoise(seedBase * 3 + Math.floor(i / 2) * 2.11);
    const n3 = Math.sin(i * 0.43 + seedBase) * 0.5;
    const idioShock = (n1 * 0.45 + n2 * 0.35 + n3 * 0.2) * def.volatility * 1.45;
    const macroShock = macroPulse(i) * def.beta;

    const spanFactor = Math.min(1, span / 8);
    const totalLog = baseLog + bridge * spanFactor * (idioShock + macroShock);

    const val = Math.exp(totalLog);
    caps[i] = Number(Math.max(0.2, val).toFixed(2));
  }

  // Generate realistic 12-month trailing 1999 pre-history for companies already public in Jan 2000
  // so Jan 2000 displays real 1M/1Y returns and sparklines (never 0.0% or fake IPO tags).
  const preHistory1999: number[] = [];
  if (startMonth === 0 && caps[0] !== null) {
    const jan2000 = caps[0];
    // 1999 was a strong tech/telecom expansion (+35% to +65% tech/semi, +6% to +18% traditional)
    const isTech1999 =
      def.sector === 'Semiconductors & Hardware' ||
      def.sector === 'Software, Cloud & AI' ||
      def.sector === 'Telecom & Media';
    const annualGrowth1999 = isTech1999
      ? 0.28 + Math.abs(seededNoise(seedBase + 19)) * 0.38
      : 0.04 + seededNoise(seedBase + 29) * 0.14;
    const jan1999 = jan2000 / (1 + annualGrowth1999);
    for (let m = 0; m < 12; m++) {
      const frac = m / 12;
      const baseV = jan1999 * Math.pow(jan2000 / jan1999, frac);
      const wave = 1 + seededNoise(seedBase * 5 + m * 2.3) * def.volatility * 0.85 * Math.sin(Math.PI * frac);
      preHistory1999.push(Number(Math.max(0.2, baseV * wave).toFixed(2)));
    }
  }

  return { startMonth, caps, preHistory1999 };
}

export interface SimulationDataset {
  companies: ComputedCompany[];
  companyMap: Record<string, ComputedCompany>;
  macro: MacroMonth[];
  totalMonths: number;
}

let cachedDataset: SimulationDataset | null = null;

export function getSimulationDataset(): SimulationDataset {
  if (cachedDataset) return cachedDataset;

  const allDefs: CompanyDefinition[] = [
    ...VENNSA_COMPANIES,
    ...GLOBAL_COMPANIES,
    ...GLOBAL_COMPANIES_EXPANDED,
  ];

  const companies: ComputedCompany[] = allDefs.map((def) => {
    const { startMonth, caps, preHistory1999 } = computeCompanySeries(def);
    let peakCap = 0;
    let peakMonth = startMonth;
    for (let i = startMonth; i < TOTAL_MONTHS; i++) {
      const c = caps[i];
      if (c !== null && c > peakCap) {
        peakCap = c;
        peakMonth = i;
      }
    }
    return {
      def,
      startMonth,
      caps,
      preHistory1999,
      globalRanks: new Array(TOTAL_MONTHS).fill(null),
      vennsaRanks: new Array(TOTAL_MONTHS).fill(null),
      allTimePeakCap: peakCap,
      allTimePeakMonth: peakMonth,
      bestGlobalRank: 999,
      bestGlobalRankMonth: startMonth,
    };
  });

  // Precompute global & Vennsa rankings + market cap sums at every month
  const rawMacro = buildRawMacroSeries();
  const vennsaTotals: number[] = new Array(TOTAL_MONTHS).fill(0);
  const globalTotals: number[] = new Array(TOTAL_MONTHS).fill(0);

  for (let m = 0; m < TOTAL_MONTHS; m++) {
    const activeGlobal: { comp: ComputedCompany; cap: number }[] = [];
    const activeVennsa: { comp: ComputedCompany; cap: number }[] = [];

    for (const comp of companies) {
      const cap = comp.caps[m];
      if (cap !== null) {
        activeGlobal.push({ comp, cap });
        globalTotals[m] += cap;
        if (comp.def.origin === 'Vennsa') {
          activeVennsa.push({ comp, cap });
          vennsaTotals[m] += cap;
        }
      }
    }

    activeGlobal.sort((a, b) => b.cap - a.cap);
    activeGlobal.forEach((item, idx) => {
      const rank = idx + 1;
      item.comp.globalRanks[m] = rank;
      if (rank < item.comp.bestGlobalRank) {
        item.comp.bestGlobalRank = rank;
        item.comp.bestGlobalRankMonth = m;
      }
    });

    activeVennsa.sort((a, b) => b.cap - a.cap);
    activeVennsa.forEach((item, idx) => {
      item.comp.vennsaRanks[m] = idx + 1;
    });
  }

  // Chain-linked cap-weighted indices (handles IPO additions smoothly without artificial jumps!)
  const kcseIndexSeries: number[] = new Array(TOTAL_MONTHS).fill(1000);
  const globalIndexSeries: number[] = new Array(TOTAL_MONTHS).fill(1000);

  for (let m = 1; m < TOTAL_MONTHS; m++) {
    let vPrev = 0;
    let vCurr = 0;
    let gPrev = 0;
    let gCurr = 0;

    for (const comp of companies) {
      const prev = comp.caps[m - 1];
      const curr = comp.caps[m];
      if (prev !== null && curr !== null) {
        gPrev += prev;
        gCurr += curr;
        if (comp.def.origin === 'Vennsa') {
          vPrev += prev;
          vCurr += curr;
        }
      }
    }

    kcseIndexSeries[m] = vPrev > 0 ? kcseIndexSeries[m - 1] * (vCurr / vPrev) : kcseIndexSeries[m - 1];
    globalIndexSeries[m] = gPrev > 0 ? globalIndexSeries[m - 1] * (gCurr / gPrev) : globalIndexSeries[m - 1];
  }

  const macro: MacroMonth[] = rawMacro.map((r, m) => ({
    ...r,
    kcseIndex: Number(kcseIndexSeries[m].toFixed(2)),
    globalIndex: Number(globalIndexSeries[m].toFixed(2)),
    totalVennsaCapUsdB: Number(vennsaTotals[m].toFixed(2)),
    totalGlobalCapUsdB: Number(globalTotals[m].toFixed(2)),
  }));

  const companyMap: Record<string, ComputedCompany> = {};
  for (const c of companies) {
    companyMap[c.def.id] = c;
  }

  cachedDataset = {
    companies,
    companyMap,
    macro,
    totalMonths: TOTAL_MONTHS,
  };

  return cachedDataset;
}

export function getSharePriceUsd(comp: ComputedCompany, monthIndex: number): number | null {
  const cap = comp.caps[monthIndex];
  if (cap === null) return null;
  return cap / comp.def.sharesBillions;
}

export function formatCap(usdBillions: number, currency: 'USD' | 'VSD', usdToVsd: number): string {
  const val = currency === 'VSD' ? usdBillions * usdToVsd : usdBillions;
  const sym = currency === 'VSD' ? 'V$' : '$';
  if (val >= 1000) {
    return `${sym}${(val / 1000).toFixed(2)}T`;
  }
  if (val >= 100) {
    return `${sym}${val.toFixed(1)}B`;
  }
  return `${sym}${val.toFixed(2)}B`;
}

export function formatPrice(usdPrice: number, currency: 'USD' | 'VSD', usdToVsd: number): string {
  const val = currency === 'VSD' ? usdPrice * usdToVsd : usdPrice;
  const sym = currency === 'VSD' ? 'V$' : '$';
  if (val >= 1000) return `${sym}${val.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  return `${sym}${val.toFixed(2)}`;
}

export function formatPct(pct: number | null): string {
  if (pct === null || !Number.isFinite(pct)) return 'N/A';
  const sign = pct >= 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

export function getCapWithPreHistory(comp: ComputedCompany, monthIndex: number): number | null {
  if (monthIndex >= 0) return comp.caps[monthIndex] ?? null;
  const preIdx = 12 + monthIndex; // -1 -> 11 (Dec 1999), -12 -> 0 (Jan 1999)
  if (preIdx >= 0 && preIdx < comp.preHistory1999.length) {
    return comp.preHistory1999[preIdx];
  }
  return null;
}

export function get52WeekRange(comp: ComputedCompany, monthIndex: number): {
  low: number;
  high: number;
  posPct: number;
} | null {
  const curr = comp.caps[monthIndex];
  if (curr === null) return null;
  let low = curr;
  let high = curr;
  const from = comp.startMonth === 0 ? monthIndex - 11 : Math.max(comp.startMonth, monthIndex - 11);
  for (let m = from; m <= monthIndex; m++) {
    const v = getCapWithPreHistory(comp, m);
    if (v !== null) {
      if (v < low) low = v;
      if (v > high) high = v;
    }
  }
  const span = high - low;
  const posPct = span > 0.001 ? ((curr - low) / span) * 100 : 50;
  return {
    low: low / comp.def.sharesBillions,
    high: high / comp.def.sharesBillions,
    posPct: Math.max(0, Math.min(100, posPct)),
  };
}

export function getRunningAth(comp: ComputedCompany, monthIndex: number): {
  athCap: number;
  athMonth: number;
  drawdownPct: number;
} | null {
  const curr = comp.caps[monthIndex];
  if (curr === null) return null;
  let peak = curr;
  let peakM = monthIndex;
  for (let m = comp.startMonth; m <= monthIndex; m++) {
    const v = comp.caps[m];
    if (v !== null && v > peak) {
      peak = v;
      peakM = m;
    }
  }
  const drawdownPct = peak > 0 ? ((curr - peak) / peak) * 100 : 0;
  return { athCap: peak, athMonth: peakM, drawdownPct };
}

export function getReturnOverMonths(
  comp: ComputedCompany,
  monthIndex: number,
  lookbackMonths: number
): number | null {
  const curr = comp.caps[monthIndex];
  if (curr === null) return null;
  const prevIdx = monthIndex - lookbackMonths;
  if (prevIdx < 0 && comp.startMonth > 0) return null;
  if (prevIdx >= 0 && prevIdx < comp.startMonth) return null;
  const prev = getCapWithPreHistory(comp, prevIdx);
  if (!prev || prev <= 0) return null;
  return ((curr - prev) / prev) * 100;
}

export function getYtdReturn(comp: ComputedCompany, monthIndex: number): number | null {
  const curr = comp.caps[monthIndex];
  if (curr === null) return null;
  const yearStart = Math.floor(monthIndex / 12) * 12;
  const baseIdx = yearStart === 0 && comp.startMonth === 0 ? -1 : Math.max(comp.startMonth, yearStart - 1);
  const base = getCapWithPreHistory(comp, baseIdx);
  if (!base || base <= 0) return null;
  return ((curr - base) / base) * 100;
}

/** Realistic estimated valuation metrics (P/E, Revenue, Div Yield) consistent with sector & growth */
export function getEstimatedFundamentals(comp: ComputedCompany, monthIndex: number): {
  pe: number;
  revenueUsdB: number;
  divYield: number;
} {
  const cap = comp.caps[monthIndex] ?? 10;
  const sectorDefaultPe: Record<string, number> = {
    'Semiconductors & Hardware': 24.5,
    'Software, Cloud & AI': 31.0,
    'Energy & Nuclear': 13.8,
    'Finance & Banking': 12.4,
    'Defense & Aerospace': 20.5,
    'Biopharma & Healthcare': 22.0,
    'Industrials & Materials': 16.5,
    'Consumer & Retail': 23.0,
    'Telecom & Media': 15.2,
    'Shipping & Infrastructure': 12.8,
  };
  const sectorNetMargin: Record<string, number> = {
    'Semiconductors & Hardware': 0.24,
    'Software, Cloud & AI': 0.26,
    'Energy & Nuclear': 0.11,
    'Finance & Banking': 0.22,
    'Defense & Aerospace': 0.095,
    'Biopharma & Healthcare': 0.21,
    'Industrials & Materials': 0.085,
    'Consumer & Retail': 0.065,
    'Telecom & Media': 0.13,
    'Shipping & Infrastructure': 0.11,
  };
  const basePe = comp.def.basePe ?? sectorDefaultPe[comp.def.sector] ?? 18.0;
  const yoy = getReturnOverMonths(comp, monthIndex, 12) ?? 0;
  // Multiple expands modestly in bull expansions and compresses in drawdowns
  const pe = Math.max(6.5, Math.min(85, basePe * (1 + Math.max(-0.35, Math.min(0.65, yoy / 180)))));
  const netIncome = cap / pe;
  const margin = sectorNetMargin[comp.def.sector] ?? 0.12;
  const revenueUsdB = netIncome / margin;
  const divYield = comp.def.divYield ?? (comp.def.sector === 'Software, Cloud & AI' ? 0.4 : 1.9);
  return {
    pe: Number(pe.toFixed(1)),
    revenueUsdB: Number(revenueUsdB.toFixed(1)),
    divYield: Number(divYield.toFixed(1)),
  };
}

/** CompaniesMarketCap-style year-by-year closing market cap table up to monthIndex */
export function getAnnualHistory(
  comp: ComputedCompany,
  monthIndex: number
): { year: number; capUsdB: number; yoyPct: number | null; rank: number | null }[] {
  const startYear = 2000 + Math.floor(comp.startMonth / 12);
  const endYear = 2000 + Math.floor(monthIndex / 12);
  const rows: { year: number; capUsdB: number; yoyPct: number | null; rank: number | null }[] = [];

  for (let y = startYear; y <= endYear; y++) {
    const decIdx = Math.min(monthIndex, (y - 2000) * 12 + 11);
    const cap = comp.caps[decIdx];
    if (cap === null) continue;
    const prevCap = rows.length > 0 ? rows[rows.length - 1].capUsdB : null;
    const yoyPct = prevCap && prevCap > 0 ? ((cap - prevCap) / prevCap) * 100 : null;
    rows.push({
      year: y,
      capUsdB: cap,
      yoyPct,
      rank: comp.globalRanks[decIdx],
    });
  }
  return rows.reverse();
}
