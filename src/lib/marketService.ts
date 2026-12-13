import {
  CATALOG_BY_SYMBOL,
  formatAssetPrice,
  getPriceDecimals,
  inferAssetMeta,
  resolveYahooSymbol,
} from '../data/marketCatalog';
import { INITIAL_STOCKS, MARKET_INDICES, StockData } from '../data/stocks';

export type TimeframeKey = '15M' | '1D' | '1W' | '1M' | '1Y';

export interface ChartPoint {
  time: string;
  price: number;
  volume: number;
  ma20?: number;
}

export interface IndexQuote {
  symbol: string;
  targetSymbol?: string;
  value: string;
  change: string;
  percent: string;
  up: boolean;
}

const TIMEFRAME_PARAMS: Record<TimeframeKey, { range: string; interval: string }> = {
  '15M': { range: '1d', interval: '1m' },
  '1D': { range: '1d', interval: '15m' },
  '1W': { range: '5d', interval: '1h' },
  '1M': { range: '1mo', interval: '1d' },
  '1Y': { range: '1y', interval: '1wk' },
};

const INDEX_SYMBOLS: {
  display: string;
  targetSymbol: string;
  yahoo: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}[] = [
  { display: 'S&P 500', targetSymbol: 'SPX', yahoo: '^GSPC', decimals: 2 },
  { display: 'NASDAQ 100', targetSymbol: 'NDQ', yahoo: '^NDX', decimals: 2 },
  { display: 'DOW JONES', targetSymbol: 'DJI', yahoo: '^DJI', decimals: 2 },
  { display: 'BIST 100', targetSymbol: 'XU100', yahoo: 'XU100.IS', decimals: 2 },
  { display: 'GOLD (XAU)', targetSymbol: 'XAUUSD', yahoo: 'GC=F', prefix: '$', decimals: 2 },
  { display: 'BTC/USD', targetSymbol: 'BTC', yahoo: 'BTC-USD', prefix: '$', decimals: 2 },
  { display: 'USD/TRY', targetSymbol: 'USDTRY', yahoo: 'USDTRY=X', decimals: 4 },
  { display: 'US 10Y', targetSymbol: 'US10Y', yahoo: '^TNX', suffix: '%', decimals: 2 },
  { display: 'VIX', targetSymbol: 'VIX', yahoo: '^VIX', decimals: 2 },
];

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36';
const CACHE_TTL_MS = 1_000;
const stockCache = new Map<string, { expires: number; data: StockData }>();

let erCache: { expires: number; rates: Record<string, number> } | null = null;

export function toYahooSymbol(displaySymbol: string): string {
  return resolveYahooSymbol(displaySymbol).yahooSymbol;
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
  if (tf === '15M' || tf === '1D') {
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'America/New_York',
    });
  }
  if (tf === '1W') {
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      hour: '2-digit',
      hour12: false,
      timeZone: 'America/New_York',
    });
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

function computeSMA20(
  points: { time: string; price: number; volume: number }[],
  decimals: number
): ChartPoint[] {
  return points.map((pt, idx) => {
    const start = Math.max(0, idx - 19);
    const slice = points.slice(start, idx + 1);
    const avg = slice.reduce((acc, p) => acc + p.price, 0) / slice.length;
    return {
      ...pt,
      ma20: Number(avg.toFixed(decimals)),
    };
  });
}

interface YahooChartResult {
  meta: {
    symbol?: string;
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

function parseSeriesFromYahoo(
  result: YahooChartResult,
  tf: TimeframeKey,
  decimals: number
): ChartPoint[] {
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
        price: Number(c.toFixed(decimals)),
        volume: typeof vol === 'number' && Number.isFinite(vol) ? vol : 0,
      });
    }
  }

  if (rawPoints.length === 0) return [];
  if (tf === '15M') {
    return computeSMA20(rawPoints.slice(-20), decimals);
  }
  const maxPoints = 48;
  const step = rawPoints.length > maxPoints ? Math.ceil(rawPoints.length / maxPoints) : 1;
  const sampled = rawPoints.filter((_, idx) => idx % step === 0 || idx === rawPoints.length - 1);
  return computeSMA20(sampled, decimals);
}

