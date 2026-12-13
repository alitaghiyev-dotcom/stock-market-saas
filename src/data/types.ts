export type AssetCategory =
  | 'stocks'
  | 'funds'
  | 'futures'
  | 'forex'
  | 'crypto'
  | 'indices'
  | 'bonds';

export type TypeBadge =
  | 'STOCK'
  | 'FUND ETF'
  | 'FUTURES'
  | 'COMMODITY CFD'
  | 'FOREX'
  | 'SPOT CRYPTO'
  | 'INDEX'
  | 'BOND';

export interface ChartPoint {
  time: string;
  price: number;
  volume: number;
  ma20?: number;
}

export interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  volume: string;
  marketCap: string;
  peRatio: number;
  week52High: number;
  week52Low: number;
  sector: string;
  exchange?: string;
  category?: AssetCategory;
  typeBadge?: TypeBadge;
  yahooSymbol?: string;
  currency?: string;
  decimals?: number;
  history: {
    '15M'?: ChartPoint[];
    '1D': ChartPoint[];
    '1W': ChartPoint[];
    '1M': ChartPoint[];
    '1Y': ChartPoint[];
  };
  aiInsight: {
    sentiment: 'Bullish' | 'Bearish' | 'Neutral';
    sentimentScore: number;
    summary: string;
    catalysts: string[];
    risks: string[];
    technicalLevels: {
      support: number;
      resistance: number;
      targetPrice: number;
    };
  };
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  relatedSymbol: string;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  score: number;
  summary: string;
  url?: string;
  imageUrl?: string;
  publishedAt?: number;
}
