'use client';

import React from 'react';
import { MARKET_INDICES } from '../data/stocks';
import { usePreferences } from '../context/PreferencesContext';
import { translateIndexName } from '../lib/i18n';
import AssetIcon from './AssetIcon';

export interface IndexQuote {
  symbol: string;
  targetSymbol?: string;
  value: string;
  change: string;
  percent: string;
  up: boolean;
}

interface TickerTapeProps {
  indices?: IndexQuote[];
  onSelectTicker?: (symbol: string) => void;
}

export function TickerTape({ indices = MARKET_INDICES, onSelectTicker }: TickerTapeProps) {
  const { lang, t } = usePreferences();

  // Duplicate list twice for seamless infinite right-to-left marquee loop
  const trackItems = [...indices, ...indices];

  return (
    <div className="bg-zinc-100/95 dark:bg-[#09090b] border-b border-zinc-200 dark:border-zinc-800/80 py-1.5 transition-colors relative overflow-hidden">
      <div className="max-w-[1600px] mx-auto flex items-center">
        {/* Live Pill */}
        <div className="shrink-0 pl-3 sm:pl-4 pr-3 mr-2 border-r border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 z-10 bg-zinc-100/95 dark:bg-[#09090b]">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          <span className="font-mono text-[10px] font-semibold text-zinc-600 dark:text-zinc-400 tracking-wider uppercase whitespace-nowrap">
            {t.common.live}
          </span>
        </div>

        {/* Continuous Right-to-Left Infinite Marquee */}
        <div className="marquee-wrapper flex-1 overflow-hidden relative">
          <div className="animate-marquee items-center">
            {trackItems.map((idx, i) => {
              const targetSym = idx.targetSymbol || idx.symbol;
              return (
                <button
                  key={`${idx.symbol}-${i}`}
                  type="button"
                  onClick={() => onSelectTicker?.(targetSym)}
                  className="flex items-center gap-2 text-xs hover:opacity-80 transition-opacity cursor-pointer pr-7 sm:pr-9 shrink-0"
                >
                  <AssetIcon symbol={targetSym} size="xs" />
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300 tracking-wide whitespace-nowrap">
                    {translateIndexName(idx.symbol, lang)}
                  </span>
                  <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100 tabular-nums whitespace-nowrap">
                    {idx.value}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-medium tabular-nums whitespace-nowrap ${
                      idx.up
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {idx.change} ({idx.percent})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TickerTape;
