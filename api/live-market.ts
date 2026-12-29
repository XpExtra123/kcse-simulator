// Vercel Node.js Function (Fluid Compute) — Live Real-World Market & Macro Data Feed
// Cached at the Vercel Edge CDN for 5 minutes (s-maxage=300) with 15-minute stale-while-revalidate.

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

// Map internal app ticker -> Yahoo Finance symbol
const EQUITY_SYMBOLS: Record<string, string> = {
  AAPL: 'AAPL',
  GOOGL: 'GOOGL',
  MSFT: 'MSFT',
  NVDA: 'NVDA',
  AMZN: 'AMZN',
  META: 'META',
  AVGO: 'AVGO',
  TSM: 'TSM',
  TSLA: 'TSLA',
  '005930.KS': '005930.KS',
  '000660.KS': '000660.KS',
  ASML: 'ASML',
  MU: 'MU',
  ORCL: 'ORCL',
  NFLX: 'NFLX',
  PLTR: 'PLTR',
  AMD: 'AMD',
  CSCO: 'CSCO',
  INTC: 'INTC',
  CRM: 'CRM',
  IBM: 'IBM',
  QCOM: 'QCOM',
  AMAT: 'AMAT',
  ADBE: 'ADBE',
  TXN: 'TXN',
  '0700.HK': '0700.HK',
  BABA: 'BABA',
  SAP: 'SAP',
  SONY: 'SONY',
  NOK: 'NOK',
  '9432.T': '9432.T',
  '9984.T': '9984.T',
  '2222.SR': '2222.SR',
  XOM: 'XOM',
  '0857.HK': '0857.HK',
  CVX: 'CVX',
  SHEL: 'SHEL',
  BP: 'BP',
  GEV: 'GEV',
  BHP: 'BHP',
  RIO: 'RIO',
  'RELIANCE.NS': 'RELIANCE.NS',
  'BRK.B': 'BRK-B',
  JPM: 'JPM',
  V: 'V',
  MA: 'MA',
  BAC: 'BAC',
  GS: 'GS',
  C: 'C',
  AIG: 'AIG',
  HSBC: 'HSBC',
  '1398.HK': '1398.HK',
  'ALV.DE': 'ALV.DE',
  LLY: 'LLY',
  NVO: 'NVO',
  UNH: 'UNH',
  JNJ: 'JNJ',
  PFE: 'PFE',
  'ROG.SW': 'ROG.SW',
  AZN: 'AZN',
  ABBV: 'ABBV',
  MRK: 'MRK',
  GE: 'GE',
  WMT: 'WMT',
  COST: 'COST',
  PG: 'PG',
  KO: 'KO',
  'MC.PA': 'MC.PA',
  TM: 'TM',
  LMT: 'LMT',
  RTX: 'RTX',
  NOC: 'NOC',
  'RHM.DE': 'RHM.DE',
  BA: 'BA',
  'AIR.PA': 'AIR.PA',
  CAT: 'CAT',
  'MAERSK-B.CO': 'MAERSK-B.CO',
  T: 'T',
  TMUS: 'TMUS',
  HD: 'HD',
  DIS: 'DIS',
  LIN: 'LIN',
  'SIE.DE': 'SIE.DE',
  CEG: 'CEG',
  '1211.HK': '1211.HK',
  '300750.SZ': '300750.SZ',
  'TCS.NS': 'TCS.NS',
  'NESN.SW': 'NESN.SW',
  // Expanded Global Mid-Cap & Large-Cap Universe (160 additional verified live tickers)
  UBER: 'UBER', NOW: 'NOW', BKNG: 'BKNG', INTU: 'INTU', ACN: 'ACN',
  MS: 'MS', WFC: 'WFC', BLK: 'BLK', SCHW: 'SCHW', AXP: 'AXP',
  MCD: 'MCD', PEP: 'PEP', NKE: 'NKE', SBUX: 'SBUX', LOW: 'LOW', TGT: 'TGT',
  DE: 'DE', HON: 'HON', UNP: 'UNP', UPS: 'UPS', FDX: 'FDX',
  GD: 'GD', LHX: 'LHX', HII: 'HII', TXT: 'TXT',
  AMGN: 'AMGN', GILD: 'GILD', VRTX: 'VRTX', MRNA: 'MRNA',
  SNOW: 'SNOW', DDOG: 'DDOG', NET: 'NET', CRWD: 'CRWD', PANW: 'PANW',
  MRVL: 'MRVL', NXPI: 'NXPI', ADI: 'ADI', LRCX: 'LRCX', KLAC: 'KLAC',
  SNPS: 'SNPS', CDNS: 'CDNS', ARM: 'ARM', DELL: 'DELL', HPQ: 'HPQ',
  EA: 'EA', TTWO: 'TTWO', RBLX: 'RBLX', WBD: 'WBD',
  F: 'F', GM: 'GM', DAL: 'DAL', UAL: 'UAL', LUV: 'LUV', AAL: 'AAL',
  MAR: 'MAR', HLT: 'HLT', ABNB: 'ABNB', RCL: 'RCL', CCL: 'CCL',
  LVS: 'LVS', MGM: 'MGM', WYNN: 'WYNN', KR: 'KR', ADM: 'ADM',
  BG: 'BG', TSN: 'TSN', KHC: 'KHC', NUE: 'NUE', DOW: 'DOW', DD: 'DD',
  CLF: 'CLF', AA: 'AA', BBY: 'BBY', EXPE: 'EXPE', SNAP: 'SNAP', U: 'U', LYFT: 'LYFT',
  RY: 'RY', SHOP: 'SHOP', TD: 'TD', SPOT: 'SPOT', MELI: 'MELI',
  PBR: 'PBR', VALE: 'VALE', ITUB: 'ITUB', NU: 'NU',
  'CBA.AX': 'CBA.AX', 'CSL.AX': 'CSL.AX', 'MQG.AX': 'MQG.AX', 'WOW.AX': 'WOW.AX', 'TLS.AX': 'TLS.AX', 'QAN.AX': 'QAN.AX',
  MUFG: 'MUFG', '6501.T': '6501.T', '7974.T': '7974.T', '7011.T': '7011.T', '8035.T': '8035.T',
  '6861.T': '6861.T', '4063.T': '4063.T', '6301.T': '6301.T', '9433.T': '9433.T', '3382.T': '3382.T',
  '9101.T': '9101.T', '9104.T': '9104.T', '9202.T': '9202.T', '7270.T': '7270.T', '7012.T': '7012.T',
  '005380.KS': '005380.KS', '000270.KS': '000270.KS', '035420.KS': '035420.KS', '012450.KS': '012450.KS',
  '2317.TW': '2317.TW', '2454.TW': '2454.TW', '1810.HK': '1810.HK', '3690.HK': '3690.HK', PDD: 'PDD', JD: 'JD',
  'D05.SI': 'D05.SI', 'Z74.SI': 'Z74.SI', 'C6L.SI': 'C6L.SI', SE: 'SE',
  HDB: 'HDB', INFY: 'INFY',
  TTE: 'TTE', 'RMS.PA': 'RMS.PA', 'OR.PA': 'OR.PA', 'SU.PA': 'SU.PA', 'SAF.PA': 'SAF.PA',
  'HO.PA': 'HO.PA', 'AI.PA': 'AI.PA', 'BNP.PA': 'BNP.PA', 'CA.PA': 'CA.PA', 'ALO.PA': 'ALO.PA',
  'DTE.DE': 'DTE.DE', 'MBG.DE': 'MBG.DE', 'BMW.DE': 'BMW.DE', 'IFX.DE': 'IFX.DE', DB: 'DB', 'BAS.DE': 'BAS.DE', 'ENR.DE': 'ENR.DE',
  UL: 'UL', 'BA.L': 'BA.L', 'RR.L': 'RR.L', GSK: 'GSK', BCS: 'BCS', 'TSCO.L': 'TSCO.L', VOD: 'VOD', 'GLEN.L': 'GLEN.L',
  NVS: 'NVS', 'ABBN.SW': 'ABBN.SW', 'SAAB-B.ST': 'SAAB-B.ST', 'VOLV-B.ST': 'VOLV-B.ST', ERIC: 'ERIC',
  'LDO.MI': 'LDO.MI', RACE: 'RACE', SAN: 'SAN', 'ITX.MC': 'ITX.MC', 'IBE.MC': 'IBE.MC', STM: 'STM', 'UMG.AS': 'UMG.AS',
};