async function fetchYahooChart(yahooSymbol: string, tf: TimeframeKey): Promise<YahooChartResult> {
  const { range, interval } = TIMEFRAME_PARAMS[tf];
  const hosts = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];
  let lastErr: unknown;

  for (const host of hosts) {
    try {
      const url = `https://${host}/v8/finance/chart/${encodeURIComponent(
        yahooSymbol
      )}?interval=${interval}&range=${range}`;
      const res = await fetch(url, {
        headers: { 'User-Agent': UA },
        cache: 'no-store',
      });
      if (!res.ok) {
        lastErr = new Error(`Yahoo chart HTTP ${res.status} for ${yahooSymbol}`);
        continue;
      }
      const json = await res.json();
      const result = json?.chart?.result?.[0] as YahooChartResult | undefined;
      if (result && result.meta) {
        return result;
      }
      lastErr = new Error(`No chart data returned for ${yahooSymbol}`);
    } catch (e) {
      lastErr = e;
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error(`Yahoo chart failed for ${yahooSymbol}`);
}

async function fetchYahooSparkChunk(
  yahooSymbols: string[],
  tf: TimeframeKey
): Promise<Map<string, YahooChartResult>> {
  const { range, interval } = TIMEFRAME_PARAMS[tf];
  const hosts = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];
  const resultMap = new Map<string, YahooChartResult>();

  for (const host of hosts) {
    try {
      const url = `https://${host}/v7/finance/spark?symbols=${encodeURIComponent(
        yahooSymbols.join(',')
      )}&range=${range}&interval=${interval}`;
      const res = await fetch(url, {
        headers: { 'User-Agent': UA },
        cache: 'no-store',
      });
      if (!res.ok) continue;
      const json = await res.json();
      const entries: { symbol?: string; response?: YahooChartResult[] }[] =
        json?.spark?.result || [];
      for (const entry of entries) {
        const sym = entry.symbol?.toUpperCase();
        const chart = entry.response?.[0];
        if (sym && chart?.meta) {
          resultMap.set(sym, chart);
        }
      }
      if (resultMap.size > 0) return resultMap;
    } catch {
      // Try backup host
    }
  }

  return resultMap;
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
  if (!apiKey) return null;
  const cat = CATALOG_BY_SYMBOL[displaySymbol];
  if (cat && cat.category !== 'stocks' && cat.category !== 'funds') return null;
  if (displaySymbol.includes('=') || displaySymbol.includes('.') || displaySymbol.startsWith('^')) {
    return null;
  }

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

async function getOpenErRates(): Promise<Record<string, number> | null> {
  if (erCache && erCache.expires > Date.now()) {
    return erCache.rates;
  }
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.rates && typeof data.rates === 'object') {
      erCache = { expires: Date.now() + 60_000, rates: data.rates };
      return data.rates;
    }
  } catch {
    // ignore backup failure
  }
  return null;
}

