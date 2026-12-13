'use client';

import React, { useState } from 'react';
import { StockData } from '../data/stocks';
import { Star } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { translateSector } from '../lib/i18n';

interface WatchlistProps {
  stocks: StockData[];
  selectedSymbol: string;
  onSelectStock: (symbol: string) => void;
  starredSymbols: string[];
  onToggleStar: (symbol: string) => void;
  searchFilter?: string;
}

export default function Watchlist({
  stocks,
  selectedSymbol,
  onSelectStock,
  starredSymbols,
  onToggleStar,
  searchFilter = '',
}: WatchlistProps) {
  const { lang, t } = usePreferences();
  const [filter, setFilter] = useState<'all' | 'starred' | 'gainers'>('all');

  const q = searchFilter.trim().toLowerCase();
  const filteredStocks = stocks.filter((stock) => {
    if (filter === 'starred' && !starredSymbols.includes(stock.symbol)) return false;
    if (filter === 'gainers' && stock.changePercent <= 0) return false;
    if (q) {
      return (
        stock.symbol.toLowerCase().includes(q) ||
        stock.name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl flex flex-col h-full overflow-hidden transition-colors shadow-xs dark:shadow-none">
      {/* Header & Controls */}
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800/80 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {t.watchlist.title}
          </span>
          <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 tabular-nums">
            {stocks.length}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1 bg-zinc-100 dark:bg-zinc-900 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800/70">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`py-1 px-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer truncate ${
              filter === 'all'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {t.common.all}
          </button>
          <button
            type="button"
            onClick={() => setFilter('starred')}
            className={`py-1 px-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer truncate ${
              filter === 'starred'
                ? 'bg-white dark:bg-zinc-800 text-amber-600 dark:text-amber-300 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {t.common.watchlist}
          </button>
          <button
            type="button"
            onClick={() => setFilter('gainers')}
            className={`py-1 px-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer truncate ${
              filter === 'gainers'
                ? 'bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {t.common.gainers}
          </button>
        </div>
      </div>

      {/* Asset List */}
      <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/50">
        {filteredStocks.length === 0 ? (
          <div className="p-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
            {t.watchlist.empty}
          </div>
        ) : (
          filteredStocks.map((stock) => {
            const isSelected = stock.symbol === selectedSymbol;
            const isStarred = starredSymbols.includes(stock.symbol);
            const isPositive = stock.changePercent >= 0;

            return (
              <div
                key={stock.symbol}
                onClick={() => onSelectStock(stock.symbol)}
                className={`px-4 py-3 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-zinc-100 dark:bg-zinc-900 border-l-2 border-l-zinc-900 dark:border-l-zinc-100'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50 border-l-2 border-l-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleStar(stock.symbol);
                    }}
                    className="text-zinc-400 dark:text-zinc-600 hover:text-amber-500 dark:hover:text-amber-400 transition-colors cursor-pointer shrink-0"
                    aria-label={`Toggle star ${stock.symbol}`}
                  >
                    <Star
                      size={13}
                      className={isStarred ? 'fill-amber-400 text-amber-400' : ''}
                    />
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {stock.symbol}
                      </span>
                      <span className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate max-w-[90px]">
                        {stock.name}
                      </span>
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-500 truncate mt-0.5">
                      {translateSector(stock.sector, lang)}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
                    ${stock.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div
                    className={`font-mono text-[11px] font-medium tabular-nums ${
                      isPositive
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {stock.changePercent.toFixed(2)}%
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
