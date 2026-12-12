import { INITIAL_STOCKS, MARKET_INDICES, StockData } from '../data/stocks';

export type TimeframeKey = '1D' | '1W' | '1M' | '1Y';

export interface ChartPoint {
  time: string;
  price: number;
  volume: number;
  ma20?: number;
}

export interface IndexQuote {
  symbol: string;
  value: string;
  change: string;
  percent: string;
  up: boolean;
}

const YAHOO_SYMBOL_MAP: Record<string, string> = {
  BTC: 'BTC-USD',
  ETH: 'ETH-USD',
};

const TIMEFRAME_PARAMS: Record<TimeframeKey, { range: string; interval: string }> = {
  '1D': { range: '1d', interval: '15m' },
  '1W': { range: '5d', interval: '1h' },
  '1M': { range: '1mo', interval: '1d' },
  '1Y': { range: '1y', interval: '1wk' },
};

const INDEX_SYMBOLS: { display: string; yahoo: string; suffix?: string }[] = [
  { display: 'S&P 500', yahoo: '^GSPC' },
  { display: 'NASDAQ', yahoo: '^IXIC' },
  { display: 'DOW JONES', yahoo: '^DJI' },
  { display: 'RUSSELL 2000', yahoo: '^RUT' },
  { display: '10Y YIELD', yahoo: '^TNX', suffix: '%' },
  { display: 'VIX VOLATILITY', yahoo: '^VIX' },
];

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36';

export function toYahooSymbol(displaySymbol: string): string {
  const upper = displaySymbol.toUpperCase().trim();
  return YAHOO_SYMBOL_MAP[upper] ?? upper;
}

function formatCompactNumber(value: number, prefix = ''): string {
  if (!Number.isFinite(value) || value <= 0) return 'N/A';
  if (value >= 1e12) return `${prefix}${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `${prefix}${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${prefix}${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `${prefix}${(value / 1e3).toFixed(1)}K`;
  return `${prefix}${value.toFixed(0)}`;
}

function formatTimestamp(tsSec: number, tf: TimeframeKey): string {
  const d = new Date(tsSec * 1000);
  if (tf === '1D') {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/New_York' });
  }
  if (tf === '1W') {
    return d.toLocaleDateString('en-US', { weekday: 'short', hour: '2-digit', hour12: false, timeZone: 'America/New_York' });
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

function computeSMA20(points: { time: string; price: number; volume: number }[]): ChartPoint[] {
  return points.map((pt, idx) => {
    const start = Math.max(0, idx - 19);
    const slice = points.slice(start, idx + 1);
    const avg = slice.reduce((acc, p) => acc + p.price, 0) / slice.length;
    return {
      ...pt,
      ma20: Number(avg.toFixed(2)),
    };
  });
}

interface YahooChartResult {
  meta: {
    regularMarketPrice?: number;
    chartPreviousClose?: number;
    previousClose?: number;
    regularMarketChangePercent?: number;
    regularMarketDayHigh?: number;
    regularMarketDayLow?: number;
    regularMarketVolume?: number;
    fiftyTwoWeekHigh?: number;
    fiftyTwoWeekLow?: number;
    longName?: string;
    shortName?: string;
    exchangeName?: string;
    fullExchangeName?: string;
    instrumentType?: string;
  };
  timestamp?: number[];
  indicators?: {
    quote?: {
      open?: (number | null)[];
      close?: (number | null)[];
      volume?: (number | null)[];
    }[];
  };
}

async function fetchYahooChart(yahooSymbol: string, tf: TimeframeKey): Promise<YahooChartResult> {
  const { range, interval } = TIMEFRAME_PARAMS[tf];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    yahooSymbol
  )}?interval=${interval}&range=${range}`;

  const res = await fetch(url, {
    headers: { 'User-Agent': UA },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Yahoo chart request failed (${res.status}) for ${yahooSymbol}`);
  }

  const json = await res.json();
  const result = json?.chart?.result?.[0] as YahooChartResult | undefined;
  if (!result || !result.meta) {
    throw new Error(`No chart data returned for ${yahooSymbol}`);
  }
  return result;
}

async function fetchFinnhubQuote(displaySymbol: string): Promise<{
  c: number;
  d: number;
  dp: number;
  h: number;
  l: number;
  o: number;
} | null> {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey || displaySymbol === 'BTC' || displaySymbol === 'ETH') return null;

  try {
    const res = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(displaySymbol)}&token=${apiKey}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || typeof data.c !== 'number' || data.c === 0) return null;
    return data;
  } catch {
    return null;
  }
}

function parseSeriesFromYahoo(result: YahooChartResult, tf: TimeframeKey): ChartPoint[] {
  const timestamps = result.timestamp || [];
  const quote = result.indicators?.quote?.[0] || {};
  const closes = quote.close || [];
  const volumes = quote.volume || [];

  const rawPoints: { time: string; price: number; volume: number }[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const c = closes[i];
    if (typeof c === 'number' && Number.isFinite(c)) {
      const vol = volumes[i];
      rawPoints.push({
        time: formatTimestamp(timestamps[i], tf),
        price: Number(c.toFixed(2)),
        volume: typeof vol === 'number' && Number.isFinite(vol) ? vol : 0,
      });
    }
  }

  if (rawPoints.length === 0) return [];
  const maxPoints = 48;
  const step = rawPoints.length > maxPoints ? Math.ceil(rawPoints.length / maxPoints) : 1;
  const sampled = rawPoints.filter((_, idx) => idx % step === 0 || idx === rawPoints.length - 1);
  return computeSMA20(sampled);
}

