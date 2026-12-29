import type { SimulationDataset } from './simulation';
import { TOTAL_MONTHS } from '../data/macro';

export interface LiveEquityQuote {
  symbol: string;
  priceUsd: number;
  prevCloseUsd: number;
  dayChangePct: number;
  currency: string;
  marketTime: number;
}

export interface LiveMarketPayload {
  fetchedAt: string;
  source: 'yahoo-finance-live';
  quoteCount: number;
  fx: {
    dxy: number;
    dxyDayPct: number;
    us10y: number;
    goldUsdOz: number;
    wtiOilUsd: number;
    oilDayPct: number;
    soxDayPct: number;
    spxDayPct: number;
    usdToVsd: number;
    usdToVsdDayPct: number;
    vgb10yYield: number;
    vennsaGoldReservesUsdB: number;
  };
  quotes: Record<string, LiveEquityQuote>;
}

export interface PeerWeight {
  ticker: string;
  weight: number;
}

/**
 * Explicit real-world quantitative peer factor baskets for all 28 Vennsan corporations,
 * grounded directly in each company's real-world partners and Pacific/OECD peers from Vennsa.md.
 */
export const VENNSA_PEER_BASKETS: Record<string, PeerWeight[]> = {
  vsc: [
    { ticker: 'TSM', weight: 0.35 },
    { ticker: '005930.KS', weight: 0.35 },
    { ticker: '000660.KS', weight: 0.20 },
    { ticker: 'AAPL', weight: 0.10 },
  ],
  prb: [
    { ticker: 'CSL.AX', weight: 0.30 },
    { ticker: 'ROG.SW', weight: 0.30 },
    { ticker: 'LLY', weight: 0.20 },
    { ticker: 'AZN', weight: 0.20 },
  ],
  nbv: [
    { ticker: 'CBA.AX', weight: 0.35 },
    { ticker: 'D05.SI', weight: 0.25 },
    { ticker: 'JPM', weight: 0.25 },
    { ticker: 'MUFG', weight: 0.15 },
  ],
  pmec: [
    { ticker: '6501.T', weight: 0.30 },
    { ticker: 'GEV', weight: 0.25 },
    { ticker: 'ENR.DE', weight: 0.25 },
    { ticker: 'CEG', weight: 0.20 },
  ],
  ais: [
    { ticker: 'AIR.PA', weight: 0.35 },
    { ticker: 'LMT', weight: 0.25 },
    { ticker: 'BA.L', weight: 0.20 },
    { ticker: '7011.T', weight: 0.20 },
  ],
  tpcn: [
    { ticker: 'MAERSK-B.CO', weight: 0.45 },
    { ticker: '9101.T', weight: 0.30 },
    { ticker: 'UNP', weight: 0.25 },
  ],
  synt: [
    { ticker: '4063.T', weight: 0.35 },
    { ticker: 'LIN', weight: 0.30 },
    { ticker: 'DD', weight: 0.20 },
    { ticker: 'AI.PA', weight: 0.15 },
  ],
  gpha: [
    { ticker: 'MRK', weight: 0.35 },
    { ticker: 'ABBV', weight: 0.35 },
    { ticker: 'GSK', weight: 0.30 },
  ],
  tmve: [
    { ticker: 'TMUS', weight: 0.50 },
    { ticker: 'Z74.SI', weight: 0.25 },
    { ticker: 'DTE.DE', weight: 0.25 },
  ],
  kccg: [
    { ticker: 'CAT', weight: 0.35 },
    { ticker: 'SU.PA', weight: 0.35 },
    { ticker: 'ABBN.SW', weight: 0.30 },
  ],
  keg: [
    { ticker: 'SAF.PA', weight: 0.35 },
    { ticker: 'RR.L', weight: 0.35 },
    { ticker: '300750.SZ', weight: 0.30 },
  ],
  ved: [
    { ticker: '012450.KS', weight: 0.35 },
    { ticker: 'RHM.DE', weight: 0.30 },
    { ticker: 'GD', weight: 0.20 },
    { ticker: '6301.T', weight: 0.15 },
  ],
  ks: [
    { ticker: 'HII', weight: 0.40 },
    { ticker: '7011.T', weight: 0.35 },
    { ticker: 'BA.L', weight: 0.25 },
  ],
  sira: [
    { ticker: 'SAAB-B.ST', weight: 0.35 },
    { ticker: 'HO.PA', weight: 0.35 },
    { ticker: 'LHX', weight: 0.30 },
  ],
  cog: [
    { ticker: 'PLTR', weight: 0.45 },
    { ticker: 'LHX', weight: 0.30 },
    { ticker: 'HO.PA', weight: 0.25 },
  ],
  ssd: [
    { ticker: 'RTX', weight: 0.40 },
    { ticker: 'NOC', weight: 0.35 },
    { ticker: 'LDO.MI', weight: 0.25 },
  ],
  hnr: [
    { ticker: 'LHX', weight: 0.40 },
    { ticker: 'LMT', weight: 0.35 },
    { ticker: 'RTX', weight: 0.25 },
  ],
  vrpl: [
    { ticker: 'LMT', weight: 0.40 },
    { ticker: 'RTX', weight: 0.35 },
    { ticker: 'SAAB-B.ST', weight: 0.25 },
  ],
  hms: [
    { ticker: 'HO.PA', weight: 0.40 },
    { ticker: 'BA.L', weight: 0.35 },
    { ticker: 'GD', weight: 0.25 },
  ],
  msys: [
    { ticker: 'SONY', weight: 0.35 },
    { ticker: 'LDO.MI', weight: 0.35 },
    { ticker: 'HON', weight: 0.30 },
  ],
  ptc: [
    { ticker: 'TLS.AX', weight: 0.45 },
    { ticker: '9432.T', weight: 0.30 },
    { ticker: 'VOD', weight: 0.25 },
  ],
  kds: [
    { ticker: 'ACN', weight: 0.35 },
    { ticker: 'IBM', weight: 0.35 },
    { ticker: 'TCS.NS', weight: 0.30 },
  ],
  srg: [
    { ticker: 'WOW.AX', weight: 0.45 },
    { ticker: 'KR', weight: 0.30 },
    { ticker: 'TSCO.L', weight: 0.25 },
  ],
  amc: [
    { ticker: '005380.KS', weight: 0.40 },
    { ticker: '7270.T', weight: 0.35 },
    { ticker: 'TM', weight: 0.25 },
  ],
  mpf: [
    { ticker: 'MQG.AX', weight: 0.40 },
    { ticker: 'GS', weight: 0.30 },
    { ticker: 'BCS', weight: 0.30 },
  ],
  fgpf: [
    { ticker: 'ADM', weight: 0.40 },
    { ticker: 'BG', weight: 0.30 },
    { ticker: 'NESN.SW', weight: 0.30 },
  ],
  pim: [
    { ticker: '7974.T', weight: 0.35 },
    { ticker: 'UMG.AS', weight: 0.35 },
    { ticker: 'EA', weight: 0.30 },
  ],
  pva: [
    { ticker: 'C6L.SI', weight: 0.40 },
    { ticker: 'QAN.AX', weight: 0.35 },
    { ticker: '9202.T', weight: 0.25 },
  ],
  vhg: [
    { ticker: 'LVS', weight: 0.45 },
    { ticker: 'WYNN', weight: 0.30 },
    { ticker: 'MAR', weight: 0.25 },
  ],
};

