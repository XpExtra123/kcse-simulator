import { useEffect, useMemo, useState } from 'react';
import { Sun, Moon, Star } from 'lucide-react';
import type { Currency } from './types';
import { getSimulationDataset } from './engine/simulation';
import { MARKET_EVENTS } from './data/events';
import { TOTAL_MONTHS, formatVennsaDate } from './data/macro';
import { LiveTicker } from './components/LiveTicker';
import { TimelineControls } from './components/TimelineControls';
import { MarketsOverview } from './components/MarketsOverview';
import { MarketTable } from './components/MarketTable';
import { TerminalChart } from './components/TerminalChart';
import { SectorHeatmap } from './components/SectorHeatmap';
import { CompanyModal } from './components/CompanyModal';
import { WatchlistDrawer } from './components/WatchlistDrawer';

type MainTab = 'RANKINGS' | 'MARKETS' | 'CHART' | 'MAP';

function KcseCrest() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="36" height="36" rx="3" fill="#0b1c33" />
      <rect x="2.5" y="2.5" width="31" height="31" rx="1.5" fill="none" stroke="#94a3b8" strokeOpacity="0.45" strokeWidth="1" />
      <rect x="8" y="13" width="3" height="14" fill="#e2e8f0" />
      <rect x="13.5" y="9" width="3" height="18" fill="#ffffff" />
      <rect x="19" y="11" width="3" height="16" fill="#38bdf8" />
      <rect x="24.5" y="15" width="3" height="12" fill="#cbd5e1" />
      <rect x="6.5" y="28" width="23" height="2" fill="#d4af37" />
    </svg>
  );
}

