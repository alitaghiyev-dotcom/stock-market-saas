'use client';

import React, { useState, useEffect } from 'react';
import { MARKET_NEWS, NewsItem } from '../data/stocks';
import { Newspaper, RefreshCw, ExternalLink } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { translateNewsItem, translateRelativeTime, translateSentiment } from '../lib/i18n';

interface NewsSentimentFeedProps {
  selectedSymbol?: string;
  onSelectSymbol?: (symbol: string) => void;
}

export default function NewsSentimentFeed({
  selectedSymbol,
  onSelectSymbol,
}: NewsSentimentFeedProps) {
  const { lang, t } = usePreferences();

  const [newsList, setNewsList] = useState<NewsItem[]>(MARKET_NEWS);
  const [dataSource, setDataSource] = useState<'baseline' | 'live'>('baseline');
  const [filterMode, setFilterMode] = useState<'all' | 'symbol'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/news');
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.news) && data.news.length > 0) {
          setNewsList(data.news);
          setDataSource(data.source === 'live' ? 'live' : 'baseline');
        }
      } catch {
        // Retain fallback wire silently
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/news');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.news) && data.news.length > 0) {
          setNewsList(data.news);
          setDataSource(data.source === 'live' ? 'live' : 'baseline');
        }
      }
    } catch {
      // ignore error
    } finally {
      setIsRefreshing(false);
    }
  };

  const displayedNews =
    filterMode === 'symbol' && selectedSymbol
      ? newsList.filter(
          (item) => item.relatedSymbol.toUpperCase() === selectedSymbol.toUpperCase()
        )
      : newsList;

  const badgeStyle = (sentiment: NewsItem['sentiment']) => {
    if (sentiment === 'Bullish') {
      return 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60';
    }
    if (sentiment === 'Bearish') {
      return 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/60';
    }
    return 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60';
  };

  return (
    <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl overflow-hidden transition-colors shadow-xs dark:shadow-none">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
            <Newspaper className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t.news.title}
            </h3>
            <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
              {dataSource === 'live' ? t.news.liveFeed : t.news.marketWire}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedSymbol && (
            <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {t.news.allMarket}
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('symbol')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  filterMode === 'symbol'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {selectedSymbol} {t.news.onlySuffix}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            title={t.news.refreshTitle}
            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Articles */}
      <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
        {(displayedNews.length > 0 ? displayedNews : newsList).map((item) => {
          const localized = translateNewsItem(item, lang);
          return (
            <article
              key={item.id}
              className="p-4 sm:px-5 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                  {onSelectSymbol ? (
                    <button
                      type="button"
                      onClick={() => onSelectSymbol(item.relatedSymbol)}
                      className="font-mono font-semibold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                    >
                      {item.relatedSymbol}
                    </button>
                  ) : (
                    <span className="font-mono font-semibold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                      {item.relatedSymbol}
                    </span>
                  )}
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">{item.source}</span>
                  <span>•</span>
                  <span>{translateRelativeTime(item.time, lang)}</span>
                </div>

                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-medium border ${badgeStyle(
                    item.sentiment
                  )}`}
                >
                  {translateSentiment(item.sentiment, lang)} ({item.score}%)
                </span>
              </div>

              <h4 className="text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-snug">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:underline"
                  >
                    <span>{localized.title}</span>
                    <ExternalLink className="w-3 h-3 text-zinc-400 shrink-0" />
                  </a>
                ) : (
                  localized.title
                )}
              </h4>

              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                {localized.summary}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