export interface LiveOverlayMeta {
  isLiveConnected: boolean;
  fetchedAt: string | null;
  liveQuotesCount: number;
  dayChanges: Record<string, number>;
  liveMacroExtras: {
    goldUsdOz: number;
    wtiOilUsd: number;
    us10y: number;
    soxDayPct: number;
    spxDayPct: number;
    vennsaGoldReservesUsdB: number;
    usdToVsdDayPct: number;
  } | null;
}

// Smooth 8-month taper weights (May 2026 .. Dec 2026) so live market caps blend organically
// into the historical 3Y sparkline with ZERO artificial vertical cliffs while keeping Dec 2024 untouched.
const TAPER_WEIGHTS = [0.06, 0.14, 0.25, 0.39, 0.55, 0.72, 0.88, 1.0];

function applySmoothLiveTaper(
  caps: (number | null)[],
  startMonth: number,
  lastIdx: number,
  liveRatio: number
) {
  const n = TAPER_WEIGHTS.length;
  for (let k = 0; k < n; k++) {
    const m = lastIdx - (n - 1 - k);
    if (m < startMonth || m <= 299) continue; // Never alter Dec 2024 or earlier
    const orig = caps[m];
    if (orig === null) continue;
    // Log-space smooth blend between 1.0 and liveRatio
    const blendedMult = Math.pow(Math.max(0.25, liveRatio), TAPER_WEIGHTS[k]);
    caps[m] = Number(Math.max(0.5, orig * blendedMult).toFixed(2));
  }
}

