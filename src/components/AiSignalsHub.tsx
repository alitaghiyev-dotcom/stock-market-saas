'use client';

import React, { useState, useMemo } from 'react';
import { StockData, AssetCategory } from '../data/stocks';
import { ASSET_CATEGORIES, formatAssetPrice } from '../data/marketCatalog';
import { usePreferences } from '../context/PreferencesContext';
import { translateCategoryLabel, translateSentiment, translateTypeBadge } from '../lib/i18n';
import AssetIcon from './AssetIcon';
import AiAnalyst from './AiAnalyst';
import { Search, Cpu, ArrowUpRight, Lock, Sparkles } from 'lucide-react';

interface AiSignalsHubProps {
  stocks: Record<string, StockData>;
  selectedSymbol: string;
  isPro?: boolean;
  onRequirePro?: () => void;
  onSelectSymbol: (symbol: string) => void;
  onOpenInTerminal: (symbol: string) => void;
}

export default function AiSignalsHub({
  stocks,
  selectedSymbol,
  isPro = true,
  onRequirePro,
  onSelectSymbol,
  onOpenInTerminal,
}: AiSignalsHubProps) {
  const { lang, t } = usePreferences();
  const isTr = lang === 'tr';

  const [category, setCategory] = useState<'all' | AssetCategory>('all');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'Bullish' | 'Neutral' | 'Bearish'>('all');
  const [query, setQuery] = useState('');

  const allList = useMemo(() => Object.values(stocks), [stocks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allList
      .filter((s) => {
        if (category !== 'all' && (s.category || 'stocks') !== category) return false;
        if (sentimentFilter !== 'all' && s.aiInsight.sentiment !== sentimentFilter) return false;
        if (q) {
          return (
            s.symbol.toLowerCase().includes(q) ||
            s.name.toLowerCase().includes(q) ||
            (s.exchange || '').toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.aiInsight.sentimentScore - a.aiInsight.sentimentScore);
  }, [allList, category, sentimentFilter, query]);

  const activeStock = stocks[selectedSymbol] || stocks['BTC'] || allList[0];

  const sentimentBadgeClass = (sentiment: StockData['aiInsight']['sentiment']) => {
    if (sentiment === 'Bullish') {
      return 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60';
    }
    if (sentiment === 'Bearish') {
      return 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/60';
    }
    return 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60';
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Header & Filters */}
      <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xs dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-white">
                {t.ai.dedicatedTitle}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.ai.dedicatedSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isTr ? 'Varlık ara (BTC, NVDA...)' : 'Search asset (BTC, NVDA...)'}
                className="w-full h-8 pl-8 pr-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
              />
            </div>

            {activeStock && (
              <button
                type="button"
                onClick={() => onOpenInTerminal(activeStock.symbol)}
                className="h-8 px-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer hover:opacity-90 transition"
              >
                <span className="hidden sm:inline">{isTr ? 'Terminalde Aç' : 'Open Chart'}</span>
                <span className="sm:hidden">{activeStock.symbol}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category & Sentiment Filter Strips */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/70">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(['all', ...ASSET_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {translateCategoryLabel(cat, lang)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800 self-start sm:self-auto shrink-0">
            {(['all', 'Bullish', 'Neutral', 'Bearish'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSentimentFilter(s)}
                className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                  sentimentFilter === s
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {s === 'all' ? t.common.all : translateSentiment(s, lang)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace: Left Signal Cards Grid + Right Live AiAnalyst & Copilot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Signal Cards Grid */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[680px] overflow-y-auto pr-0.5">
            {(isPro ? filtered : filtered.slice(0, 4)).map((s) => {
              const isSelected = s.symbol === activeStock?.symbol;
              const isUp = s.changePercent >= 0;
              return (
                <button
                  key={s.symbol}
                  type="button"
                  onClick={() => onSelectSymbol(s.symbol)}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-900 dark:border-zinc-200 ring-1 ring-zinc-900/20 dark:ring-zinc-200/20'
                      : 'bg-white dark:bg-[#121215] border-zinc-200 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AssetIcon symbol={s.symbol} category={s.category} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">
                            {s.symbol}
                          </span>
                          {s.typeBadge && (
                            <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                              {translateTypeBadge(s.typeBadge, lang)}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate max-w-[150px]">
                          {s.name}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                        {formatAssetPrice(s.price, s)}
                      </div>
                      <div
                        className={`font-mono text-[11px] font-medium tabular-nums ${
                          isUp
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isUp ? '+' : ''}
                        {s.changePercent.toFixed(2)}%
                      </div>
                    </div>
                  </div>

                  {/* Sentiment Score Bar */}
                  <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/70 flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium border ${sentimentBadgeClass(
                        s.aiInsight.sentiment
                      )}`}
                    >
                      {translateSentiment(s.aiInsight.sentiment, lang)}
                    </span>

                    <div className="flex items-center gap-2 flex-1 max-w-[140px]">
                      <div className="flex-1 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            s.aiInsight.sentiment === 'Bullish'
                              ? 'bg-emerald-500'
                              : s.aiInsight.sentiment === 'Bearish'
                                ? 'bg-rose-500'
                                : 'bg-amber-500'
                          }`}
                          style={{ width: `${s.aiInsight.sentimentScore}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] font-semibold text-zinc-700 dark:text-zinc-300 tabular-nums">
                        {s.aiInsight.sentimentScore}%
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}

            {filtered.length === 0 && (
              <div className="sm:col-span-2 p-8 text-center text-xs text-zinc-500 dark:text-zinc-400 bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 rounded-xl">
                {t.watchlist.empty}
              </div>
            )}
          </div>

          {!isPro && filtered.length > 4 && (
            <div className="p-4 rounded-xl bg-zinc-900 dark:bg-[#141418] text-white border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold">
                    {isTr
                      ? `Basic planda ilk 4 sinyal gösteriliyor (+${filtered.length - 4} enstrüman kilitli)`
                      : `Basic plan shows top 4 signals (+${filtered.length - 4} instruments locked)`}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {isTr
                      ? '80+ enstrümanın tüm AI sinyallerini ve sınırsız Copilot sohbetini açmak için ücretsiz 30 günlük Pro Trader demosunu başlatın.'
                      : 'Activate the free 30-day Pro Trader demo to unlock all 80+ AI signals and unlimited Copilot chat.'}
                  </p>
                </div>
              </div>
              {onRequirePro && (
                <button
                  type="button"
                  onClick={onRequirePro}
                  className="px-3.5 py-2 rounded-lg bg-white text-zinc-950 hover:bg-zinc-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isTr ? 'Pro Trader\'a Geç' : 'Upgrade to Pro'}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Selected Asset Full AI Analysis & Copilot */}
        <div className="lg:col-span-5 xl:col-span-4 min-h-[540px]">
          {activeStock && (
            <AiAnalyst
              key={`${activeStock.symbol}-${lang}`}
              stock={activeStock}
              isPro={isPro}
              onRequirePro={onRequirePro}
            />
          )}
        </div>
      </div>
    </div>
  );
}
