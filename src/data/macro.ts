export const START_YEAR = 2000;
export const END_YEAR = 2026;
export const TOTAL_MONTHS = (END_YEAR - START_YEAR + 1) * 12; // 324 (0 = 2000-01 .. 323 = 2026-12)

export function dateToMonthIndex(date: string): number {
  const [yStr, mStr] = date.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  return (y - START_YEAR) * 12 + (m - 1);
}

export function monthIndexToDate(index: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_MONTHS - 1, Math.round(index)));
  const year = START_YEAR + Math.floor(clamped / 12);
  const month = (clamped % 12) + 1;
  return `${year}-${String(month).padStart(2, '0')}`;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatMonthLabel(index: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_MONTHS - 1, Math.round(index)));
  const year = START_YEAR + Math.floor(clamped / 12);
  const month = clamped % 12;
  return `${MONTH_NAMES[month]} ${year}`;
}

/** Authentic Vennsan dd/mm/yyyy date format (end of month closing session) */
export function formatVennsaDate(index: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_MONTHS - 1, Math.round(index)));
  const year = START_YEAR + Math.floor(clamped / 12);
  const month = (clamped % 12) + 1;
  const lastDay = new Date(year, month, 0).getDate();
  return `${String(lastDay).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
}

/** Authentic stock exchange prefix for any listed company */
export function getExchangeCode(countryCode: string, ticker: string): string {
  if (countryCode === 'VNS') return 'KCSE';
  if (countryCode === 'TWN') return 'TWSE';
  if (countryCode === 'KOR') return 'KRX';
  if (countryCode === 'JPN') return ticker.endsWith('.T') ? 'TSE' : 'NYSE';
  if (countryCode === 'CHN') return ticker.endsWith('.HK') ? 'HKEX' : ticker.endsWith('.SZ') ? 'SZSE' : 'NASDAQ';
  if (countryCode === 'SAU') return 'TADAWUL';
  if (countryCode === 'GBR') return ticker.endsWith('.L') ? 'LSE' : 'NYSE';
  if (countryCode === 'CHE') return ticker.endsWith('.SW') ? 'SIX' : 'NYSE';
  if (countryCode === 'AUS') return ticker.endsWith('.AX') ? 'ASX' : 'NYSE';
  if (countryCode === 'IND') return ticker.endsWith('.NS') ? 'NSE' : 'NYSE';
  if (countryCode === 'CAN') return 'TSX';
  if (countryCode === 'SGP') return ticker.endsWith('.SI') ? 'SGX' : 'NYSE';
  if (countryCode === 'BRA') return 'B3';
  if (countryCode === 'SWE') return ticker.endsWith('.ST') ? 'OMX' : 'NYSE';
  if (countryCode === 'ITA') return ticker.endsWith('.MI') ? 'BIT' : 'NYSE';
  if (countryCode === 'ESP') return ticker.endsWith('.MC') ? 'BME' : 'NYSE';
  if (countryCode === 'FRA') return ticker.endsWith('.PA') ? 'EPA' : 'NYSE';
  if (countryCode === 'DEU') return ticker.endsWith('.DE') ? 'XETRA' : 'NYSE';
  if (countryCode === 'NLD') return ticker.endsWith('.AS') ? 'AMS' : 'NASDAQ';
  if (countryCode === 'EUR') {
    if (ticker.endsWith('.DE')) return 'XETRA';
    if (ticker.endsWith('.PA')) return 'EPA';
    if (ticker.endsWith('.CO')) return 'CPH';
    if (ticker.endsWith('.AS')) return 'AMS';
    if (ticker.endsWith('.MI')) return 'BIT';
    if (ticker.endsWith('.MC')) return 'BME';
    if (ticker.endsWith('.ST')) return 'OMX';
    return 'EURONEXT';
  }
  const nasdaqTickers = new Set([
    'AAPL','MSFT','NVDA','GOOGL','AMZN','META','AVGO','TSLA','NFLX','PLTR','AMD','CSCO','INTC','QCOM','AMAT','ADBE','TXN','MU','COST','TMUS','CEG',
    'INTU','BKNG','SBUX','PEP','HON','AMGN','GILD','VRTX','MRNA','DDOG','CRWD','PANW','MRVL','NXPI','ADI','LRCX','KLAC','SNPS','CDNS','ARM','EA','TTWO','WBD','UAL','AAL','ABNB','MAR','EXPE','LYFT','PDD','JD','MELI','SHOP','ERIC','VOD'
  ]);
  return nasdaqTickers.has(ticker) ? 'NASDAQ' : 'NYSE';
}

interface MacroAnchor {
  date: string;
  gdp: number; // Vennsa Nominal GDP in USD B (exact: 2000=1012, 2010=1676, 2024=3153)
  usdToVsd: number; // 1 USD = X VSD (exact 2024=1.28; weaker USD in 2025-2026 => stronger VSD ~1.16-1.19)
  dxy: number; // US Dollar Index
  rbvRate: number; // Reserve Bank of Vennsa cash rate (%)
  vgb10y: number; // 10-Year Vennsan Government Bond yield (%) - exact 2024 = 3.85%
  fedRate: number; // US Fed Funds (%)
  cpi: number; // Vennsa headline CPI (%)
}

const MACRO_ANCHORS: MacroAnchor[] = [
  { date: '2000-01', gdp: 1012, usdToVsd: 1.44, dxy: 103.5, rbvRate: 5.50, vgb10y: 6.15, fedRate: 5.50, cpi: 2.7 },
  { date: '2001-09', gdp: 1048, usdToVsd: 1.51, dxy: 115.2, rbvRate: 4.25, vgb10y: 5.10, fedRate: 3.00, cpi: 2.4 },
  { date: '2002-10', gdp: 1086, usdToVsd: 1.43, dxy: 107.0, rbvRate: 3.75, vgb10y: 4.45, fedRate: 1.75, cpi: 2.1 },
  { date: '2004-06', gdp: 1218, usdToVsd: 1.31, dxy: 89.2, rbvRate: 4.50, vgb10y: 4.85, fedRate: 1.25, cpi: 2.5 },
  { date: '2006-06', gdp: 1412, usdToVsd: 1.26, dxy: 85.4, rbvRate: 5.25, vgb10y: 5.30, fedRate: 5.25, cpi: 2.8 },
  { date: '2007-11', gdp: 1565, usdToVsd: 1.18, dxy: 75.8, rbvRate: 5.75, vgb10y: 4.95, fedRate: 4.50, cpi: 3.1 },
  { date: '2008-11', gdp: 1510, usdToVsd: 1.39, dxy: 86.5, rbvRate: 3.25, vgb10y: 3.65, fedRate: 1.00, cpi: 2.2 },
  { date: '2009-03', gdp: 1485, usdToVsd: 1.41, dxy: 88.0, rbvRate: 1.50, vgb10y: 3.10, fedRate: 0.25, cpi: 1.1 },
  { date: '2010-06', gdp: 1676, usdToVsd: 1.24, dxy: 86.2, rbvRate: 2.50, vgb10y: 3.35, fedRate: 0.25, cpi: 2.0 },
  { date: '2011-08', gdp: 1845, usdToVsd: 1.14, dxy: 74.2, rbvRate: 3.00, vgb10y: 2.75, fedRate: 0.25, cpi: 2.6 },
  { date: '2013-06', gdp: 2015, usdToVsd: 1.19, dxy: 82.8, rbvRate: 2.25, vgb10y: 2.60, fedRate: 0.25, cpi: 1.9 },
  { date: '2014-12', gdp: 2140, usdToVsd: 1.25, dxy: 90.3, rbvRate: 2.00, vgb10y: 2.30, fedRate: 0.25, cpi: 1.7 },
  { date: '2016-12', gdp: 2295, usdToVsd: 1.32, dxy: 102.2, rbvRate: 1.50, vgb10y: 2.15, fedRate: 0.75, cpi: 1.5 },
  { date: '2018-09', gdp: 2495, usdToVsd: 1.29, dxy: 95.1, rbvRate: 2.00, vgb10y: 2.65, fedRate: 2.25, cpi: 2.1 },
  { date: '2019-12', gdp: 2610, usdToVsd: 1.27, dxy: 96.4, rbvRate: 1.50, vgb10y: 1.65, fedRate: 1.75, cpi: 1.8 },
  { date: '2020-04', gdp: 2460, usdToVsd: 1.38, dxy: 99.8, rbvRate: 0.25, vgb10y: 0.85, fedRate: 0.25, cpi: 0.8 },
  { date: '2021-11', gdp: 2815, usdToVsd: 1.22, dxy: 96.0, rbvRate: 0.50, vgb10y: 1.60, fedRate: 0.25, cpi: 3.8 },
  { date: '2022-10', gdp: 2910, usdToVsd: 1.37, dxy: 112.1, rbvRate: 3.25, vgb10y: 3.95, fedRate: 3.25, cpi: 5.9 },
  { date: '2023-10', gdp: 3045, usdToVsd: 1.31, dxy: 106.5, rbvRate: 4.25, vgb10y: 4.15, fedRate: 5.50, cpi: 3.7 },
  // Exact Vennsa.md 2024 baseline: $3.153 Tln GDP, 1 USD = 1.28 VSD, 3.75% RBV, 3.85% 10Y VGB, 2.6% CPI
  { date: '2024-12', gdp: 3153, usdToVsd: 1.28, dxy: 108.1, rbvRate: 3.75, vgb10y: 3.85, fedRate: 4.50, cpi: 2.6 },
  { date: '2025-04', gdp: 3205, usdToVsd: 1.21, dxy: 99.4, rbvRate: 3.50, vgb10y: 3.68, fedRate: 4.50, cpi: 2.5 },
  { date: '2025-09', gdp: 3305, usdToVsd: 1.16, dxy: 96.8, rbvRate: 3.50, vgb10y: 3.62, fedRate: 4.00, cpi: 2.4 },
  { date: '2025-12', gdp: 3365, usdToVsd: 1.17, dxy: 98.2, rbvRate: 3.25, vgb10y: 3.58, fedRate: 3.75, cpi: 2.3 },
  { date: '2026-06', gdp: 3455, usdToVsd: 1.18, dxy: 101.8, rbvRate: 3.25, vgb10y: 3.55, fedRate: 3.50, cpi: 2.3 },
  { date: '2026-12', gdp: 3548, usdToVsd: 1.19, dxy: 103.4, rbvRate: 3.25, vgb10y: 3.52, fedRate: 3.50, cpi: 2.2 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface RawMacroMonth {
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
}

export function buildRawMacroSeries(): RawMacroMonth[] {
  const indexed = MACRO_ANCHORS.map((a) => ({
    ...a,
    idx: dateToMonthIndex(a.date),
  }));

  const result: RawMacroMonth[] = [];
  for (let i = 0; i < TOTAL_MONTHS; i++) {
    let left = indexed[0];
    let right = indexed[indexed.length - 1];
    for (let k = 0; k < indexed.length - 1; k++) {
      if (i >= indexed[k].idx && i <= indexed[k + 1].idx) {
        left = indexed[k];
        right = indexed[k + 1];
        break;
      }
    }
    const span = Math.max(1, right.idx - left.idx);
    const t = (i - left.idx) / span;
    const year = START_YEAR + Math.floor(i / 12);
    const month = (i % 12) + 1;

    // Gentle realistic FX micro-wave between anchors, zero at exact anchors
    const wave = Math.sin(t * Math.PI) * Math.sin(i * 1.13) * 0.012;

    result.push({
      monthIndex: i,
      date: monthIndexToDate(i),
      year,
      month,
      vennsaGdpUsdB: Number(lerp(left.gdp, right.gdp, t).toFixed(1)),
      usdToVsd: Number((lerp(left.usdToVsd, right.usdToVsd, t) + wave).toFixed(3)),
      dxy: Number((lerp(left.dxy, right.dxy, t) + wave * 60).toFixed(1)),
      rbvRate: Number(lerp(left.rbvRate, right.rbvRate, t).toFixed(2)),
      vgb10yYield: Number(lerp(left.vgb10y, right.vgb10y, t).toFixed(2)),
      fedRate: Number(lerp(left.fedRate, right.fedRate, t).toFixed(2)),
      vennsaCpi: Number(lerp(left.cpi, right.cpi, t).toFixed(1)),
    });
  }
  return result;
}