/**
 * Fetches live quote + historical series for a single symbol.
 * Merges optional Finnhub real-time quote when FINNHUB_API_KEY is present.
 */
export async function fetchLiveStock(
  displaySymbol: string,
  timeframe: TimeframeKey = '1D'
): Promise<StockData> {
  const upper = displaySymbol.toUpperCase().trim();
  const yahooSym = toYahooSymbol(upper);
  const base = INITIAL_STOCKS[upper];

  const [yahooResult, finnhubQuote] = await Promise.all([
    fetchYahooChart(yahooSym, timeframe),
    fetchFinnhubQuote(upper),
  ]);

  const meta = yahooResult.meta;
  const series = parseSeriesFromYahoo(yahooResult, timeframe);

  const price = finnhubQuote?.c ?? meta.regularMarketPrice ?? base?.price ?? 0;
  const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? price;
  const firstOpen = yahooResult.indicators?.quote?.[0]?.open?.find((v) => typeof v === 'number');
  const open = finnhubQuote?.o ?? (typeof firstOpen === 'number' ? firstOpen : prevClose);
  const change = finnhubQuote?.d ?? Number((price - prevClose).toFixed(2));
  const changePercent =
    finnhubQuote?.dp ??
    (typeof meta.regularMarketChangePercent === 'number'
      ? Number(meta.regularMarketChangePercent.toFixed(2))
      : prevClose > 0
      ? Number(((change / prevClose) * 100).toFixed(2))
      : 0);

  const high = finnhubQuote?.h ?? meta.regularMarketDayHigh ?? Math.max(price, open);
  const low = finnhubQuote?.l ?? meta.regularMarketDayLow ?? Math.min(price, open);
  const rawVolume = meta.regularMarketVolume ?? 0;
  const week52High = meta.fiftyTwoWeekHigh ?? base?.week52High ?? high;
  const week52Low = meta.fiftyTwoWeekLow ?? base?.week52Low ?? low;

  const fallbackHistory = base?.history ?? {
    '1D': series,
    '1W': series,
    '1M': series,
    '1Y': series,
  };

  const priceBias = price >= prevClose ? 'Bullish' : 'Bearish';
  const distanceFromHigh = week52High > 0 ? ((week52High - price) / week52High) * 100 : 10;

  return {
    symbol: upper,
    name: meta.longName || meta.shortName || base?.name || upper,
    price: Number(price.toFixed(2)),
    change: Number(change.toFixed(2)),
    changePercent: Number(changePercent.toFixed(2)),
    open: Number(open.toFixed(2)),
    high: Number(high.toFixed(2)),
    low: Number(low.toFixed(2)),
    volume: rawVolume > 0 ? formatCompactNumber(rawVolume) : base?.volume || 'N/A',
    marketCap: base?.marketCap || (meta.instrumentType === 'CRYPTOCURRENCY' ? 'Digital Asset' : 'Live Equity'),
    peRatio: base?.peRatio ?? 0,
    week52High: Number(week52High.toFixed(2)),
    week52Low: Number(week52Low.toFixed(2)),
    sector: base?.sector || meta.instrumentType || 'Global Markets',
    exchange: meta.fullExchangeName || meta.exchangeName || base?.exchange || 'Global',
    history: {
      ...fallbackHistory,
      [timeframe]: series.length > 1 ? series : fallbackHistory[timeframe],
    },
    aiInsight: base?.aiInsight ?? {
      sentiment: changePercent >= 0.4 ? 'Bullish' : changePercent <= -0.8 ? 'Bearish' : 'Neutral',
      sentimentScore: Math.min(92, Math.max(35, Math.round(62 + changePercent * 4))),
      summary: `${meta.longName || upper} is currently trading at $${price.toFixed(2)} (${
        changePercent >= 0 ? '+' : ''
      }${changePercent.toFixed(2)}% session move), positioned ${distanceFromHigh.toFixed(1)}% below its 52-week peak of $${week52High.toFixed(2)}.`,
      catalysts: [
        `Session momentum currently ${priceBias.toLowerCase()} with live exchange feed (${meta.exchangeName || 'Market'}).`,
        `Trading inside 52-week range $${week52Low.toFixed(2)} – $${week52High.toFixed(2)}.`,
      ],
      risks: [
        `Intraday volatility spread between $${low.toFixed(2)} and $${high.toFixed(2)}.`,
        'Macro interest rate sensitivity and sector rotation risk.',
      ],
      technicalLevels: {
        support: Number((low * 0.985).toFixed(2)),
        resistance: Number((high * 1.02).toFixed(2)),
        targetPrice: Number((price * 1.12).toFixed(2)),
      },
    },
  };
}

/**
 * Fetches live major market indices for the TickerTape.
 */
export async function fetchLiveIndices(): Promise<IndexQuote[]> {
  const results = await Promise.allSettled(
    INDEX_SYMBOLS.map(async (item) => {
      const res = await fetchYahooChart(item.yahoo, '1D');
      const meta = res.meta;
      const val = meta.regularMarketPrice ?? 0;
      const prev = meta.chartPreviousClose ?? val;
      const diff = val - prev;
      const pct =
        typeof meta.regularMarketChangePercent === 'number'
          ? meta.regularMarketChangePercent
          : prev > 0
          ? (diff / prev) * 100
          : 0;

      return {
        symbol: item.display,
        value: `${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${item.suffix ?? ''}`,
        change: `${diff >= 0 ? '+' : ''}${diff.toFixed(2)}`,
        percent: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
        up: pct >= 0,
      };
    })
  );

  return results.map((r, i) =>
    r.status === 'fulfilled' ? r.value : MARKET_INDICES[i]
  );
}

