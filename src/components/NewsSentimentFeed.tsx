'use client';

import React, { useState, useEffect } from 'react';
import { MARKET_NEWS, NewsItem } from '../data/stocks';
import { RefreshCw, ExternalLink } from 'lucide-react';

interface NewsSentimentFeedProps {
  selectedSymbol?: string;
  onSelectSymbol?: (symbol: string) => void;
}

export const NewsSentimentFeed: React.FC<NewsSentimentFeedProps> = ({
  selectedSymbol,
  onSelectSymbol,
}) => {
  const [news, setNews] = useState<NewsItem[]>(MARKET_NEWS);
  const [source, setSource] = useState<string>('loading');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [filterByStock, setFilterByStock] = useState<boolean>(false);

  const handleManualRefresh = async () => {
    setIsLoading(true);
    try {
      const qs = filterByStock && selectedSymbol ? `?symbol=${encodeURIComponent(selectedSymbol)}` : '';
      const res = await fetch(`/api/news${qs}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.news) && data.news.length > 0) {
          setNews(data.news);
          setSource(data.source || 'live');
        }
      }
    } catch {
      // Keep fallback news
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qs = filterByStock && selectedSymbol ? `?symbol=${encodeURIComponent(selectedSymbol)}` : '';
        const res = await fetch(`/api/news${qs}`);
        if (!cancelled && res.ok) {
          const data = await res.json();
          if (!cancelled && Array.isArray(data.news) && data.news.length > 0) {
            setNews(data.news);
            setSource(data.source || 'live');
          }
        }
      } catch {
        // Keep fallback news
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [filterByStock, selectedSymbol]);

  return (
    <div className="bg-[#121215] border border-zinc-800/70 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-zinc-800/60">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-white text-xs tracking-tight">Market News &amp; Wire</h3>
          <span className="text-[10px] text-zinc-400 font-mono">
            / {source.startsWith('live') ? 'Live API Feed' : 'Market Wire'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {selectedSymbol && (
            <button
              onClick={() => setFilterByStock(!filterByStock)}
              className={`px-2 py-1 rounded text-[11px] font-mono border transition ${
                filterByStock
                  ? 'bg-zinc-800 text-white border-zinc-600'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
              }`}
            >
              {filterByStock ? `${selectedSymbol} Only` : 'All Market'}
            </button>
          )}
          <button
            onClick={handleManualRefresh}
            disabled={isLoading}
            className="flex items-center gap-1 px-2 py-1 text-[11px] rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition disabled:opacity-50"
            title="Refresh live news"
          >
            <RefreshCw size={11} className={isLoading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {news.map((item) => {
          const isBullish = item.sentiment === 'Bullish';
          const isBearish = item.sentiment === 'Bearish';
          return (
            <div
              key={item.id}
              className="p-3 rounded-lg bg-zinc-900/40 hover:bg-zinc-800/40 border border-zinc-800/50 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  {item.relatedSymbol && (
                    <button
                      onClick={() => onSelectSymbol && onSelectSymbol(item.relatedSymbol)}
                      className="font-mono font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 px-1.5 py-0.5 rounded transition text-[10px]"
                    >
                      ${item.relatedSymbol}
                    </button>
                  )}
                  <span className="text-zinc-400">{item.source}</span>
                  <span className="text-zinc-600">•</span>
                  <span className="text-zinc-400 font-mono text-[10px]">{item.time}</span>
                </div>
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-zinc-200 hover:text-white leading-snug inline-flex items-center gap-1.5 group"
                  >
                    <span>{item.title}</span>
                    <ExternalLink size={11} className="text-zinc-500 group-hover:text-zinc-300 flex-shrink-0" />
                  </a>
                ) : (
                  <h4 className="text-xs font-medium text-zinc-200 leading-snug">
                    {item.title}
                  </h4>
                )}
                <p className="text-[11px] text-zinc-400 leading-relaxed">{item.summary}</p>
              </div>

              <div className="flex-shrink-0 flex items-center gap-2">
                <span
                  className={`text-[11px] font-mono font-medium ${
                    isBullish ? 'text-emerald-400' : isBearish ? 'text-rose-400' : 'text-zinc-400'
                  }`}
                >
                  {item.sentiment} ({item.score})
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
