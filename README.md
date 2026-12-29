# Kalon City Securities Exchange (KCSE.vs)

Institutional market capitalization tracker, historical registry (2000–Dec 2026), and global equity terminal for the **Republic of Vennsa** alongside real-world global corporations.

## Live Deployment

> **Live App:** [https://kcse-simulator.vercel.app](https://kcse-simulator.vercel.app)

## Features

- **Market Cap Rankings (`CompaniesMarketCap` format)**: Tracks **28 Vennsan (KCSE) corporations** alongside **global real-world equities** from January 2000 through December 2026, with `Overview`, `Valuation & 52W`, and `Returns & ATH` column modes, 3-year sparklines, SVG flags (including the Republic of Vennsa flag), corporate marks, and CSV export.
- **Historical Registry & Replay (`2000–2026`)**: Clickable year bar (`2000`–`2026`), monthly scrub bar with historical event ticks, and playback controls stopping cleanly at December 2026 (`31/12/2026`).
- **Indices, Movers & Wire**: `KCSE-28 Vennsa Composite`, `KCSE Global 100`, 6 KCSE domestic sector indices, Top Advancers & Decliners (`1M`/`1Y`), Vennsa sovereign macro & 10-Year VGB bond monitor (`RBV`, `USD/VSD`, `DXY`, `CPI`), and the Kalon Financial Wire.
- **Chart Terminal**: Right-axis multi-company & index charting with `Market Cap` vs `% Return (Indexed)`, `Linear` / `Log` scales, `1Y / 3Y / 5Y / 10Y / MAX` timeframes, and bottom-axis historical event markers.
- **Market Map (Squarified Treemap)**: Finviz-style proportional nested sector treemap colored by `1M`, `YTD`, or `1Y` performance.
- **Security Tearsheet & Watchlist**: Click any company to inspect its 52-week range bar, valuation metrics, same-sector peers, and year-by-year annual market capitalization history table.
- **Dual Currency & Theme**: Instant `USD $` ↔ `VSD V$` FX conversion and `Editorial Light` ↔ `Terminal Dark` themes.

## Local Development

```bash
npm install
npm run dev
```

```bash
npm run build
```