export function App() {
  const dataset = useMemo(() => getSimulationDataset(), []);

  // Starts Jan 2000 and simulates forward to Dec 2026, stopping cleanly at Dec 2026
  const [monthIndex, setMonthIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(4);
  const [currency, setCurrency] = useState<Currency>('USD');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeTab, setActiveTab] = useState<MainTab>('RANKINGS');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [comparedIds, setComparedIds] = useState<string[]>([
    'vsc',
    'nvda',
    'tsm',
    'ptc',
    'pmec',
    'aapl',
  ]);
  const [watchlistIds, setWatchlistIds] = useState<string[]>([
    'vsc',
    'pmec',
    'prb',
    'nbv',
    'ptc',
    'aapl',
    'nvda',
    'tsm',
  ]);
  const [watchlistOpen, setWatchlistOpen] = useState<boolean>(false);
  const [jitterSeed, setJitterSeed] = useState<number>(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Historical playback — stops cleanly at Dec 2026 (TOTAL_MONTHS - 1)
  useEffect(() => {
    if (!isPlaying) return;
    if (monthIndex >= TOTAL_MONTHS - 1) {
      setIsPlaying(false);
      return;
    }

    const intervalMs = Math.max(60, Math.round(1000 / speed));
    const timer = window.setInterval(() => {
      setMonthIndex((prev) => {
        if (prev >= TOTAL_MONTHS - 1) {
          setIsPlaying(false);
          return TOTAL_MONTHS - 1;
        }
        const next = prev + 1;
        if (next >= TOTAL_MONTHS - 1) setIsPlaying(false);
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, speed, monthIndex]);

  // Subtle intraday ticker heartbeat only active on current Dec 2026 live session
  useEffect(() => {
    if (monthIndex < TOTAL_MONTHS - 1) return;
    const t = window.setInterval(() => setJitterSeed((s) => s + 1), 2200);
    return () => window.clearInterval(t);
  }, [monthIndex]);

  const currMacro = dataset.macro[monthIndex];
  const prevMonthMacro = dataset.macro[Math.max(0, monthIndex - 1)];
  const prevYearMacro = dataset.macro[Math.max(0, monthIndex - 12)];
  const ytdBaseMacro = dataset.macro[Math.max(0, Math.floor(monthIndex / 12) * 12 - 1)];

  const kcseYoy =
    prevYearMacro.kcseIndex > 0
      ? ((currMacro.kcseIndex - prevYearMacro.kcseIndex) / prevYearMacro.kcseIndex) * 100
      : 0;
  const globalYoy =
    prevYearMacro.globalIndex > 0
      ? ((currMacro.globalIndex - prevYearMacro.globalIndex) / prevYearMacro.globalIndex) * 100
      : 0;

  const activeEvent = useMemo(() => {
    let latest = MARKET_EVENTS[0];
    for (const ev of MARKET_EVENTS) {
      if (ev.monthIndex <= monthIndex) latest = ev;
      else break;
    }
    return latest;
  }, [monthIndex]);

  const handleToggleCompare = (id: string) => {
    setComparedIds((prev) => {
      if (prev.includes(id)) return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      if (prev.length >= 6) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleToggleWatchlist = (id: string) => {
    setWatchlistIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedCompany = selectedCompanyId ? dataset.companyMap[selectedCompanyId] : null;
  const totalListedCount = dataset.companies.filter((c) => c.caps[monthIndex] !== null).length;

  return (
    <div className="kcse-shell">
      {/* 1. Institutional Utility Bar */}
      <div className="utility-strip">
        <div className="utility-left mono">
          <strong style={{ color: '#ffffff', letterSpacing: '0.04em' }}>KCSE.VS</strong>
          <span className="utility-sep">|</span>
          <span>KALON 4 FLOOR · UTC+11 (VST)</span>
          <span className="utility-sep">|</span>
          <span className="utility-kv">
            <span className="utility-k">USD/VSD</span>
            <strong>{currMacro.usdToVsd.toFixed(2)}</strong>
          </span>
          <span className="utility-kv">
            <span className="utility-k">DXY</span>
            <strong>{currMacro.dxy.toFixed(1)}</strong>
          </span>
          <span className="utility-kv">
            <span className="utility-k">RBV</span>
            <strong>{currMacro.rbvRate.toFixed(2)}%</strong>
          </span>
          <span className="utility-kv">
            <span className="utility-k">VGB 10Y</span>
            <strong>{currMacro.vgb10yYield.toFixed(2)}%</strong>
          </span>
        </div>

        <div className="utility-right">
          <div style={{ display: 'inline-flex', gap: 4 }}>
            <button className={`utility-btn mono ${currency === 'USD' ? 'active' : ''}`} onClick={() => setCurrency('USD')}>
              USD $
            </button>
            <button className={`utility-btn mono ${currency === 'VSD' ? 'active' : ''}`} onClick={() => setCurrency('VSD')}>
              VSD V$
            </button>
          </div>
          <button
            className="utility-btn"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          >
            {theme === 'light' ? <Moon size={11} /> : <Sun size={11} />}
            <span>{theme === 'light' ? 'Terminal Dark' : 'Editorial Light'}</span>
          </button>
        </div>
      </div>

      {/* 2. Broadcast Market Tape */}
      <LiveTicker
        companies={dataset.companies}
        monthIndex={monthIndex}
        currency={currency}
        usdToVsd={currMacro.usdToVsd}
        jitterSeed={jitterSeed}
        onSelectCompany={setSelectedCompanyId}
      />

      {/* 3. Institutional Masthead & Flat Navigation */}
      <header className="masthead">
        <div className="masthead-inner">
          <div className="masthead-top">
            <div className="exchange-mark">
              <KcseCrest />
              <div>
                <h1 className="exchange-name serif">Kalon City Securities Exchange</h1>
                <div className="exchange-meta">
                  Market Data &amp; Global Capitalization Registry · Kalon One Plaza, Kalon City · Session {formatVennsaDate(monthIndex)}
                </div>
              </div>
            </div>

            <div className="index-strip">
              <div className="index-cell">
                <div className="index-label">KCSE-28 Vennsa</div>
                <div className="index-val mono">
                  <span>{currMacro.kcseIndex.toLocaleString('en-US', { maximumFractionDigits: 1 })}</span>
                  <span className={kcseYoy >= 0 ? 'delta-up' : 'delta-down'} style={{ fontSize: 11 }}>
                    {kcseYoy >= 0 ? '+' : ''}
                    {kcseYoy.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="index-cell">
                <div className="index-label">KCSE Global 100</div>
                <div className="index-val mono">
                  <span>{currMacro.globalIndex.toLocaleString('en-US', { maximumFractionDigits: 1 })}</span>
                  <span className={globalYoy >= 0 ? 'delta-up' : 'delta-down'} style={{ fontSize: 11 }}>
                    {globalYoy >= 0 ? '+' : ''}
                    {globalYoy.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="index-cell">
                <div className="index-label">Vennsa GDP (Nom.)</div>
                <div className="index-val mono">
                  <span>${(currMacro.vennsaGdpUsdB / 1000).toFixed(2)}T</span>
                  <span className="text-muted" style={{ fontSize: 11 }}>AA+</span>
                </div>
              </div>
            </div>
          </div>

          <div className="nav-row">
            <nav className="nav-tabs-flat" aria-label="Exchange Views">
              <button className={`nav-tab ${activeTab === 'RANKINGS' ? 'active' : ''}`} onClick={() => setActiveTab('RANKINGS')}>
                Market Cap Rankings ({totalListedCount})
              </button>
              <button className={`nav-tab ${activeTab === 'MARKETS' ? 'active' : ''}`} onClick={() => setActiveTab('MARKETS')}>
                Indices, Movers &amp; Wire
              </button>
              <button className={`nav-tab ${activeTab === 'CHART' ? 'active' : ''}`} onClick={() => setActiveTab('CHART')}>
                Chart Terminal ({comparedIds.length})
              </button>
              <button className={`nav-tab ${activeTab === 'MAP' ? 'active' : ''}`} onClick={() => setActiveTab('MAP')}>
                Market Map
              </button>
            </nav>

            <button className="portfolio-link" onClick={() => setWatchlistOpen(true)}>
              <Star size={13} fill="#d97706" color="#d97706" />
              <span>Watchlist</span>
              <strong className="mono">({watchlistIds.length})</strong>
            </button>
          </div>
        </div>
      </header>

      {/* 4. Historical Year Bar & Replay Scrubber */}
      <TimelineControls
        monthIndex={monthIndex}
        isPlaying={isPlaying}
        speed={speed}
        activeEvent={activeEvent}
        events={MARKET_EVENTS}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onChangeMonth={(m) => {
          setMonthIndex(m);
          if (m >= TOTAL_MONTHS - 1) setIsPlaying(false);
        }}
        onChangeSpeed={setSpeed}
        onReset={() => {
          setMonthIndex(0);
          setIsPlaying(true);
        }}
      />

      {/* 5. Active Tracker View */}
      <main className="workspace">
        {activeTab === 'RANKINGS' && (
          <MarketTable
            companies={dataset.companies}
            monthIndex={monthIndex}
            macro={currMacro}
            currency={currency}
            comparedIds={comparedIds}
            watchlistIds={watchlistIds}
            onToggleCompare={handleToggleCompare}
            onToggleWatchlist={handleToggleWatchlist}
            onSelectCompany={setSelectedCompanyId}
          />
        )}

        {activeTab === 'MARKETS' && (
          <MarketsOverview
            companies={dataset.companies}
            monthIndex={monthIndex}
            macro={currMacro}
            prevMonthMacro={prevMonthMacro}
            prevYearMacro={prevYearMacro}
            ytdBaseMacro={ytdBaseMacro}
            currency={currency}
            events={MARKET_EVENTS}
            onSelectCompany={setSelectedCompanyId}
            onJumpMonth={(m) => {
              setIsPlaying(false);
              setMonthIndex(m);
            }}
          />
        )}

        {activeTab === 'CHART' && (
          <TerminalChart
            companies={dataset.companies}
            companyMap={dataset.companyMap}
            macro={dataset.macro}
            events={MARKET_EVENTS}
            monthIndex={monthIndex}
            currency={currency}
            comparedIds={comparedIds}
            onSetComparedIds={setComparedIds}
            onSelectCompany={setSelectedCompanyId}
          />
        )}

        {activeTab === 'MAP' && (
          <SectorHeatmap
            companies={dataset.companies}
            monthIndex={monthIndex}
            currency={currency}
            usdToVsd={currMacro.usdToVsd}
            onSelectCompany={setSelectedCompanyId}
          />
        )}
      </main>

      {/* Diegetic Exchange Footer */}
      <footer className="exchange-footer">
        <div className="exchange-footer-inner">
          <span>
            © 2026 Kalon City Securities Exchange Ltd. (KCSE) · Kalon 4, Kalon One Plaza, Kalon Bay, Republic of Vennsa · Tel +83-2-5500-4000
          </span>
          <span className="mono">
            Historical Registry: 31/01/2000 – 31/12/2026 · Member WFE · APEC Exchanges · Reserve Bank of Vennsa Clearing Partner
          </span>
        </div>
      </footer>

      {/* Security Tearsheet Drawer */}
      {selectedCompany && (
        <CompanyModal
          company={selectedCompany}
          allCompanies={dataset.companies}
          monthIndex={monthIndex}
          macro={dataset.macro}
          currency={currency}
          isCompared={comparedIds.includes(selectedCompany.def.id)}
          isWatched={watchlistIds.includes(selectedCompany.def.id)}
          onToggleCompare={handleToggleCompare}
          onToggleWatchlist={handleToggleWatchlist}
          onSelectCompany={setSelectedCompanyId}
          onClose={() => setSelectedCompanyId(null)}
        />
      )}

      {/* Watchlist Drawer */}
      {watchlistOpen && (
        <WatchlistDrawer
          watchlistIds={watchlistIds}
          companyMap={dataset.companyMap}
          monthIndex={monthIndex}
          currency={currency}
          usdToVsd={currMacro.usdToVsd}
          onToggleWatchlist={handleToggleWatchlist}
          onSelectCompany={setSelectedCompanyId}
          onChartWatchlist={() => {
            setComparedIds(watchlistIds.slice(0, 6));
            setWatchlistOpen(false);
            setActiveTab('CHART');
          }}
          onClose={() => setWatchlistOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
