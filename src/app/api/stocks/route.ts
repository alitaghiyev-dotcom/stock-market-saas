import { NextRequest, NextResponse } from 'next/server';
import { INITIAL_STOCKS, MARKET_INDICES, StockData } from '@/data/stocks';
import { fetchLiveIndices, fetchLiveStock, TimeframeKey } from '@/lib/marketService';

const VALID_TIMEFRAMES: TimeframeKey[] = ['1D', '1W', '1M', '1Y'];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const singleSymbol = searchParams.get('symbol');
  const symbolsParam = searchParams.get('symbols');
  const rawRange = (searchParams.get('range') || '1D').toUpperCase() as TimeframeKey;
  const timeframe: TimeframeKey = VALID_TIMEFRAMES.includes(rawRange) ? rawRange : '1D';
  const includeIndices = searchParams.get('indices') !== 'false';

  try {
    if (singleSymbol) {
      const sym = singleSymbol.toUpperCase().trim();
      const stock = await fetchLiveStock(sym, timeframe);
      return NextResponse.json({
        stock,
        source: process.env.FINNHUB_API_KEY ? 'live-finnhub+yahoo' : 'live-yahoo',
        updatedAt: new Date().toISOString(),
      });
    }

    const requestedSymbols = symbolsParam
      ? symbolsParam
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      : Object.keys(INITIAL_STOCKS);

    const [stockSettled, indices] = await Promise.all([
      Promise.allSettled(requestedSymbols.map((sym) => fetchLiveStock(sym, timeframe))),
      includeIndices ? fetchLiveIndices() : Promise.resolve(MARKET_INDICES),
    ]);

    const stocks: Record<string, StockData> = {};
    let liveCount = 0;

    requestedSymbols.forEach((sym, idx) => {
      const res = stockSettled[idx];
      if (res && res.status === 'fulfilled') {
        stocks[sym] = res.value;
        liveCount += 1;
      } else if (INITIAL_STOCKS[sym]) {
        stocks[sym] = INITIAL_STOCKS[sym];
      }
    });

    return NextResponse.json({
      stocks,
      indices,
      liveCount,
      source: liveCount > 0 ? (process.env.FINNHUB_API_KEY ? 'live-finnhub+yahoo' : 'live-yahoo') : 'fallback',
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Stocks API error:', error);
    return NextResponse.json(
      {
        stocks: INITIAL_STOCKS,
        indices: MARKET_INDICES,
        source: 'fallback',
        updatedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  }
}

