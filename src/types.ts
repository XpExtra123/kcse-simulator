export type Sector =
  | 'Semiconductors & Hardware'
  | 'Software, Cloud & AI'
  | 'Energy & Nuclear'
  | 'Finance & Banking'
  | 'Defense & Aerospace'
  | 'Biopharma & Healthcare'
  | 'Industrials & Materials'
  | 'Consumer & Retail'
  | 'Telecom & Media'
  | 'Shipping & Infrastructure';

export type Origin = 'Vennsa' | 'Global';

export type Currency = 'USD' | 'VSD';

export interface MarketCapAnchor {
  /** YYYY-MM string, e.g. '2000-01', '2024-12', '2026-12' */
  date: string;
  /** Market cap in USD Billions */
  cap: number;
}

export interface CompanyDefinition {
  id: string;
  ticker: string;
  name: string;
  origin: Origin;
  countryCode: string;
  countryName: string;
  sector: Sector;
  hq: string;
  founded: number;
  ipoDate?: string;
  canonicalVennsa?: boolean;
  sharesBillions: number;
  /** Typical forward P/E multiple used for realistic earnings/revenue estimation */
  basePe?: number;
  /** Indicative annual dividend yield (%) */
  divYield?: number;
  volatility: number;
  beta: number;
  description: string;
  arcSummary: string;
  keyProducts: string[];
  anchors: MarketCapAnchor[];
}

export interface ComputedCompany {
  def: CompanyDefinition;
  startMonth: number;
  caps: (number | null)[];
  /** 12 monthly pre-history caps (Jan 1999..Dec 1999) for companies already public in Jan 2000 */
  preHistory1999: number[];
  globalRanks: (number | null)[];
  vennsaRanks: (number | null)[];
  allTimePeakCap: number;
  allTimePeakMonth: number;
  bestGlobalRank: number;
  bestGlobalRankMonth: number;
}

export type EventCategory =
  | 'crisis'
  | 'vennsa'
  | 'tech'
  | 'macro'
  | 'geopolitics'
  | 'energy';

export interface MarketEvent {
  id: string;
  date: string; // YYYY-MM
  monthIndex: number;
  title: string;
  shortTitle: string;
  category: EventCategory;
  severity: 'major' | 'medium' | 'milestone';
  summary: string;
  vennsaImpact: string;
  featuredTickers: string[];
}

export interface MacroMonth {
  monthIndex: number;
  date: string;
  year: number;
  month: number;
  vennsaGdpUsdB: number;
  usdToVsd: number;
  dxy: number;
  rbvRate: number;
  vgb10yYield: number;
  fedRate: number;
  vennsaCpi: number;
  kcseIndex: number;
  globalIndex: number;
  totalVennsaCapUsdB: number;
  totalGlobalCapUsdB: number;
}
