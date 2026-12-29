import React from 'react';
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import type { MarketEvent } from '../types';
import {
  formatMonthLabel,
  formatVennsaDate,
  TOTAL_MONTHS,
  START_YEAR,
  END_YEAR,
} from '../data/macro';

interface TimelineControlsProps {
  monthIndex: number;
  isPlaying: boolean;
  speed: number;
  activeEvent: MarketEvent | null;
  events: MarketEvent[];
  onTogglePlay: () => void;
  onChangeMonth: (m: number) => void;
  onChangeSpeed: (s: number) => void;
  onReset: () => void;
}

const YEARS: number[] = [];
for (let y = START_YEAR; y <= END_YEAR; y++) YEARS.push(y);

const SPEEDS = [1, 4, 12];

export const TimelineControls: React.FC<TimelineControlsProps> = ({
  monthIndex,
  isPlaying,
  speed,
  activeEvent,
  events,
  onTogglePlay,
  onChangeMonth,
  onChangeSpeed,
  onReset,
}) => {
  const isAtEnd = monthIndex >= TOTAL_MONTHS - 1;
  const activeYear = START_YEAR + Math.floor(monthIndex / 12);

  return (
    <section className="history-bar" aria-label="Historical Registry Date Selector">
      <div className="history-inner">
        {/* Top Row: Clean TradingView-style Historical Replay Bar + Active Dispatch */}
        <div className="history-controls">
          <div className="date-cluster">
            <span className="date-stamp mono">{formatMonthLabel(monthIndex)}</span>
            <span className="date-ddmm mono">{formatVennsaDate(monthIndex)}</span>

            <button
              className="ctrl-btn primary"
              onClick={isAtEnd ? onReset : onTogglePlay}
              style={{ minWidth: 108 }}
            >
              {isAtEnd ? (
                <>
                  <RotateCcw size={12} /> Replay 2000–26
                </>
              ) : isPlaying ? (
                <>
                  <Pause size={12} /> Pause Replay
                </>
              ) : (
                <>
                  <Play size={12} /> Play History
                </>
              )}
            </button>

            <div className="ctrl-group">
              <button
                className="ctrl-seg"
                onClick={() => onChangeMonth(Math.max(0, monthIndex - 1))}
                disabled={monthIndex <= 0}
                title="Previous Month"
              >
                <ChevronLeft size={13} />
              </button>
              <button
                className="ctrl-seg"
                onClick={() => onChangeMonth(Math.min(TOTAL_MONTHS - 1, monthIndex + 1))}
                disabled={isAtEnd}
                title="Next Month"
              >
                <ChevronRight size={13} />
              </button>
            </div>

            <div className="ctrl-group" title="Replay Speed">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  className={`ctrl-seg mono ${speed === s ? 'active' : ''}`}
                  onClick={() => onChangeSpeed(s)}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>

          {activeEvent && (
            <div className="wire-headline" title={`${activeEvent.title} — ${activeEvent.summary}`}>
              <span
                className={`wire-tag ${
                  activeEvent.category === 'crisis'
                    ? 'crisis'
                    : activeEvent.category === 'energy'
                    ? 'energy'
                    : ''
                }`}
              >
                {activeEvent.category}
              </span>
              <span className="mono text-muted" style={{ fontSize: 11, flexShrink: 0 }}>
                {formatMonthLabel(activeEvent.monthIndex)}
              </span>
              <span style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeEvent.title}
              </span>
            </div>
          )}
        </div>

        {/* Hairline Scrub Track */}
        <div className="timeline-track-row">
          <div className="timeline-slider-box">
            <input
              type="range"
              min={0}
              max={TOTAL_MONTHS - 1}
              value={monthIndex}
              onChange={(e) => onChangeMonth(Number(e.target.value))}
              className="timeline-range"
              aria-label="Historical Month Scrubber"
            />
            <div className="timeline-ticks">
              {events.map((ev) => {
                const leftPct = (ev.monthIndex / (TOTAL_MONTHS - 1)) * 100;
                const color =
                  ev.category === 'crisis'
                    ? '#c92a2a'
                    : ev.category === 'vennsa'
                    ? '#0f5c8a'
                    : '#6c7788';
                return (
                  <button
                    key={ev.id}
                    className="timeline-tick"
                    style={{ left: `${leftPct}%`, background: color }}
                    title={`${formatMonthLabel(ev.monthIndex)}: ${ev.title}`}
                    onClick={() => onChangeMonth(ev.monthIndex)}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* CompaniesMarketCap-style Clean 2000–2026 Year Bar */}
        <div className="era-links mono" aria-label="Jump to Year">
          <span className="text-muted" style={{ fontWeight: 600, fontSize: 10.5, fontFamily: 'IBM Plex Sans, sans-serif' }}>
            YEAR:
          </span>
          {YEARS.map((y) => {
            const targetIdx = y === 2000 ? 2 : (y - START_YEAR) * 12 + 11; // Mar 2000 peak or Dec close of year y
            const isSelected = activeYear === y;
            return (
              <button
                key={y}
                className={`era-link mono ${isSelected ? 'active' : ''}`}
                onClick={() => onChangeMonth(Math.min(TOTAL_MONTHS - 1, targetIdx))}
                title={y === 2000 ? 'Jump to Mar 2000' : `Jump to Dec ${y} Close`}
              >
                {y}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
