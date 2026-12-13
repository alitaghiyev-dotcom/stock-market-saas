import { NextRequest, NextResponse } from 'next/server';
import { INITIAL_STOCKS, MARKET_INDICES, StockData } from '@/data/stocks';
import {
  fetchLiveIndices,
  fetchLiveStock,
  fetchLiveStocksBatch,
  TimeframeKey,
} from '@/lib/marketService';

const VALID_TIMEFRAMES: TimeframeKey[] = ['15M', '1D', '1W', '1M', '1Y'];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const singleSymbol = searchParams.get('symbol');
  const symbolsParam = searchParams.get('symbols');
  const extraParam = searchParams.get('extra');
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

    const baseSymbols = symbolsParam
      ? symbolsParam
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      : Object.keys(INITIAL_STOCKS);

    const extraSymbols = extraParam
      ? extraParam
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      : [];

    const requestedSymbols = Array.from(new Set([...baseSymbols, ...extraSymbols]));

    const [{ stocks, liveCount }, indices] = await Promise.all([
      fetchLiveStocksBatch(requestedSymbols, timeframe),
      includeIndices ? fetchLiveIndices() : Promise.resolve(MARKET_INDICES),
    ]);

    const finalStocks: Record<string, StockData> =
      Object.keys(stocks).length > 0 ? stocks : INITIAL_STOCKS;

    return NextResponse.json({
      stocks: finalStocks,
      indices,
      liveCount,
      totalCount: Object.keys(finalStocks).length,
      source:
        liveCount > 0
          ? process.env.FINNHUB_API_KEY
            ? 'live-finnhub+yahoo'
            : 'live-yahoo'
          : 'fallback',
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Stocks API error:', error);
    return NextResponse.json(
      {
        stocks: INITIAL_STOCKS,
        indices: MARKET_INDICES,
        liveCount: 0,
        totalCount: Object.keys(INITIAL_STOCKS).length,
        source: 'fallback',
        updatedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  }
}