const MACRO_SYMBOLS = [
  'DX-Y.NYB',
  '^TNX',
  'GC=F',
  'CL=F',
  '^SOX',
  '^GSPC',
  'AUDUSD=X',
  'SGD=X',
  'KRW=X',
  'JPY=X',
  'EURUSD=X',
  'GBPUSD=X',
  'CHF=X',
  'HKD=X',
  'SAR=X',
  'DKK=X',
  'CNY=X',
  'INR=X',
  'TWD=X',
  'SEK=X',
];

interface RawYahooQuote {
  symbol: string;
  price: number;
  prevClose: number;
  dayChangePct: number;
  currency: string;
  marketTime: number;
}

async function fetchYahooChart(symbol: string): Promise<RawYahooQuote | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      symbol
    )}?range=5d&interval=1d`;
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      chart?: {
        result?: Array<{
          meta?: {
            symbol?: string;
            regularMarketPrice?: number;
            chartPreviousClose?: number;
            previousClose?: number;
            currency?: string;
            regularMarketTime?: number;
          };
          indicators?: {
            quote?: Array<{ close?: Array<number | null> }>;
          };
        }>;
      };
    };

    const result = json?.chart?.result?.[0];
    const meta = result?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number') return null;

    const price = meta.regularMarketPrice;
    // Prefer the penultimate daily close for accurate 1-day change
    const closes = (result?.indicators?.quote?.[0]?.close ?? []).filter(
      (c): c is number => typeof c === 'number' && Number.isFinite(c) && c > 0
    );
    const prevClose =
      closes.length >= 2
        ? closes[closes.length - 2]
        : typeof meta.previousClose === 'number' && meta.previousClose > 0
        ? meta.previousClose
        : typeof meta.chartPreviousClose === 'number' && meta.chartPreviousClose > 0
        ? meta.chartPreviousClose
        : price;

    const dayChangePct = prevClose > 0 ? ((price - prevClose) / prevClose) * 100 : 0;

    return {
      symbol,
      price,
      prevClose,
      dayChangePct: Number(dayChangePct.toFixed(2)),
      currency: meta.currency || 'USD',
      marketTime: meta.regularMarketTime || Math.floor(Date.now() / 1000),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBatch(symbols: string[], concurrency = 18): Promise<Map<string, RawYahooQuote>> {
  const out = new Map<string, RawYahooQuote>();
  let idx = 0;

  async function worker() {
    while (idx < symbols.length) {
      const current = symbols[idx++];
      const q = await fetchYahooChart(current);
      if (q) out.set(current, q);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, symbols.length) }, () => worker());
  await Promise.all(workers);
  return out;
}

export async function buildLiveMarketPayload() {
  const allYahooSymbols = Array.from(
    new Set([...MACRO_SYMBOLS, ...Object.values(EQUITY_SYMBOLS)])
  );
  const rawMap = await fetchBatch(allYahooSymbols, 32);

  // Extract live FX conversion rates (all expressed as: 1 USD = X local currency)
  const eurUsd = rawMap.get('EURUSD=X')?.price ?? 1.07;
  const gbpUsd = rawMap.get('GBPUSD=X')?.price ?? 1.26;
  const audUsd = rawMap.get('AUDUSD=X')?.price ?? 0.65;
  const sgdPerUsd = rawMap.get('SGD=X')?.price ?? 1.31;
  const krwPerUsd = rawMap.get('KRW=X')?.price ?? 1350;
  const jpyPerUsd = rawMap.get('JPY=X')?.price ?? 158;
  const chfPerUsd = rawMap.get('CHF=X')?.price ?? 0.89;
  const hkdPerUsd = rawMap.get('HKD=X')?.price ?? 7.78;
  const sarPerUsd = rawMap.get('SAR=X')?.price ?? 3.75;
  const dkkPerUsd = rawMap.get('DKK=X')?.price ?? 6.95;
  const cnyPerUsd = rawMap.get('CNY=X')?.price ?? 7.22;
  const inrPerUsd = rawMap.get('INR=X')?.price ?? 84.5;
  const twdPerUsd = rawMap.get('TWD=X')?.price ?? 32.0;
  const sekPerUsd = rawMap.get('SEK=X')?.price ?? 10.6;

  const toUsdDivisor: Record<string, number> = {
    USD: 1,
    EUR: 1 / eurUsd,
    GBP: 1 / gbpUsd,
    GBp: 100 / gbpUsd,
    AUD: 1 / audUsd,
    SGD: sgdPerUsd,
    KRW: krwPerUsd,
    JPY: jpyPerUsd,
    CHF: chfPerUsd,
    HKD: hkdPerUsd,
    SAR: sarPerUsd,
    DKK: dkkPerUsd,
    CNY: cnyPerUsd,
    INR: inrPerUsd,
    TWD: twdPerUsd,
    SEK: sekPerUsd,
  };

  // Real-world macro anchors
  const dxyQuote = rawMap.get('DX-Y.NYB');
  const tnxQuote = rawMap.get('^TNX');
  const goldQuote = rawMap.get('GC=F');
  const oilQuote = rawMap.get('CL=F');
  const soxQuote = rawMap.get('^SOX');
  const spxQuote = rawMap.get('^GSPC');

  const dxy = dxyQuote?.price ?? 103.4;
  const us10y = tnxQuote?.price ?? 4.35;
  const goldUsdOz = goldQuote?.price ?? 3500;
  const wtiOilUsd = oilQuote?.price ?? 70;
  const soxDayPct = soxQuote?.dayChangePct ?? 0;
  const spxDayPct = spxQuote?.dayChangePct ?? 0;

  // Live USD/VSD Exchange Rate Model (anchored to Vennsa.md Dec 2024: 1 USD = 1.28 VSD when DXY=108.1, SGD=1.36, AUD=0.62, KRW=1470)
  // Moves live with real-world Pacific minor-reserve currency basket (SGD 40%, AUD 25%, KRW 20%, DXY 15%)
  const dxyRatio = dxy / 108.1;
  const sgdRatio = sgdPerUsd / 1.36;
  const audInvRatio = 0.62 / audUsd;
  const krwRatio = krwPerUsd / 1470;
  const compositeFxRatio =
    0.4 * sgdRatio + 0.25 * audInvRatio + 0.2 * krwRatio + 0.15 * dxyRatio;
  const usdToVsd = Number(Math.max(1.02, Math.min(1.52, 1.28 * compositeFxRatio)).toFixed(3));

  const sgdDayPct = rawMap.get('SGD=X')?.dayChangePct ?? 0;
  const audDayPct = rawMap.get('AUDUSD=X')?.dayChangePct ?? 0;
  const krwDayPct = rawMap.get('KRW=X')?.dayChangePct ?? 0;
  const dxyDayPct = dxyQuote?.dayChangePct ?? 0;
  const usdToVsdDayPct = Number(
    (0.4 * sgdDayPct - 0.25 * audDayPct + 0.2 * krwDayPct + 0.15 * dxyDayPct).toFixed(2)
  );

  // Live 10-Year Vennsan Government Bond (VGB) Yield:
  // Vennsa (AA+ / Aa1, current account surplus) historically trades ~55-75 bps inside US 10Y Treasury
  const vgb10yYield = Number(Math.max(1.5, Math.min(6.5, us10y - 0.72)).toFixed(2));

  // Vennsa holds 415 metric tons of monetary gold (Vennsa.md) = 13,342,560.7 troy oz
  const vennsaGoldReservesUsdB = Number(((415 * 32150.7466 * goldUsdOz) / 1e9).toFixed(2));

  // Convert all equity quotes into clean USD prices
  const quotes: Record<
    string,
    {
      symbol: string;
      priceUsd: number;
      prevCloseUsd: number;
      dayChangePct: number;
      currency: string;
      marketTime: number;
    }
  > = {};

  for (const [appTicker, yahooSym] of Object.entries(EQUITY_SYMBOLS)) {
    const q = rawMap.get(yahooSym);
    if (!q) continue;
    const div = toUsdDivisor[q.currency] ?? 1;
    const priceUsd = q.price / div;
    const prevCloseUsd = q.prevClose / div;
    if (!Number.isFinite(priceUsd) || priceUsd <= 0) continue;
    quotes[appTicker] = {
      symbol: yahooSym,
      priceUsd: Number(priceUsd.toFixed(4)),
      prevCloseUsd: Number(prevCloseUsd.toFixed(4)),
      dayChangePct: q.dayChangePct,
      currency: q.currency,
      marketTime: q.marketTime,
    };
  }

  return {
    fetchedAt: new Date().toISOString(),
    source: 'yahoo-finance-live' as const,
    quoteCount: Object.keys(quotes).length,
    fx: {
      dxy: Number(dxy.toFixed(2)),
      dxyDayPct: Number(dxyDayPct.toFixed(2)),
      us10y: Number(us10y.toFixed(2)),
      goldUsdOz: Number(goldUsdOz.toFixed(2)),
      wtiOilUsd: Number(wtiOilUsd.toFixed(2)),
      oilDayPct: Number((oilQuote?.dayChangePct ?? 0).toFixed(2)),
      soxDayPct: Number(soxDayPct.toFixed(2)),
      spxDayPct: Number(spxDayPct.toFixed(2)),
      usdToVsd,
      usdToVsdDayPct,
      vgb10yYield,
      vennsaGoldReservesUsdB,
    },
    quotes,
  };
}

export async function GET(): Promise<Response> {
  try {
    const payload = await buildLiveMarketPayload();
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900',
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: 'Failed to fetch live market feed',
        detail: err instanceof Error ? err.message : String(err),
      }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}
