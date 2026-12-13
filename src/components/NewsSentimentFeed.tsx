'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { MARKET_NEWS, NewsItem } from '../data/stocks';
import { Newspaper, RefreshCw, ExternalLink, Clock } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { translateNewsItem, translateRelativeTime, translateSentiment } from '../lib/i18n';
import AssetIcon from './AssetIcon';

interface NewsSentimentFeedProps {
  selectedSymbol?: string;
  onSelectSymbol?: (symbol: string) => void;
}

function NewsThumb({ src, alt, symbol }: { src?: string; alt: string; symbol: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-20 h-16 sm:w-28 sm:h-20 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center gap-1 shrink-0">
        <AssetIcon symbol={symbol} size="sm" />
        <span className="text-[9px] font-mono text-zinc-500 dark:text-zinc-400">{symbol}</span>
      </div>
    );
  }

  return (
    <div className="relative w-20 h-16 sm:w-28 sm:h-20 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 shrink-0">
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes="112px"
        className="object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  );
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

  const fetchNews = async (mode: 'all' | 'symbol', sym?: string) => {
    const endpoint =
      mode === 'symbol' && sym
        ? `/api/news?symbol=${encodeURIComponent(sym)}`
        : '/api/news';
    const res = await fetch(endpoint);
    if (!res.ok) return null;
    return res.json();
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchNews(filterMode, selectedSymbol);
        if (!cancelled && data && Array.isArray(data.news) && data.news.length > 0) {
          setNewsList(data.news);
          setDataSource(String(data.source || '').startsWith('live') ? 'live' : 'baseline');
        }
      } catch {
        // Retain fallback wire silently
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filterMode, selectedSymbol]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const data = await fetchNews(filterMode, selectedSymbol);
      if (data && Array.isArray(data.news) && data.news.length > 0) {
        setNewsList(data.news);
        setDataSource(String(data.source || '').startsWith('live') ? 'live' : 'baseline');
      }
    } catch {
      // ignore error
    } finally {
      setIsRefreshing(false);
    }
  };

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
            <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5">
              {dataSource === 'live' && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              )}
              {dataSource === 'live'
                ? lang === 'tr'
                  ? 'Canlı Finansal Haber Akışı • Günlük Güncel'
                  : 'Live Financial Wire • Daily Updated'
                : t.news.marketWire}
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

      {/* Articles with real thumbnails & source links */}
      <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
        {newsList.map((item) => {
          const localized = translateNewsItem(item, lang);
          return (
            <article
              key={item.id}
              className="p-3.5 sm:px-5 sm:py-4 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors flex items-start gap-3 sm:gap-4"
            >
              {/* Thumbnail */}
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 block hover:opacity-90 transition-opacity"
                >
                  <NewsThumb src={item.imageUrl} alt={localized.title} symbol={item.relatedSymbol} />
                </a>
              ) : (
                <NewsThumb src={item.imageUrl} alt={localized.title} symbol={item.relatedSymbol} />
              )}

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 flex-wrap">
                    {onSelectSymbol ? (
                      <button
                        type="button"
                        onClick={() => onSelectSymbol(item.relatedSymbol)}
                        className="inline-flex items-center gap-1 font-mono font-semibold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                      >
                        <AssetIcon symbol={item.relatedSymbol} size="xs" />
                        <span>{item.relatedSymbol}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono font-semibold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                        <AssetIcon symbol={item.relatedSymbol} size="xs" />
                        <span>{item.relatedSymbol}</span>
                      </span>
                    )}
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                      {item.source}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-zinc-400 dark:text-zinc-500">
                      <Clock className="w-3 h-3" />
                      {translateRelativeTime(item.time, lang)}
                    </span>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-medium border shrink-0 ${badgeStyle(
                      item.sentiment
                    )}`}
                  >
                    {translateSentiment(item.sentiment, lang)} ({item.score}%)
                  </span>
                </div>

                <h4 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1.5 hover:underline decoration-zinc-400 underline-offset-2"
                    >
                      <span>{localized.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                    </a>
                  ) : (
                    localized.title
                  )}
                </h4>

                {item.url && (
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {lang === 'tr' ? 'Kaynak:' : 'Source:'} {item.source}
                    </span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white inline-flex items-center gap-1 shrink-0"
                    >
                      <span>{lang === 'tr' ? 'Habere Git' : 'Read Article'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