export function applyLiveMarketOverlay(
  base: SimulationDataset,
  payload: LiveMarketPayload
): { dataset: SimulationDataset; liveMeta: LiveOverlayMeta } {
  const lastIdx = TOTAL_MONTHS - 1;
  const dayChanges: Record<string, number> = {};

  const tickerLiveRatio: Record<string, number> = {};
  const tickerDayPct: Record<string, number> = {};

  const nextCompanies = base.companies.map((c) => ({
    ...c,
    caps: [...c.caps],
    globalRanks: [...c.globalRanks],
    vennsaRanks: [...c.vennsaRanks],
  }));

  // 1. Apply live Yahoo Finance prices to all Global real-world companies with smooth 8-month sparkline taper
  for (const comp of nextCompanies) {
    if (comp.def.origin !== 'Global') continue;
    const baseCap = comp.caps[lastIdx];
    const q = payload.quotes[comp.def.ticker];
    if (baseCap === null || !q) continue;

    const rawLiveCap = q.priceUsd * comp.def.sharesBillions;
    const rawRatio = rawLiveCap / Math.max(0.1, baseCap);
    // Accept exact live cap within reasonable non-split bounds; otherwise smoothly apply daily delta
    const finalRatio =
      rawRatio >= 0.32 && rawRatio <= 3.0 ? rawRatio : 1 + q.dayChangePct / 100;

    applySmoothLiveTaper(comp.caps, comp.startMonth, lastIdx, finalRatio);
    tickerLiveRatio[comp.def.ticker] = finalRatio;
    tickerDayPct[comp.def.ticker] = q.dayChangePct;
    dayChanges[comp.def.id] = q.dayChangePct;
  }

  // 2. Live FX adjustment factor for Vennsan companies
  const baseUsdToVsd = base.macro[lastIdx].usdToVsd;
  const liveUsdToVsd = payload.fx.usdToVsd;
  const fxBoostRatio = baseUsdToVsd / Math.max(0.5, liveUsdToVsd);

  // 3. Reprice all 28 Vennsan companies live from their quantitative real-world peer baskets + live VSD FX
  for (const comp of nextCompanies) {
    if (comp.def.origin !== 'Vennsa') continue;
    const baseCap = comp.caps[lastIdx];
    if (baseCap === null) continue;

    const basket = VENNSA_PEER_BASKETS[comp.def.id] ?? [];
    let weightedRatioSum = 0;
    let weightedDaySum = 0;
    let totalWeight = 0;

    for (const peer of basket) {
      const r = tickerLiveRatio[peer.ticker];
      const d = tickerDayPct[peer.ticker];
      if (typeof r === 'number' && Number.isFinite(r)) {
        weightedRatioSum += r * peer.weight;
        weightedDaySum += (d ?? 0) * peer.weight;
        totalWeight += peer.weight;
      }
    }

    const peerLevelRatio = totalWeight > 0 ? weightedRatioSum / totalWeight : 1;
    const blendedPeerRatio = 1 + (peerLevelRatio - 1) * 0.72;
    const blendedFxRatio = 1 + (fxBoostRatio - 1) * 0.55;
    const totalRatio = Math.max(0.55, Math.min(1.65, blendedPeerRatio * blendedFxRatio));

    applySmoothLiveTaper(comp.caps, comp.startMonth, lastIdx, totalRatio);

    const peerDayPct = totalWeight > 0 ? weightedDaySum / totalWeight : payload.fx.spxDayPct;
    const liveDayPct = Number((peerDayPct - 0.55 * payload.fx.usdToVsdDayPct).toFixed(2));
    dayChanges[comp.def.id] = liveDayPct;
  }

  // 4. Recompute global & Vennsa rankings across the tapered 8-month window
  const nextMacro = [...base.macro];
  const windowStart = Math.max(300, lastIdx - TAPER_WEIGHTS.length + 1);

  for (let m = windowStart; m <= lastIdx; m++) {
    const activeGlobal: { comp: (typeof nextCompanies)[number]; cap: number }[] = [];
    const activeVennsa: { comp: (typeof nextCompanies)[number]; cap: number }[] = [];
    let totalGlobalCap = 0;
    let totalVennsaCap = 0;

    for (const comp of nextCompanies) {
      const cap = comp.caps[m];
      if (cap === null) continue;
      totalGlobalCap += cap;
      activeGlobal.push({ comp, cap });
      if (comp.def.origin === 'Vennsa') {
        totalVennsaCap += cap;
        activeVennsa.push({ comp, cap });
      }
      if (cap > comp.allTimePeakCap) {
        comp.allTimePeakCap = cap;
        comp.allTimePeakMonth = m;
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

    // Chain-link index values smoothly across updated months
    let vPrev = 0, vCurr = 0, gPrev = 0, gCurr = 0;
    for (const comp of nextCompanies) {
      const p = comp.caps[m - 1];
      const c = comp.caps[m];
      if (p !== null && c !== null) {
        gPrev += p;
        gCurr += c;
        if (comp.def.origin === 'Vennsa') {
          vPrev += p;
          vCurr += c;
        }
      }
    }
    const prevMac = nextMacro[m - 1];
    nextMacro[m] = {
      ...nextMacro[m],
      kcseIndex: Number((prevMac.kcseIndex * (vCurr / Math.max(1, vPrev))).toFixed(2)),
      globalIndex: Number((prevMac.globalIndex * (gCurr / Math.max(1, gPrev))).toFixed(2)),
      totalVennsaCapUsdB: Number(totalVennsaCap.toFixed(2)),
      totalGlobalCapUsdB: Number(totalGlobalCap.toFixed(2)),
    };
  }

  // 5. Apply live FX, VGB 10Y, DXY, and Vennsa GDP Nowcast to final live slot
  const vscBaseCap = base.companyMap['vsc']?.caps[lastIdx] ?? 1142;
  const vscLiveCap = nextCompanies.find((c) => c.def.id === 'vsc')?.caps[lastIdx] ?? vscBaseCap;
  const exportMomentumAdj = 1 + Math.max(-0.04, Math.min(0.06, ((vscLiveCap / vscBaseCap) - 1) * 0.14));
  const liveVennsaGdp = Number(
    (base.macro[lastIdx].vennsaGdpUsdB * (1 + (fxBoostRatio - 1) * 0.65) * exportMomentumAdj).toFixed(1)
  );

  nextMacro[lastIdx] = {
    ...nextMacro[lastIdx],
    vennsaGdpUsdB: liveVennsaGdp,
    usdToVsd: payload.fx.usdToVsd,
    dxy: payload.fx.dxy,
    vgb10yYield: payload.fx.vgb10yYield,
  };

  const nextCompanyMap: Record<string, (typeof nextCompanies)[number]> = {};
  for (const c of nextCompanies) nextCompanyMap[c.def.id] = c;

  return {
    dataset: {
      companies: nextCompanies,
      companyMap: nextCompanyMap,
      macro: nextMacro,
      totalMonths: base.totalMonths,
    },
    liveMeta: {
      isLiveConnected: true,
      fetchedAt: payload.fetchedAt,
      liveQuotesCount: payload.quoteCount,
      dayChanges,
      liveMacroExtras: {
        goldUsdOz: payload.fx.goldUsdOz,
        wtiOilUsd: payload.fx.wtiOilUsd,
        us10y: payload.fx.us10y,
        soxDayPct: payload.fx.soxDayPct,
        spxDayPct: payload.fx.spxDayPct,
        vennsaGoldReservesUsdB: payload.fx.vennsaGoldReservesUsdB,
        usdToVsdDayPct: payload.fx.usdToVsdDayPct,
      },
    },
  };
}
