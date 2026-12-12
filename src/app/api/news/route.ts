import { NextRequest, NextResponse } from 'next/server';
import { MARKET_NEWS, NewsItem } from '@/data/stocks';
import { toYahooSymbol } from '@/lib/marketService';

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36';

interface FinnhubNewsItem {
  id?: number | string;
  headline?: string;
  source?: string;
  datetime?: number;
  related?: string;
  summary?: string;
  url?: string;
}

interface YahooNewsItem {
  uuid?: string;
  title?: string;
  publisher?: string;
  providerPublishTime?: number;
  relatedTickers?: string[];
  link?: string;
}

const POSITIVE_WORDS = [
  'surge', 'surges', 'beat', 'beats', 'rally', 'growth', 'record', 'upgrade', 'buy',
  'bull', 'bullish', 'soar', 'soars', 'expand', 'expands', 'gain', 'gains', 'profit',
  'breakout', 'raise', 'raised', 'strong', 'boom', 'outperform', 'great', 'upside'
];

const NEGATIVE_WORDS = [
  'drop', 'drops', 'fall', 'falls', 'miss', 'misses', 'downgrade', 'sell', 'bear',
  'bearish', 'crash', 'warning', 'risk', 'risks', 'lawsuit', 'slump', 'cut', 'cuts',
  'decline', 'weak', 'plunge', 'concern', 'get out', 'selloff', 'loss', 'probe'
];

function scoreHeadlineSentiment(title: string): { sentiment: 'Bullish' | 'Bearish' | 'Neutral'; score: number } {
  const lower = title.toLowerCase();
  let delta = 0;
  for (const w of POSITIVE_WORDS) {
    if (lower.includes(w)) delta += 14;
  }
  for (const w of NEGATIVE_WORDS) {
    if (lower.includes(w)) delta -= 14;
  }

  const score = Math.min(95, Math.max(18, 56 + delta));
  if (score >= 66) return { sentiment: 'Bullish', score };
  if (score <= 42) return { sentiment: 'Bearish', score };
  return { sentiment: 'Neutral', score };
}

function formatRelativeTime(unixSeconds: number): string {
  const diffMin = Math.max(1, Math.floor((Date.now() - unixSeconds * 1000) / 60000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol')?.trim().toUpperCase();
  const finnhubKey = process.env.FINNHUB_API_KEY;

  // 1) Try Finnhub if API key is configured
  if (finnhubKey && (!symbol || (!symbol.includes('BTC') && !symbol.includes('ETH')))) {
    try {
      const today = new Date();
      const weekAgo = new Date(Date.now() - 7 * 86400000);
      const fmt = (d: Date) => d.toISOString().split('T')[0];

      const url = symbol
        ? `https://finnhub.io/api/v1/company-news?symbol=${encodeURIComponent(symbol)}&from=${fmt(weekAgo)}&to=${fmt(today)}&token=${finnhubKey}`
        : `https://finnhub.io/api/v1/news?category=general&token=${finnhubKey}`;

      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const raw = (await res.json()) as FinnhubNewsItem[];
        if (Array.isArray(raw) && raw.length > 0) {
          const news: NewsItem[] = raw.slice(0, 8).map((item, idx) => {
            const { sentiment, score } = scoreHeadlineSentiment(item.headline || '');
            return {
              id: `fh-${item.id || idx}`,
              title: item.headline || 'Market Update',
              source: item.source || 'Finnhub Wire',
              time: item.datetime ? formatRelativeTime(item.datetime) : 'Live',
              relatedSymbol: symbol || item.related || 'MKT',
              sentiment,
              score,
              summary: item.summary || 'Real-time market wire dispatch.',
              url: item.url,
            };
          });
          return NextResponse.json({ news, source: 'live-finnhub' });
        }
      }
    } catch (e) {
      console.error('Finnhub news error:', e);
    }
  }

  // 2) Live Yahoo Finance News (zero-key fallback / primary)
  try {
    const query = symbol ? toYahooSymbol(symbol) : 'NVDA AAPL TSLA stock market';
    const res = await fetch(
      `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
        query
      )}&quotesCount=0&newsCount=8`,
      {
        headers: { 'User-Agent': UA },
        cache: 'no-store',
      }
    );

    if (res.ok) {
      const data = await res.json();
      const rawNews = (data?.news || []) as YahooNewsItem[];
      if (Array.isArray(rawNews) && rawNews.length > 0) {
        const news: NewsItem[] = rawNews.map((item, idx) => {
          const { sentiment, score } = scoreHeadlineSentiment(item.title || '');
          const related = symbol || (Array.isArray(item.relatedTickers) && item.relatedTickers[0]) || 'MKT';
          return {
            id: item.uuid || `yh-${idx}`,
            title: item.title || 'Market Wire Update',
            source: item.publisher || 'Market Wire',
            time: item.providerPublishTime ? formatRelativeTime(item.providerPublishTime) : 'Today',
            relatedSymbol: related.replace('-USD', ''),
            sentiment,
            score,
            summary: `Live wire report from ${item.publisher || 'financial press'} covering ${related}.`,
            url: item.link,
          };
        });
        return NextResponse.json({ news, source: 'live-yahoo' });
      }
    }
  } catch (error) {
    console.error('Yahoo news error:', error);
  }

  return NextResponse.json({ news: MARKET_NEWS, source: 'fallback' });
}

