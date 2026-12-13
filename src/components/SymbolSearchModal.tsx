'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, X, Star, Loader2, ArrowUpRight } from 'lucide-react';
import { StockData, AssetCategory } from '../data/stocks';
import {
  ASSET_CATEGORIES,
  MARKET_CATALOG,
  formatAssetPrice,
} from '../data/marketCatalog';
import { usePreferences } from '../context/PreferencesContext';
import { translateCategoryLabel, translateTypeBadge } from '../lib/i18n';

interface RemoteSearchItem {
  symbol: string;
  yahooSymbol: string;
  name: string;
  exchange: string;
  category: AssetCategory;
  typeBadge: NonNullable<StockData['typeBadge']>;
  sector: string;
}

interface SymbolSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  stocks: Record<string, StockData>;
  selectedSymbol: string;
  starredSymbols: string[];
  onToggleStar: (symbol: string) => void;
  onSelectSymbol: (symbol: string) => void;
  initialCategory?: 'all' | AssetCategory;
  initialQuery?: string;
}

const BADGE_AVATAR_STYLES: Record<AssetCategory, string> = {
  stocks:
    'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950',
  funds:
    'bg-sky-600/15 text-sky-700 dark:text-sky-300 border border-sky-500/30',
  futures:
    'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30',
  forex:
    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30',
  crypto:
    'bg-orange-500/15 text-orange-700 dark:text-orange-300 border border-orange-500/30',
  indices:
    'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30',
  bonds:
    'bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30',
};

const TYPE_PILL_STYLES: Record<AssetCategory, string> = {
  stocks:
    'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  funds:
    'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300',
  futures:
    'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  forex:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  crypto:
    'bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300',
  indices:
    'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
  bonds:
    'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300',
};

export default function SymbolSearchModal({
  isOpen,
  onClose,
  stocks,
  selectedSymbol,
  starredSymbols,
  onToggleStar,
  onSelectSymbol,
  initialCategory = 'all',
  initialQuery = '',
}: SymbolSearchModalProps) {
  const { lang, t } = usePreferences();

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<'all' | AssetCategory>(initialCategory);
  const [remoteResults, setRemoteResults] = useState<RemoteSearchItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const id = setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(id);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      Promise.resolve().then(() => {
        setRemoteResults([]);
        setIsSearching(false);
      });
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`
        );
        const data = await res.json();
        if (!cancelled) {
          setRemoteResults(Array.isArray(data.results) ? data.results : []);
        }
      } catch {
        if (!cancelled) setRemoteResults([]);
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 240);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, category]);

  const localItems = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return MARKET_CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!qLower) return true;
      if (item.symbol.toLowerCase().includes(qLower)) return true;
      if (item.yahooSymbol.toLowerCase().includes(qLower)) return true;
      if (item.name.toLowerCase().includes(qLower)) return true;
      if (item.exchange.toLowerCase().includes(qLower)) return true;
      if (item.aliases?.some((a) => a.toLowerCase().includes(qLower))) return true;
      return false;
    }).map((item) => ({
      symbol: item.symbol,
      yahooSymbol: item.yahooSymbol,
      name: item.name,
      exchange: item.exchange,
      category: item.category,
      typeBadge: item.typeBadge,
      sector: item.sector,
    }));
  }, [query, category]);

  const mergedRows = useMemo(() => {
    if (!query.trim()) return localItems;
    const seen = new Set(localItems.map((i) => i.symbol.toUpperCase()));
    const extra = remoteResults.filter((r) => !seen.has(r.symbol.toUpperCase()));
    return [...localItems, ...extra];
  }, [localItems, remoteResults, query]);

  if (!isOpen) return null;

  const categoriesList: ('all' | AssetCategory)[] = ['all', ...ASSET_CATEGORIES];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 pt-10 sm:pt-16 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-scaleUp flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Title Bar */}
        <div className="px-5 pt-4 pb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t.searchModal.title}
          </span>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-[10px] font-mono text-zinc-400 dark:text-zinc-500">
              {mergedRows.length} {t.searchModal.assetsCount}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              aria-label={t.common.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="px-5 pb-3 border-b border-zinc-200 dark:border-zinc-800/80">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchModal.placeholder}
              className="w-full h-10 pl-10 pr-16 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
            />
            {isSearching ? (
              <Loader2 className="w-4 h-4 animate-spin text-zinc-400 absolute right-3.5" />
            ) : (
              query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-[11px] font-mono text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 absolute right-3 cursor-pointer"
                >
                  ✕
                </button>
              )
            )}
          </div>

          {/* Horizontal Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-3 pb-0.5">
            {categoriesList.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-2xs'
                      : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 border border-zinc-200/70 dark:border-zinc-800'
                  }`}
                >
                  {translateCategoryLabel(cat, lang)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Matching Instruments List */}
        <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/60">
          {mergedRows.length === 0 ? (
            <div className="py-12 px-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
              {isSearching ? t.navbar.searching : t.searchModal.empty}
            </div>
          ) : (
            mergedRows.map((item) => {
              const live = stocks[item.symbol];
              const isSelected = selectedSymbol === item.symbol;
              const isStarred = starredSymbols.includes(item.symbol);
              const up = (live?.changePercent ?? 0) >= 0;

              return (
                <div
                  key={`${item.symbol}-${item.exchange}`}
                  onClick={() => {
                    onSelectSymbol(item.symbol);
                    onClose();
                  }}
                  className={`px-5 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-zinc-100 dark:bg-zinc-900/90'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
                  }`}
                >
                  {/* Left: Icon + Symbol + Full Name + Type Badge */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 ${
                        BADGE_AVATAR_STYLES[item.category]
                      }`}
                    >
                      {item.symbol.replace('.IS', '').replace('1!', '').slice(0, 3)}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {item.symbol}
                        </span>
                        <span
                          className={`text-[9px] sm:text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide ${
                            TYPE_PILL_STYLES[item.category]
                          }`}
                        >
                          {translateTypeBadge(item.typeBadge, lang)}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate max-w-[210px] sm:max-w-[330px] mt-0.5">
                        {item.name}
                      </div>
                    </div>
                  </div>

                  {/* Right: Live Price, Exchange, Star */}
                  <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                    {live ? (
                      <div className="text-right">
                        <div className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                          {formatAssetPrice(live.price, live)}
                        </div>
                        <div
                          className={`font-mono text-[10px] font-medium tabular-nums ${
                            up
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {up ? '+' : ''}
                          {live.changePercent.toFixed(2)}%
                        </div>
                      </div>
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                    )}

                    <span className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
                      {item.exchange}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStar(item.symbol);
                      }}
                      className="p-1 text-zinc-400 dark:text-zinc-600 hover:text-amber-500 dark:hover:text-amber-400 transition-colors cursor-pointer"
                      aria-label={`Star ${item.symbol}`}
                    >
                      <Star
                        size={14}
                        className={isStarred ? 'fill-amber-400 text-amber-400' : ''}
                      />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-5 py-2.5 border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/60 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
          <span>Yahoo Finance &amp; Open ER Live Feed</span>
          <span className="font-mono">{t.searchModal.escHint}</span>
        </div>
      </div>
    </div>
  );
}