function parseYahooResponseToStock(
  displaySymbol: string,
  yahooResult: YahooChartResult,
  timeframe: TimeframeKey,
  finnhubQuote?: {
    c: number;
    d: number;
    dp: number;
    h: number;
    l: number;
    o: number;
  } | null
): StockData {
  const upper = displaySymbol.toUpperCase().trim();
  const base = INITIAL_STOCKS[upper];
  const resolved = resolveYahooSymbol(upper);
  const catalog = resolved.catalog;
  const meta = yahooResult.meta;

  const inferred = inferAssetMeta(
    upper,
    meta.instrumentType,
    meta.fullExchangeName || meta.exchangeName
  );
  const category = catalog?.category || base?.category || inferred.category;
  const typeBadge = catalog?.typeBadge || base?.typeBadge || inferred.typeBadge;
  const currency = catalog?.currency ?? base?.currency ?? inferred.currency;
  const prelimPrice = finnhubQuote?.c ?? meta.regularMarketPrice ?? base?.price ?? 0;
  const decimals =
    catalog?.decimals ??
    base?.decimals ??
    getPriceDecimals({ category, decimals: undefined }, prelimPrice);

  const series = parseSeriesFromYahoo(yahooResult, timeframe, decimals);

  const price = Number((finnhubQuote?.c ?? meta.regularMarketPrice ?? base?.price ?? 0).toFixed(decimals));
  const prevClose = Number((meta.chartPreviousClose ?? meta.previousClose ?? price).toFixed(decimals));
  const firstOpen = yahooResult.indicators?.quote?.[0]?.open?.find((v) => typeof v === 'number');
  const openRaw = finnhubQuote?.o ?? (typeof firstOpen === 'number' ? firstOpen : prevClose);
  const open = Number((openRaw > 0 ? openRaw : prevClose).toFixed(decimals));
  const change = Number((finnhubQuote?.d ?? price - prevClose).toFixed(decimals));
  const changePercent = Number(
    (
      finnhubQuote?.dp ??
      (typeof meta.regularMarketChangePercent === 'number'
        ? meta.regularMarketChangePercent
        : prevClose > 0
        ? (change / prevClose) * 100
        : 0)
    ).toFixed(2)
  );

  const seriesPrices = series.map((p) => p.price);
  const rawHigh = finnhubQuote?.h ?? meta.regularMarketDayHigh;
  const rawLow = finnhubQuote?.l ?? meta.regularMarketDayLow;
  const computedHigh =
    typeof rawHigh === 'number' && rawHigh > 0
      ? rawHigh
      : Math.max(price, open, ...seriesPrices);
  const computedLow =
    typeof rawLow === 'number' && rawLow > 0
      ? rawLow
      : Math.min(price, open, ...(seriesPrices.length > 0 ? seriesPrices : [price]));

  const high = Number(computedHigh.toFixed(decimals));
  const low = Number(computedLow.toFixed(decimals));
  const rawVolume = meta.regularMarketVolume ?? 0;
  const week52High = Number((meta.fiftyTwoWeekHigh ?? base?.week52High ?? high * 1.1).toFixed(decimals));
  const week52Low = Number((meta.fiftyTwoWeekLow ?? base?.week52Low ?? low * 0.85).toFixed(decimals));

  const fallbackHistory = base?.history ?? {
    '15M': series.slice(-20),
    '1D': series,
    '1W': series,
    '1M': series,
    '1Y': series,
  };

  const priceBias = price >= prevClose ? 'Bullish' : 'Bearish';
  const distanceFromHigh = week52High > 0 ? ((week52High - price) / week52High) * 100 : 10;

  const tempMeta: Partial<StockData> = { category, typeBadge, currency, decimals };
  const exchange =
    catalog?.exchange || base?.exchange || meta.exchangeName || meta.fullExchangeName || 'Global';
  const name = catalog?.name || base?.name || meta.longName || meta.shortName || upper;

  return {
    symbol: upper,
    name,
    price,
    change,
    changePercent,
    open,
    high,
    low,
    volume: rawVolume > 0 ? formatCompactNumber(rawVolume) : base?.volume || typeBadge,
    marketCap:
      catalog?.marketCap ||
      base?.marketCap ||
      (category === 'crypto'
        ? 'Digital Asset'
        : category === 'forex'
        ? 'FX Spot'
        : category === 'futures'
        ? 'Futures'
        : category === 'funds'
        ? 'ETF'
        : 'Market'),
    peRatio: catalog?.peRatio ?? base?.peRatio ?? 0,
    week52High,
    week52Low,
    sector: catalog?.sector || base?.sector || meta.instrumentType || 'Global Markets',
    exchange,
    category,
    typeBadge,
    yahooSymbol: resolved.yahooSymbol,
    currency,
    decimals,
    history: {
      ...fallbackHistory,
      [timeframe]: series.length > 1 ? series : fallbackHistory[timeframe],
    },
    aiInsight: base?.aiInsight ?? {
      sentiment: changePercent >= 0.4 ? 'Bullish' : changePercent <= -0.8 ? 'Bearish' : 'Neutral',
      sentimentScore: Math.min(92, Math.max(35, Math.round(62 + changePercent * 4))),
      summary: `${name} (${upper}) is currently trading at ${formatAssetPrice(
        price,
        tempMeta
      )} (${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(
        2
      )}% session move), positioned ${distanceFromHigh.toFixed(1)}% below its 52-week peak of ${formatAssetPrice(
        week52High,
        tempMeta
      )}.`,
      catalysts: [
        `Session momentum currently ${priceBias.toLowerCase()} with live ${exchange} market feed.`,
        `Trading inside 52-week band ${formatAssetPrice(week52Low, tempMeta)} – ${formatAssetPrice(
          week52High,
          tempMeta
        )}.`,
      ],
      risks: [
        `Intraday volatility spread between ${formatAssetPrice(low, tempMeta)} and ${formatAssetPrice(
          high,
          tempMeta
        )}.`,
        'Macro interest rate sensitivity and sector rotation risk.',
      ],
      technicalLevels: {
        support: Number((low * 0.985).toFixed(decimals)),
        resistance: Number((high * 1.02).toFixed(decimals)),
        targetPrice: Number((price * 1.09).toFixed(decimals)),
      },
    },
  };
}

