'use client';

import React, { useState } from 'react';
import { StockData, AssetCategory } from '../data/stocks';
import {
  ASSET_CATEGORIES,
  formatAssetPrice,
} from '../data/marketCatalog';
import { Star, Search } from 'lucide-react';
import AssetIcon from './AssetIcon';
import { usePreferences } from '../context/PreferencesContext';
import {
  translateCategoryLabel,
  translateSector,
  translateTypeBadge,
} from '../lib/i18n';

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
  const [category, setCategory] = useState<'all' | AssetCategory>('all');
  const [localQuery, setLocalQuery] = useState('');

  const effectiveQ = (localQuery || searchFilter).trim().toLowerCase();

  const filteredStocks = stocks.filter((stock) => {
    const stockCat = stock.category || 'stocks';
    if (category !== 'all' && stockCat !== category) return false;
    if (filter === 'starred' && !starredSymbols.includes(stock.symbol)) return false;
    if (filter === 'gainers' && stock.changePercent <= 0) return false;
    if (effectiveQ) {
      return (
        stock.symbol.toLowerCase().includes(effectiveQ) ||
        stock.name.toLowerCase().includes(effectiveQ) ||
        (stock.exchange || '').toLowerCase().includes(effectiveQ)
      );
    }
    return true;
  });

  const categoriesList: ('all' | AssetCategory)[] = ['all', ...ASSET_CATEGORIES];

  return (
    <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl flex flex-col max-h-[680px] overflow-hidden transition-colors shadow-xs dark:shadow-none">
      {/* Header & Controls */}
      <div className="px-3.5 py-3 border-b border-zinc-200 dark:border-zinc-800/80 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {t.watchlist.title}
          </span>
          <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 tabular-nums">
            {filteredStocks.length}/{stocks.length}
          </span>
        </div>

        {/* All / Watchlist / Gainers */}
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

        {/* Horizontal Asset Class Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
          {categoriesList.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 border border-zinc-200/70 dark:border-zinc-800'
                }`}
              >
                {translateCategoryLabel(cat, lang)}
              </button>
            );
          })}
        </div>

        {/* Quick Filter Input */}
        <div className="relative">
          <Search className="w-3 h-3 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder={t.watchlist.filterPlaceholder}
            className="w-full h-7 pl-7 pr-6 rounded-md bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
          />
          {localQuery && (
            <button
              type="button"
              onClick={() => setLocalQuery('')}
              className="text-[10px] text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              ✕
            </button>
          )}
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
                className={`px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-zinc-100 dark:bg-zinc-900 border-l-2 border-l-zinc-900 dark:border-l-zinc-100'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50 border-l-2 border-l-transparent'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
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
                      size={12}
                      className={isStarred ? 'fill-amber-400 text-amber-400' : ''}
                    />
                  </button>

                  <AssetIcon symbol={stock.symbol} category={stock.category} size="sm" />

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {stock.symbol}
                      </span>
                      {stock.typeBadge && (
                        <span className="text-[8px] font-mono uppercase px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800/90 text-zinc-500 dark:text-zinc-400 shrink-0">
                          {translateTypeBadge(stock.typeBadge, lang)}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-500 truncate max-w-[130px] mt-0.5">
                      {stock.name || translateSector(stock.sector, lang)}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {formatAssetPrice(stock.price, stock)}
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
