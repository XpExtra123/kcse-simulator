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
  /** Optional sign (-1 for inverse oil sensitivity on airlines/shipping) */
  inverse?: boolean;
}

/**
 * Explicit real-world quantitative peer factor baskets for every Vennsan corporation.
 * As real-world markets move, Vennsa's KCSE issuers reprice live in lockstep with
 * their exact global industry peers and live USD/VSD FX movements.
 */
export const VENNSA_PEER_BASKETS: Record<string, PeerWeight[]> = {
  vsc: [
    { ticker: 'TSM', weight: 0.35 },
    { ticker: '005930.KS', weight: 0.35 },
    { ticker: '000660.KS', weight: 0.20 },
    { ticker: 'AAPL', weight: 0.10 },
  ],
  prb: [
    { ticker: 'ROG.SW', weight: 0.35 },
    { ticker: 'LLY', weight: 0.25 },
    { ticker: 'AZN', weight: 0.25 },
    { ticker: 'JNJ', weight: 0.15 },
  ],
  nbv: [
    { ticker: 'JPM', weight: 0.40 },
    { ticker: 'HSBC', weight: 0.30 },
    { ticker: 'BAC', weight: 0.15 },
    { ticker: 'ALV.DE', weight: 0.15 },
  ],
  pmec: [
    { ticker: 'GEV', weight: 0.35 },
    { ticker: 'CEG', weight: 0.30 },
    { ticker: 'SIE.DE', weight: 0.25 },
    { ticker: 'CAT', weight: 0.10 },
  ],
  ais: [
    { ticker: 'AIR.PA', weight: 0.35 },
    { ticker: 'LMT', weight: 0.30 },
    { ticker: 'RTX', weight: 0.20 },
    { ticker: 'BA', weight: 0.15 },
  ],
  tpcn: [
    { ticker: 'MAERSK-B.CO', weight: 0.65 },
    { ticker: 'CAT', weight: 0.20 },
    { ticker: 'BHP', weight: 0.15 },
  ],
  synt: [
    { ticker: 'LIN', weight: 0.45 },
    { ticker: 'AMAT', weight: 0.30 },
    { ticker: 'TSM', weight: 0.25 },
  ],
  gpha: [
    { ticker: 'MRK', weight: 0.35 },
    { ticker: 'ABBV', weight: 0.35 },
    { ticker: 'PFE', weight: 0.30 },
  ],
  tmve: [
    { ticker: 'TMUS', weight: 0.70 },
    { ticker: 'T', weight: 0.30 },
  ],
  kccg: [
    { ticker: 'CAT', weight: 0.40 },
    { ticker: 'HD', weight: 0.30 },
    { ticker: 'SIE.DE', weight: 0.30 },
  ],
  keg: [
    { ticker: 'GE', weight: 0.40 },
    { ticker: '300750.SZ', weight: 0.35 },
    { ticker: 'RTX', weight: 0.25 },
  ],
  ved: [
    { ticker: 'RHM.DE', weight: 0.40 },
    { ticker: 'CAT', weight: 0.35 },
    { ticker: 'LMT', weight: 0.25 },
  ],
  ks: [
    { ticker: 'MAERSK-B.CO', weight: 0.35 },
    { ticker: 'LMT', weight: 0.35 },
    { ticker: 'BHP', weight: 0.30 },
  ],
  sira: [
    { ticker: 'RTX', weight: 0.40 },
    { ticker: 'NOC', weight: 0.35 },
    { ticker: 'QCOM', weight: 0.25 },
  ],
  cog: [
    { ticker: 'PLTR', weight: 0.50 },
    { ticker: 'NOC', weight: 0.30 },
    { ticker: 'LMT', weight: 0.20 },
  ],
  ssd: [
    { ticker: 'RTX', weight: 0.40 },
    { ticker: 'NOC', weight: 0.35 },
    { ticker: 'RHM.DE', weight: 0.25 },
  ],
  hnr: [
    { ticker: 'LMT', weight: 0.45 },
    { ticker: 'RTX', weight: 0.35 },
    { ticker: 'NOC', weight: 0.20 },
  ],
  vrpl: [
    { ticker: 'LMT', weight: 0.45 },
    { ticker: 'RTX', weight: 0.35 },
    { ticker: 'RHM.DE', weight: 0.20 },
  ],
  hms: [
    { ticker: 'NOC', weight: 0.40 },
    { ticker: 'LMT', weight: 0.35 },
    { ticker: 'RTX', weight: 0.25 },
  ],
  msys: [
    { ticker: 'SONY', weight: 0.40 },
    { ticker: 'NOC', weight: 0.35 },
    { ticker: 'TXN', weight: 0.25 },
  ],
  ptc: [
    { ticker: '9432.T', weight: 0.55 },
    { ticker: 'T', weight: 0.45 },
  ],
  kds: [
    { ticker: 'ORCL', weight: 0.35 },
    { ticker: 'IBM', weight: 0.35 },
    { ticker: 'TCS.NS', weight: 0.30 },
  ],
  srg: [
    { ticker: 'WMT', weight: 0.55 },
    { ticker: 'COST', weight: 0.45 },
  ],
  amc: [
    { ticker: 'TM', weight: 0.55 },
    { ticker: '1211.HK', weight: 0.25 },
    { ticker: 'TSLA', weight: 0.20 },
  ],
  mpf: [
    { ticker: 'GS', weight: 0.40 },
    { ticker: 'C', weight: 0.35 },
    { ticker: 'HSBC', weight: 0.25 },
  ],
  fgpf: [
    { ticker: 'NESN.SW', weight: 0.55 },
    { ticker: 'KO', weight: 0.45 },
  ],
  pim: [
    { ticker: 'SONY', weight: 0.55 },
    { ticker: 'NFLX', weight: 0.25 },
    { ticker: 'DIS', weight: 0.20 },
  ],
  pva: [
    { ticker: 'BA', weight: 0.45 },
    { ticker: 'AIR.PA', weight: 0.55 },
  ],
  vhg: [
    { ticker: 'DIS', weight: 0.50 },
    { ticker: 'MC.PA', weight: 0.50 },
  ],
};