export async function fetchLiveStock(
  displaySymbol: string,
  timeframe: TimeframeKey = '1D'
): Promise<StockData> {
  const resolved = resolveYahooSymbol(displaySymbol);
  const canonical = resolved.displaySymbol;
  const cacheKey = `${canonical}:${timeframe}`;

  const cached = stockCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }

  const [yahooResult, finnhubQuote] = await Promise.all([
    fetchYahooChart(resolved.yahooSymbol, timeframe),
    fetchFinnhubQuote(canonical),
  ]);

  const stock = parseYahooResponseToStock(canonical, yahooResult, timeframe, finnhubQuote);
  stockCache.set(cacheKey, { expires: Date.now() + CACHE_TTL_MS, data: stock });
  return stock;
}

/**
 * Fetches live multi-asset quotes for dozens of instruments concurrently using Yahoo v7 Spark chunks (max 20/req),
 * with 12s TTL caching and Open ER-API fallback for Forex pairs.
 */
export async function fetchLiveStocksBatch(
  displaySymbols: string[],
  timeframe: TimeframeKey = '1D'
): Promise<{ stocks: Record<string, StockData>; liveCount: number }> {
  const uniqueDisplay = Array.from(
    new Set(displaySymbols.map((s) => resolveYahooSymbol(s).displaySymbol).filter(Boolean))
  );

  const stocks: Record<string, StockData> = {};
  const uncached: { display: string; yahoo: string }[] = [];
  const now = Date.now();
  let liveCount = 0;

  for (const sym of uniqueDisplay) {
    const cached = stockCache.get(`${sym}:${timeframe}`);
    if (cached && cached.expires > now) {
      stocks[sym] = cached.data;
      liveCount += 1;
    } else {
      uncached.push({
        display: sym,
        yahoo: resolveYahooSymbol(sym).yahooSymbol,
      });
    }
  }

  if (uncached.length > 0) {
    const yahooList = Array.from(new Set(uncached.map((u) => u.yahoo)));
    const chunks: string[][] = [];
    for (let i = 0; i < yahooList.length; i += 20) {
      chunks.push(yahooList.slice(i, i + 20));
    }

    const chunkMaps = await Promise.all(chunks.map((c) => fetchYahooSparkChunk(c, timeframe)));
    const sparkByYahoo = new Map<string, YahooChartResult>();
    for (const m of chunkMaps) {
      for (const [k, v] of m.entries()) {
        sparkByYahoo.set(k.toUpperCase(), v);
      }
    }

    const missingAfterSpark: { display: string; yahoo: string }[] = [];

    for (const item of uncached) {
      const sparkRes = sparkByYahoo.get(item.yahoo.toUpperCase());
      if (sparkRes) {
        const parsed = parseYahooResponseToStock(item.display, sparkRes, timeframe);
        stocks[item.display] = parsed;
        stockCache.set(`${item.display}:${timeframe}`, {
          expires: Date.now() + CACHE_TTL_MS,
          data: parsed,
        });
        liveCount += 1;
      } else {
        missingAfterSpark.push(item);
      }
    }

    // Backfill any missed instruments cleanly (Forex via Open ER-API, others via v8 chart or baseline)
    if (missingAfterSpark.length > 0) {
      const hasForex = missingAfterSpark.some(
        (m) => CATALOG_BY_SYMBOL[m.display]?.category === 'forex'
      );
      const erRates = hasForex ? await getOpenErRates() : null;

      await Promise.allSettled(
        missingAfterSpark.slice(0, 12).map(async (item) => {
          try {
            const chart = await fetchYahooChart(item.yahoo, timeframe);
            const parsed = parseYahooResponseToStock(item.display, chart, timeframe);
            stocks[item.display] = parsed;
            stockCache.set(`${item.display}:${timeframe}`, {
              expires: Date.now() + CACHE_TTL_MS,
              data: parsed,
            });
            liveCount += 1;
            return;
          } catch {
            // Try Open ER-API for 6-char FX pairs (e.g. EURUSD, USDTRY)
            if (erRates && item.display.length === 6) {
              const baseCode = item.display.slice(0, 3);
              const quoteCode = item.display.slice(3, 6);
              const baseRate = erRates[baseCode];
              const quoteRate = erRates[quoteCode];
              const baseline = INITIAL_STOCKS[item.display];
              if (baseRate && quoteRate && baseline) {
                const liveFxPrice = Number(
                  (quoteRate / baseRate).toFixed(baseline.decimals ?? 4)
                );
                stocks[item.display] = {
                  ...baseline,
                  price: liveFxPrice,
                };
                liveCount += 1;
                return;
              }
            }
          }

          if (INITIAL_STOCKS[item.display]) {
            stocks[item.display] = INITIAL_STOCKS[item.display];
          }
        })
      );
    }
  }

  for (const sym of uniqueDisplay) {
    if (!stocks[sym] && INITIAL_STOCKS[sym]) {
      stocks[sym] = INITIAL_STOCKS[sym];
    }
  }

  return { stocks, liveCount };
}

