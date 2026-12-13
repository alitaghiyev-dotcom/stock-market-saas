'use client';

import React from 'react';
import { MARKET_INDICES } from '../data/stocks';
import { usePreferences } from '../context/PreferencesContext';
import { translateIndexName } from '../lib/i18n';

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

  return (
    <div className="bg-zinc-100/90 dark:bg-[#09090b] border-b border-zinc-200 dark:border-zinc-800/80 py-1.5 px-4 overflow-x-auto no-scrollbar transition-colors">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-6 min-w-max">
        <div className="flex items-center gap-6">
          {indices.map((idx) => (
            <button
              key={idx.symbol}
              type="button"
              onClick={() => onSelectTicker?.(idx.targetSymbol || idx.symbol)}
              className="flex items-center gap-2 text-xs hover:opacity-80 transition-opacity cursor-pointer"
            >
              <span className="font-semibold text-zinc-600 dark:text-zinc-400 tracking-wide">
                {translateIndexName(idx.symbol, lang)}
              </span>
              <span className="font-mono font-medium text-zinc-900 dark:text-zinc-200 tabular-nums">
                {idx.value}
              </span>
              <span
                className={`font-mono text-[11px] font-medium tabular-nums ${
                  idx.up
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {idx.change} ({idx.percent})
              </span>
            </button>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[11px] text-zinc-500">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 tracking-wider">
            {t.common.liveFeed}
          </span>
        </div>
      </div>
    </div>
  );
}

export default TickerTape;