export interface LiveOverlayMeta {
  isLiveConnected: boolean;
  fetchedAt: string | null;
  liveQuotesCount: number;
  dayChanges: Record<string, number>; // companyId -> live 1D % change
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

/**
 * Produces an updated SimulationDataset whose final live slot (monthIndex = TOTAL_MONTHS - 1)
 * reflects ACTUAL real-world live market capitalizations, live FX, live bond yields,
 * and live peer-factor-priced Vennsan corporations & GDP nowcast.
 */
export function applyLiveMarketOverlay(
  base: SimulationDataset,
  payload: LiveMarketPayload
): { dataset: SimulationDataset; liveMeta: LiveOverlayMeta } {
  const lastIdx = TOTAL_MONTHS - 1;
  const dayChanges: Record<string, number> = {};

  // Build ticker -> baseline Dec 2026 cap & live ratio for real-world companies
  const tickerLiveRatio: Record<string, number> = {};
  const tickerDayPct: Record<string, number> = {};

  // Clone companies shallowly with copied final slot arrays
  const nextCompanies = base.companies.map((c) => ({
    ...c,
    caps: [...c.caps],
    globalRanks: [...c.globalRanks],
    vennsaRanks: [...c.vennsaRanks],
  }));

  // 1. Update all Real-World Global companies with actual live Yahoo Finance prices
  for (const comp of nextCompanies) {
    if (comp.def.origin !== 'Global') continue;
    const baseCap = comp.caps[lastIdx];
    const q = payload.quotes[comp.def.ticker];
    if (baseCap === null || !q) continue;

    const rawLiveCap = q.priceUsd * comp.def.sharesBillions;
    // Guard against historical share-count drift (e.g. corporate splits/ADR ratios)
    const ratio = rawLiveCap / Math.max(0.1, baseCap);
    let finalCap = rawLiveCap;
    if (ratio < 0.35 || ratio > 2.8) {
      // Smooth fallback: scale baseline gently by today's actual live move rather than corrupting rank
      finalCap = baseCap * (1 + q.dayChangePct / 100);
    }

    const clampedCap = Number(Math.max(0.5, finalCap).toFixed(2));
    comp.caps[lastIdx] = clampedCap;
    tickerLiveRatio[comp.def.ticker] = clampedCap / Math.max(0.1, baseCap);
    tickerDayPct[comp.def.ticker] = q.dayChangePct;
    dayChanges[comp.def.id] = q.dayChangePct;
  }

  // 2. Live FX adjustment factor for Vennsan companies (stronger VSD = lower usdToVsd = higher USD cap)
  const baseUsdToVsd = base.macro[lastIdx].usdToVsd;
  const liveUsdToVsd = payload.fx.usdToVsd;
  const fxBoostRatio = baseUsdToVsd / Math.max(0.5, liveUsdToVsd);

  // 3. Reprice all Vennsan companies live from their quantitative real-world peer baskets + live VSD FX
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
    // Dampen extreme single-peer variance slightly (0.75 elasticity + 0.25 domestic anchor)
    const blendedPeerRatio = 1 + (peerLevelRatio - 1) * 0.78;
    // Apply FX translation (50% domestic VSD revenue exposure, 50% USD-priced export exposure)
    const blendedFxRatio = 1 + (fxBoostRatio - 1) * 0.55;

    const liveCap = Number(Math.max(0.5, baseCap * blendedPeerRatio * blendedFxRatio).toFixed(2));
    comp.caps[lastIdx] = liveCap;

    // Live 1-day return = peer basket daily move - 0.55 * USD/VSD daily move (stronger VSD boosts USD return)
    const peerDayPct = totalWeight > 0 ? weightedDaySum / totalWeight : payload.fx.spxDayPct;
    const liveDayPct = Number((peerDayPct - 0.55 * payload.fx.usdToVsdDayPct).toFixed(2));
    dayChanges[comp.def.id] = liveDayPct;
  }

