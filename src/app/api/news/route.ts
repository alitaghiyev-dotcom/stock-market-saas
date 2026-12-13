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
  image?: string;
}

interface YahooThumbnailRes {
  url?: string;
  width?: number;
  height?: number;
}

interface YahooNewsItem {
  uuid?: string;
  title?: string;
  publisher?: string;
  providerPublishTime?: number;
  relatedTickers?: string[];
  link?: string;
  thumbnail?: {
    resolutions?: YahooThumbnailRes[];
  };
}

const POSITIVE_WORDS = [
  'surge', 'surges', 'beat', 'beats', 'rally', 'growth', 'record', 'upgrade', 'buy',
  'bull', 'bullish', 'soar', 'soars', 'expand', 'expands', 'gain', 'gains', 'profit',
  'breakout', 'raise', 'raised', 'strong', 'boom', 'outperform', 'rebound', 'upside',
];

const NEGATIVE_WORDS = [
  'drop', 'drops', 'fall', 'falls', 'miss', 'misses', 'downgrade', 'sell', 'bear',
  'bearish', 'crash', 'warning', 'risk', 'risks', 'lawsuit', 'slump', 'cut', 'cuts',
  'decline', 'weak', 'plunge', 'concern', 'pain', 'selloff', 'loss', 'probe', 'mistake',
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

function pickBestThumbnail(item: YahooNewsItem): string | undefined {
  const res = item.thumbnail?.resolutions;
  if (!Array.isArray(res) || res.length === 0) return undefined;
  // Prefer medium-high resolution (width >= 300) for crisp cards without huge payloads
  const sorted = [...res]
    .filter((r) => typeof r.url === 'string' && r.url.startsWith('https://'))
    .sort((a, b) => (a.width || 0) - (b.width || 0));
  if (sorted.length === 0) return undefined;
  const preferred = sorted.find((r) => (r.width || 0) >= 300) || sorted[sorted.length - 1];
  return preferred?.url;
}

function mapSymbolToYahooNewsQuery(sym: string): string {
  const upper = sym.toUpperCase();
  if (upper === 'BTC') return 'bitcoin';
  if (upper === 'ETH') return 'ethereum';
  if (upper === 'SOL') return 'solana';
  if (upper === 'XRP') return 'ripple';
  if (upper === 'XAUUSD') return 'GC=F';
  if (upper === 'WTI') return 'CL=F';
  return toYahooSymbol(upper);
}

async function fetchYahooNewsForQuery(query: string, fallbackSymbol: string, count = 4): Promise<NewsItem[]> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
        query
      )}&quotesCount=0&newsCount=${count}`,
      {
        headers: { 'User-Agent': UA },
        cache: 'no-store',
      }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const rawNews = (data?.news || []) as YahooNewsItem[];
    if (!Array.isArray(rawNews)) return [];

    return rawNews
      .filter((item) => Boolean(item.title && item.link))
      .map((item, idx) => {
        const { sentiment, score } = scoreHeadlineSentiment(item.title || '');
        const rawRelated =
          (Array.isArray(item.relatedTickers) && item.relatedTickers[0]) || fallbackSymbol;
        const cleanRelated = rawRelated
          .replace('-USD', '')
          .replace('=F', '')
          .replace('^', '')
          .toUpperCase();
        const relatedSymbol =
          fallbackSymbol === 'BTC' || fallbackSymbol === 'ETH'
            ? fallbackSymbol
            : cleanRelated || fallbackSymbol;
        const pub = item.publisher || 'Financial Wire';
        const publishedAt = item.providerPublishTime || Math.floor(Date.now() / 1000);

        return {
          id: item.uuid || `yh-${query}-${idx}`,
          title: item.title || 'Market Wire Update',
          source: pub,
          time: formatRelativeTime(publishedAt),
          relatedSymbol,
          sentiment,
          score,
          summary: `${pub} — ${relatedSymbol}`,
          url: item.link,
          imageUrl: pickBestThumbnail(item),
          publishedAt,
        };
      });
  } catch {
    return [];
  }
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
          const news: NewsItem[] = raw.slice(0, 10).map((item, idx) => {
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
              imageUrl: item.image && item.image.startsWith('https://') ? item.image : undefined,
              publishedAt: item.datetime,
            };
          });
          return NextResponse.json({ news, source: 'live-finnhub' });
        }
      }
    } catch (e) {
      console.error('Finnhub news error:', e);
    }
  }

  // 2) Live Yahoo Finance News (parallel multi-asset queries for fresh daily coverage + real images)
  try {
    const queries: { q: string; sym: string; count: number }[] = symbol
      ? [{ q: mapSymbolToYahooNewsQuery(symbol), sym: symbol, count: 8 }]
      : [
          { q: 'bitcoin', sym: 'BTC', count: 3 },
          { q: 'NVDA', sym: 'NVDA', count: 3 },
          { q: 'AAPL', sym: 'AAPL', count: 2 },
          { q: 'GC=F', sym: 'XAUUSD', count: 2 },
          { q: 'SPY', sym: 'SPY', count: 3 },
          { q: 'ethereum', sym: 'ETH', count: 2 },
        ];

    const batches = await Promise.all(
      queries.map(({ q, sym, count }) => fetchYahooNewsForQuery(q, sym, count))
    );

    const seen = new Set<string>();
    const combined: NewsItem[] = [];
    for (const batch of batches) {
      for (const item of batch) {
        const key = item.title.trim().toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        combined.push(item);
      }
    }

    combined.sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0));

    if (combined.length > 0) {
      return NextResponse.json({
        news: combined.slice(0, 12),
        source: 'live-yahoo',
        updatedAt: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error('Yahoo news error:', error);
  }

  return NextResponse.json({ news: MARKET_NEWS, source: 'fallback' });
}
