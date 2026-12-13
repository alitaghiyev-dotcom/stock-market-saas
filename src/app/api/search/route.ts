import { NextRequest, NextResponse } from 'next/server';
import {
  ASSET_CATEGORIES,
  inferAssetMeta,
  MARKET_CATALOG,
  resolveYahooSymbol,
} from '@/data/marketCatalog';
import { AssetCategory, TypeBadge } from '@/data/types';

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36';

interface YahooSearchQuote {
  symbol?: string;
  shortname?: string;
  longname?: string;
  exchDisp?: string;
  quoteType?: string;
  sector?: string;
}

export interface MarketSearchResult {
  symbol: string;
  yahooSymbol: string;
  name: string;
  exchange: string;
  category: AssetCategory;
  typeBadge: TypeBadge;
  sector: string;
}

const ALLOWED_YAHOO_TYPES = new Set([
  'EQUITY',
  'ETF',
  'MUTUALFUND',
  'FUTURE',
  'CURRENCY',
  'CRYPTOCURRENCY',
  'INDEX',
]);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q')?.trim() || '';
  const rawCategory = (searchParams.get('category') || 'all').toLowerCase();
  const categoryFilter: 'all' | AssetCategory = ASSET_CATEGORIES.includes(
    rawCategory as AssetCategory
  )
    ? (rawCategory as AssetCategory)
    : 'all';

  const qLower = query.toLowerCase();

  // 1. Instant local catalog matches
  const localMatches: MarketSearchResult[] = MARKET_CATALOG.filter((item) => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (!qLower) return true;
    if (item.symbol.toLowerCase().includes(qLower)) return true;
    if (item.yahooSymbol.toLowerCase().includes(qLower)) return true;
    if (item.name.toLowerCase().includes(qLower)) return true;
    if (item.exchange.toLowerCase().includes(qLower)) return true;
    if (item.aliases?.some((al) => al.toLowerCase().includes(qLower))) return true;
    return false;
  }).map((item) => ({
    symbol: item.symbol,
    yahooSymbol: item.yahooSymbol,
    name: item.name,
    exchange: item.exchange,
    category: item.category,
    typeBadge: item.typeBadge,
    sector: item.sector,
  }));

  if (query.length < 1) {
    return NextResponse.json({ results: localMatches });
  }

  // 2. Supplement with live global Yahoo Finance search
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
        query
      )}&quotesCount=20&newsCount=0`,
      {
        headers: { 'User-Agent': UA },
        cache: 'no-store',
      }
    );

    if (!res.ok) {
      return NextResponse.json({ results: localMatches.slice(0, 24) });
    }

    const data = await res.json();
    const quotes: YahooSearchQuote[] = data?.quotes || [];

    const seen = new Set(localMatches.map((m) => m.symbol.toUpperCase()));
    const combined: MarketSearchResult[] = [...localMatches];

    for (const q of quotes) {
      if (!q.symbol || !q.quoteType || !ALLOWED_YAHOO_TYPES.has(q.quoteType)) continue;
      const resolved = resolveYahooSymbol(q.symbol);
      const displaySym = resolved.displaySymbol;
      if (seen.has(displaySym.toUpperCase())) continue;

      const meta = inferAssetMeta(resolved.yahooSymbol, q.quoteType, q.exchDisp);
      const itemCategory = resolved.catalog?.category || meta.category;
      if (categoryFilter !== 'all' && itemCategory !== categoryFilter) continue;

      seen.add(displaySym.toUpperCase());
      combined.push({
        symbol: displaySym,
        yahooSymbol: resolved.yahooSymbol,
        name:
          resolved.catalog?.name || q.longname || q.shortname || q.symbol,
        exchange: resolved.catalog?.exchange || q.exchDisp || 'Global',
        category: itemCategory,
        typeBadge: resolved.catalog?.typeBadge || meta.typeBadge,
        sector: resolved.catalog?.sector || q.sector || q.quoteType || 'Global Markets',
      });
    }

    return NextResponse.json({ results: combined.slice(0, 32) });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json({ results: localMatches.slice(0, 24) });
  }
}