  // 4. Recompute global & Vennsa rankings + peak stats at live slot
  const activeGlobal: { comp: (typeof nextCompanies)[number]; cap: number }[] = [];
  const activeVennsa: { comp: (typeof nextCompanies)[number]; cap: number }[] = [];
  let totalGlobalCap = 0;
  let totalVennsaCap = 0;

  for (const comp of nextCompanies) {
    const cap = comp.caps[lastIdx];
    if (cap === null) continue;
    totalGlobalCap += cap;
    activeGlobal.push({ comp, cap });
    if (comp.def.origin === 'Vennsa') {
      totalVennsaCap += cap;
      activeVennsa.push({ comp, cap });
    }
    if (cap > comp.allTimePeakCap) {
      comp.allTimePeakCap = cap;
      comp.allTimePeakMonth = lastIdx;
    }
  }

  activeGlobal.sort((a, b) => b.cap - a.cap);
  activeGlobal.forEach((item, idx) => {
    const rank = idx + 1;
    item.comp.globalRanks[lastIdx] = rank;
    if (rank < item.comp.bestGlobalRank) {
      item.comp.bestGlobalRank = rank;
      item.comp.bestGlobalRankMonth = lastIdx;
    }
  });

  activeVennsa.sort((a, b) => b.cap - a.cap);
  activeVennsa.forEach((item, idx) => {
    item.comp.vennsaRanks[lastIdx] = idx + 1;
  });

  // 5. Recompute live Macro & KCSE/Global Composite Indices at final slot
  const nextMacro = [...base.macro];
  const prevMacro = nextMacro[lastIdx - 1];
  const baseLastMacro = nextMacro[lastIdx];

  // Live Vennsa Nominal GDP Nowcast: reflects real-time USD/VSD FX translation + chip export cycle
  const vscBaseCap = base.companyMap['vsc']?.caps[lastIdx] ?? 1142;
  const vscLiveCap = nextCompanies.find((c) => c.def.id === 'vsc')?.caps[lastIdx] ?? vscBaseCap;
  const exportMomentumAdj = 1 + Math.max(-0.04, Math.min(0.06, ((vscLiveCap / vscBaseCap) - 1) * 0.14));
  const liveVennsaGdp = Number(
    (baseLastMacro.vennsaGdpUsdB * (1 + (fxBoostRatio - 1) * 0.65) * exportMomentumAdj).toFixed(1)
  );

  // Chain-link final index value from prevMacro
  let vPrev = 0;
  let vCurr = 0;
  let gPrev = 0;
  let gCurr = 0;
  for (const comp of nextCompanies) {
    const p = comp.caps[lastIdx - 1];
    const c = comp.caps[lastIdx];
    if (p !== null && c !== null) {
      gPrev += p;
      gCurr += c;
      if (comp.def.origin === 'Vennsa') {
        vPrev += p;
        vCurr += c;
      }
    }
  }

  nextMacro[lastIdx] = {
    ...baseLastMacro,
    vennsaGdpUsdB: liveVennsaGdp,
    usdToVsd: payload.fx.usdToVsd,
    dxy: payload.fx.dxy,
    vgb10yYield: payload.fx.vgb10yYield,
    kcseIndex: Number((prevMacro.kcseIndex * (vCurr / Math.max(1, vPrev))).toFixed(2)),
    globalIndex: Number((prevMacro.globalIndex * (gCurr / Math.max(1, gPrev))).toFixed(2)),
    totalVennsaCapUsdB: Number(totalVennsaCap.toFixed(2)),
    totalGlobalCapUsdB: Number(totalGlobalCap.toFixed(2)),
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