/**
 * Fetches live major global benchmarks for the TickerTape in a single Yahoo Spark batch call.
 */
export async function fetchLiveIndices(): Promise<IndexQuote[]> {
  const sparkMap = await fetchYahooSparkChunk(
    INDEX_SYMBOLS.map((i) => i.yahoo),
    '1D'
  );

  return INDEX_SYMBOLS.map((item, idx) => {
    const res = sparkMap.get(item.yahoo.toUpperCase());
    const rawVal = res?.meta?.regularMarketPrice;
    if (!res?.meta || typeof rawVal !== 'number') {
      return {
        ...MARKET_INDICES[idx],
        targetSymbol: item.targetSymbol,
      };
    }

    const meta = res.meta;
    const dec = item.decimals ?? 2;
    const val: number = rawVal;
    const prev: number = typeof meta.chartPreviousClose === 'number' ? meta.chartPreviousClose : val;
    const diff = val - prev;
    const pct =
      typeof meta.regularMarketChangePercent === 'number'
        ? meta.regularMarketChangePercent
        : prev > 0
        ? (diff / prev) * 100
        : 0;

    return {
      symbol: item.display,
      targetSymbol: item.targetSymbol,
      value: `${item.prefix ?? ''}${val.toLocaleString('en-US', {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
      })}${item.suffix ?? ''}`,
      change: `${diff >= 0 ? '+' : ''}${diff.toFixed(dec === 4 ? 4 : 2)}`,
      percent: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
      up: pct >= 0,
    };
  });
}
