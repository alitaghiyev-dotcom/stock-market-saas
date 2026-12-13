import { AssetCategory, ChartPoint, StockData, TypeBadge } from './types';

export const ASSET_CATEGORIES: AssetCategory[] = [
  'stocks',
  'funds',
  'futures',
  'forex',
  'crypto',
  'indices',
  'bonds',
];

export interface CatalogInstrument {
  symbol: string;
  yahooSymbol: string;
  name: string;
  category: AssetCategory;
  typeBadge: TypeBadge;
  exchange: string;
  sector: string;
  currency: string;
  decimals: number;
  basePrice: number;
  baseChangePct: number;
  marketCap: string;
  peRatio: number;
  aliases?: string[];
}

export const MARKET_CATALOG: CatalogInstrument[] = [
  // ===================== STOCKS (26) =====================
  { symbol: 'NVDA', yahooSymbol: 'NVDA', name: 'NVIDIA Corporation', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Semiconductors & AI', currency: '$', decimals: 2, basePrice: 127.53, baseChangePct: 1.56, marketCap: '$3.12T', peRatio: 54.2, aliases: ['NVIDIA'] },
  { symbol: 'AAPL', yahooSymbol: 'AAPL', name: 'Apple Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Consumer Tech & Hardware', currency: '$', decimals: 2, basePrice: 338.65, baseChangePct: -0.81, marketCap: '$3.48T', peRatio: 35.4, aliases: ['APPLE'] },
  { symbol: 'MSFT', yahooSymbol: 'MSFT', name: 'Microsoft Corporation', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Enterprise Cloud & AI', currency: '$', decimals: 2, basePrice: 439.91, baseChangePct: -0.38, marketCap: '$3.27T', peRatio: 34.8, aliases: ['MICROSOFT'] },
  { symbol: 'GOOGL', yahooSymbol: 'GOOGL', name: 'Alphabet Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Internet & Search AI', currency: '$', decimals: 2, basePrice: 268.85, baseChangePct: -1.15, marketCap: '$2.18T', peRatio: 23.6, aliases: ['GOOGLE', 'ALPHABET'] },
  { symbol: 'AMZN', yahooSymbol: 'AMZN', name: 'Amazon.com, Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'E-Commerce & AWS Cloud', currency: '$', decimals: 2, basePrice: 252.39, baseChangePct: 1.00, marketCap: '$2.45T', peRatio: 41.2, aliases: ['AMAZON'] },
  { symbol: 'META', yahooSymbol: 'META', name: 'Meta Platforms, Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Internet & Search AI', currency: '$', decimals: 2, basePrice: 687.34, baseChangePct: 5.85, marketCap: '$1.74T', peRatio: 27.9, aliases: ['FACEBOOK'] },
  { symbol: 'TSLA', yahooSymbol: 'TSLA', name: 'Tesla, Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Automotive & Clean Energy', currency: '$', decimals: 2, basePrice: 349.17, baseChangePct: 0.37, marketCap: '$1.11T', peRatio: 72.5, aliases: ['TESLA'] },
  { symbol: 'AMD', yahooSymbol: 'AMD', name: 'Advanced Micro Devices', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Semiconductors & AI', currency: '$', decimals: 2, basePrice: 420.28, baseChangePct: 3.15, marketCap: '$410B', peRatio: 46.8 },
  { symbol: 'AVGO', yahooSymbol: 'AVGO', name: 'Broadcom Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Semiconductors & AI', currency: '$', decimals: 2, basePrice: 350.80, baseChangePct: 8.72, marketCap: '$1.08T', peRatio: 39.4, aliases: ['BROADCOM'] },
  { symbol: 'NFLX', yahooSymbol: 'NFLX', name: 'Netflix, Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Media & Streaming', currency: '$', decimals: 2, basePrice: 61.89, baseChangePct: 3.17, marketCap: '$385B', peRatio: 38.2, aliases: ['NETFLIX'] },
  { symbol: 'PLTR', yahooSymbol: 'PLTR', name: 'Palantir Technologies Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Enterprise Cloud & AI', currency: '$', decimals: 2, basePrice: 179.83, baseChangePct: -0.57, marketCap: '$245B', peRatio: 96.0, aliases: ['PALANTIR'] },
  { symbol: 'CRM', yahooSymbol: 'CRM', name: 'Salesforce, Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NYSE', sector: 'Enterprise Cloud & AI', currency: '$', decimals: 2, basePrice: 164.55, baseChangePct: -2.87, marketCap: '$265B', peRatio: 31.1, aliases: ['SALESFORCE'] },
  { symbol: 'ORCL', yahooSymbol: 'ORCL', name: 'Oracle Corporation', category: 'stocks', typeBadge: 'STOCK', exchange: 'NYSE', sector: 'Enterprise Cloud & AI', currency: '$', decimals: 2, basePrice: 97.18, baseChangePct: 0.43, marketCap: '$420B', peRatio: 28.4, aliases: ['ORACLE'] },
  { symbol: 'COIN', yahooSymbol: 'COIN', name: 'Coinbase Global, Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Financials & FinTech', currency: '$', decimals: 2, basePrice: 97.53, baseChangePct: -3.04, marketCap: '$58.2B', peRatio: 26.5, aliases: ['COINBASE'] },
  { symbol: 'UBER', yahooSymbol: 'UBER', name: 'Uber Technologies, Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NYSE', sector: 'Mobility & Logistics', currency: '$', decimals: 2, basePrice: 60.37, baseChangePct: -0.30, marketCap: '$154B', peRatio: 29.8, aliases: ['UBER'] },
  { symbol: 'JPM', yahooSymbol: 'JPM', name: 'JPMorgan Chase & Co.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NYSE', sector: 'Financials & Banking', currency: '$', decimals: 2, basePrice: 302.90, baseChangePct: -0.09, marketCap: '$712B', peRatio: 13.4, aliases: ['JPMORGAN'] },
  { symbol: 'V', yahooSymbol: 'V', name: 'Visa Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NYSE', sector: 'Financials & FinTech', currency: '$', decimals: 2, basePrice: 429.40, baseChangePct: -0.26, marketCap: '$645B', peRatio: 30.2, aliases: ['VISA'] },
  { symbol: 'WMT', yahooSymbol: 'WMT', name: 'Walmart Inc.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NYSE', sector: 'Consumer Retail', currency: '$', decimals: 2, basePrice: 124.17, baseChangePct: -0.16, marketCap: '$780B', peRatio: 36.1, aliases: ['WALMART'] },
  { symbol: 'LLY', yahooSymbol: 'LLY', name: 'Eli Lilly and Company', category: 'stocks', typeBadge: 'STOCK', exchange: 'NYSE', sector: 'Healthcare & Biotech', currency: '$', decimals: 2, basePrice: 1374.86, baseChangePct: 0.36, marketCap: '$895B', peRatio: 58.2, aliases: ['ELI LILLY'] },
  { symbol: 'XOM', yahooSymbol: 'XOM', name: 'Exxon Mobil Corporation', category: 'stocks', typeBadge: 'STOCK', exchange: 'NYSE', sector: 'Energy & Oil', currency: '$', decimals: 2, basePrice: 152.54, baseChangePct: -5.26, marketCap: '$535B', peRatio: 14.9, aliases: ['EXXON'] },
  { symbol: 'TSM', yahooSymbol: 'TSM', name: 'Taiwan Semiconductor (TSMC)', category: 'stocks', typeBadge: 'STOCK', exchange: 'NYSE', sector: 'Semiconductors & AI', currency: '$', decimals: 2, basePrice: 330.97, baseChangePct: 2.07, marketCap: '$990B', peRatio: 27.6, aliases: ['TSMC'] },
  { symbol: 'ASML', yahooSymbol: 'ASML', name: 'ASML Holding N.V.', category: 'stocks', typeBadge: 'STOCK', exchange: 'NASDAQ', sector: 'Semiconductors & AI', currency: '$', decimals: 2, basePrice: 1313.11, baseChangePct: 5.30, marketCap: '$412B', peRatio: 37.5, aliases: ['ASML'] },
  { symbol: 'THYAO.IS', yahooSymbol: 'THYAO.IS', name: 'Türk Hava Yolları A.O.', category: 'stocks', typeBadge: 'STOCK', exchange: 'BIST', sector: 'BIST Aviation & Transport', currency: '₺', decimals: 2, basePrice: 334.00, baseChangePct: 6.37, marketCap: '₺461B', peRatio: 4.8, aliases: ['THY', 'THYAO', 'TURKISH AIRLINES'] },
  { symbol: 'ASELS.IS', yahooSymbol: 'ASELS.IS', name: 'ASELSAN Elektronik Sanayi', category: 'stocks', typeBadge: 'STOCK', exchange: 'BIST', sector: 'BIST Defense & Tech', currency: '₺', decimals: 2, basePrice: 349.00, baseChangePct: -0.29, marketCap: '₺1.59T', peRatio: 24.1, aliases: ['ASELS', 'ASELSAN'] },
  { symbol: 'GARAN.IS', yahooSymbol: 'GARAN.IS', name: 'Garanti BBVA', category: 'stocks', typeBadge: 'STOCK', exchange: 'BIST', sector: 'BIST Banking', currency: '₺', decimals: 2, basePrice: 138.80, baseChangePct: 1.09, marketCap: '₺583B', peRatio: 5.4, aliases: ['GARAN', 'GARANTI'] },
  { symbol: 'KCHOL.IS', yahooSymbol: 'KCHOL.IS', name: 'Koç Holding A.Ş.', category: 'stocks', typeBadge: 'STOCK', exchange: 'BIST', sector: 'BIST Conglomerate', currency: '₺', decimals: 2, basePrice: 178.60, baseChangePct: -2.51, marketCap: '₺453B', peRatio: 8.9, aliases: ['KCHOL', 'KOC HOLDING'] },

  // ===================== FUNDS & ETFs (12) =====================
  { symbol: 'SPY', yahooSymbol: 'SPY', name: 'SPDR S&P 500 ETF Trust', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NYSE Arca', sector: 'Broad Market ETF', currency: '$', decimals: 2, basePrice: 705.29, baseChangePct: 0.25, marketCap: '$638B', peRatio: 24.8, aliases: ['S&P 500 ETF'] },
  { symbol: 'QQQ', yahooSymbol: 'QQQ', name: 'Invesco QQQ Trust Series 1', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NASDAQ', sector: 'Nasdaq-100 Tech ETF', currency: '$', decimals: 2, basePrice: 640.57, baseChangePct: 1.26, marketCap: '$342B', peRatio: 31.2, aliases: ['NASDAQ ETF'] },
  { symbol: 'DIA', yahooSymbol: 'DIA', name: 'SPDR Dow Jones Industrial ETF', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NYSE Arca', sector: 'Blue-Chip ETF', currency: '$', decimals: 2, basePrice: 490.21, baseChangePct: -0.28, marketCap: '$39.4B', peRatio: 21.5 },
  { symbol: 'IWM', yahooSymbol: 'IWM', name: 'iShares Russell 2000 ETF', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NYSE Arca', sector: 'Small-Cap ETF', currency: '$', decimals: 2, basePrice: 263.25, baseChangePct: -0.33, marketCap: '$74.8B', peRatio: 18.6 },
  { symbol: 'VOO', yahooSymbol: 'VOO', name: 'Vanguard S&P 500 ETF', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NYSE Arca', sector: 'Broad Market ETF', currency: '$', decimals: 2, basePrice: 648.43, baseChangePct: 0.26, marketCap: '$615B', peRatio: 24.7 },
  { symbol: 'VTI', yahooSymbol: 'VTI', name: 'Vanguard Total Stock Market ETF', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NYSE Arca', sector: 'Total Market ETF', currency: '$', decimals: 2, basePrice: 348.38, baseChangePct: 0.26, marketCap: '$480B', peRatio: 24.1 },
  { symbol: 'SMH', yahooSymbol: 'SMH', name: 'VanEck Semiconductor ETF', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NASDAQ', sector: 'Semiconductor ETF', currency: '$', decimals: 2, basePrice: 427.03, baseChangePct: 3.27, marketCap: '$28.5B', peRatio: 34.0 },
  { symbol: 'GLD', yahooSymbol: 'GLD', name: 'SPDR Gold Shares ETF', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NYSE Arca', sector: 'Precious Metals ETF', currency: '$', decimals: 2, basePrice: 340.79, baseChangePct: 0.78, marketCap: '$82.1B', peRatio: 0, aliases: ['GOLD ETF'] },
  { symbol: 'SLV', yahooSymbol: 'SLV', name: 'iShares Silver Trust ETF', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NYSE Arca', sector: 'Precious Metals ETF', currency: '$', decimals: 2, basePrice: 39.32, baseChangePct: 0.13, marketCap: '$15.9B', peRatio: 0, aliases: ['SILVER ETF'] },
  { symbol: 'TLT', yahooSymbol: 'TLT', name: 'iShares 20+ Year Treasury Bond ETF', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NASDAQ', sector: 'Fixed Income ETF', currency: '$', decimals: 2, basePrice: 81.78, baseChangePct: 0.28, marketCap: '$53.2B', peRatio: 0, aliases: ['TREASURY ETF'] },
  { symbol: 'IBIT', yahooSymbol: 'IBIT', name: 'iShares Bitcoin Trust ETF', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NASDAQ', sector: 'Crypto Spot ETF', currency: '$', decimals: 2, basePrice: 26.28, baseChangePct: -1.78, marketCap: '$48.6B', peRatio: 0, aliases: ['BITCOIN ETF'] },
  { symbol: 'SCHD', yahooSymbol: 'SCHD', name: 'Schwab US Dividend Equity ETF', category: 'funds', typeBadge: 'FUND ETF', exchange: 'NYSE Arca', sector: 'Dividend Equity ETF', currency: '$', decimals: 2, basePrice: 34.02, baseChangePct: -0.96, marketCap: '$67.4B', peRatio: 16.4 },

  // ===================== FUTURES & COMMODITIES (10) =====================
  { symbol: 'XAUUSD', yahooSymbol: 'GC=F', name: 'Gold / U.S. Dollar (Futures)', category: 'futures', typeBadge: 'COMMODITY CFD', exchange: 'COMEX', sector: 'Precious Metals', currency: '$', decimals: 2, basePrice: 3743.70, baseChangePct: -0.06, marketCap: 'Commodity', peRatio: 0, aliases: ['GOLD', 'ALTIN', 'GC=F', 'GC'] },
  { symbol: 'XAGUSD', yahooSymbol: 'SI=F', name: 'Silver / U.S. Dollar (Futures)', category: 'futures', typeBadge: 'COMMODITY CFD', exchange: 'COMEX', sector: 'Precious Metals', currency: '$', decimals: 3, basePrice: 43.682, baseChangePct: -1.45, marketCap: 'Commodity', peRatio: 0, aliases: ['SILVER', 'GUMUS', 'SI=F', 'SI'] },
  { symbol: 'NQ1!', yahooSymbol: 'NQ=F', name: 'E-mini Nasdaq-100 Futures', category: 'futures', typeBadge: 'FUTURES', exchange: 'CME', sector: 'Equity Index Futures', currency: '$', decimals: 2, basePrice: 26322.50, baseChangePct: 1.18, marketCap: 'Futures', peRatio: 0, aliases: ['NQ', 'MNQ', 'NQ=F', 'NASDAQ FUTURES'] },
  { symbol: 'ES1!', yahooSymbol: 'ES=F', name: 'E-mini S&P 500 Futures', category: 'futures', typeBadge: 'FUTURES', exchange: 'CME', sector: 'Equity Index Futures', currency: '$', decimals: 2, basePrice: 7068.75, baseChangePct: 0.22, marketCap: 'Futures', peRatio: 0, aliases: ['ES', 'MES', 'ES=F', 'SP500 FUTURES'] },
  { symbol: 'YM1!', yahooSymbol: 'YM=F', name: 'E-mini Dow ($5) Futures', category: 'futures', typeBadge: 'FUTURES', exchange: 'CBOT', sector: 'Equity Index Futures', currency: '$', decimals: 2, basePrice: 49032.00, baseChangePct: -0.31, marketCap: 'Futures', peRatio: 0, aliases: ['YM', 'YM=F', 'DOW FUTURES'] },
  { symbol: 'RTY1!', yahooSymbol: 'RTY=F', name: 'E-mini Russell 2000 Futures', category: 'futures', typeBadge: 'FUTURES', exchange: 'CME', sector: 'Equity Index Futures', currency: '$', decimals: 2, basePrice: 2646.40, baseChangePct: -0.33, marketCap: 'Futures', peRatio: 0, aliases: ['RTY', 'RTY=F'] },
  { symbol: 'WTI', yahooSymbol: 'CL=F', name: 'WTI Crude Oil Futures', category: 'futures', typeBadge: 'FUTURES', exchange: 'NYMEX', sector: 'Energy & Oil', currency: '$', decimals: 2, basePrice: 77.20, baseChangePct: -5.75, marketCap: 'Commodity', peRatio: 0, aliases: ['CL=F', 'USOIL', 'OIL', 'PETROL'] },
  { symbol: 'BRENT', yahooSymbol: 'BZ=F', name: 'Brent Crude Oil Futures', category: 'futures', typeBadge: 'FUTURES', exchange: 'ICE', sector: 'Energy & Oil', currency: '$', decimals: 2, basePrice: 83.04, baseChangePct: -5.82, marketCap: 'Commodity', peRatio: 0, aliases: ['BZ=F', 'UKOIL', 'BRENT OIL'] },
  { symbol: 'NATGAS', yahooSymbol: 'NG=F', name: 'Henry Hub Natural Gas Futures', category: 'futures', typeBadge: 'FUTURES', exchange: 'NYMEX', sector: 'Energy & Oil', currency: '$', decimals: 3, basePrice: 3.971, baseChangePct: -0.08, marketCap: 'Commodity', peRatio: 0, aliases: ['NG=F', 'NG', 'DOGALGAZ'] },
  { symbol: 'COPPER', yahooSymbol: 'HG=F', name: 'High Grade Copper Futures', category: 'futures', typeBadge: 'COMMODITY CFD', exchange: 'COMEX', sector: 'Industrial Metals', currency: '$', decimals: 3, basePrice: 5.464, baseChangePct: -1.59, marketCap: 'Commodity', peRatio: 0, aliases: ['HG=F', 'HG', 'BAKIR'] },

  // ===================== FOREX (10) =====================
  { symbol: 'EURUSD', yahooSymbol: 'EURUSD=X', name: 'Euro / U.S. Dollar', category: 'forex', typeBadge: 'FOREX', exchange: 'FX', sector: 'G10 Forex Pairs', currency: '', decimals: 4, basePrice: 1.0791, baseChangePct: 0.20, marketCap: 'FX Spot', peRatio: 0, aliases: ['EUR/USD', 'EURUSD=X'] },
  { symbol: 'GBPUSD', yahooSymbol: 'GBPUSD=X', name: 'British Pound / U.S. Dollar', category: 'forex', typeBadge: 'FOREX', exchange: 'FX', sector: 'G10 Forex Pairs', currency: '', decimals: 4, basePrice: 1.2918, baseChangePct: 0.05, marketCap: 'FX Spot', peRatio: 0, aliases: ['GBP/USD', 'GBPUSD=X', 'STERLIN'] },
  { symbol: 'USDJPY', yahooSymbol: 'USDJPY=X', name: 'U.S. Dollar / Japanese Yen', category: 'forex', typeBadge: 'FOREX', exchange: 'FX', sector: 'G10 Forex Pairs', currency: '', decimals: 3, basePrice: 161.370, baseChangePct: -0.09, marketCap: 'FX Spot', peRatio: 0, aliases: ['USD/JPY', 'USDJPY=X'] },
  { symbol: 'USDTRY', yahooSymbol: 'USDTRY=X', name: 'U.S. Dollar / Turkish Lira', category: 'forex', typeBadge: 'FOREX', exchange: 'FX', sector: 'EM Forex Pairs', currency: '', decimals: 4, basePrice: 51.1520, baseChangePct: 0.03, marketCap: 'FX Spot', peRatio: 0, aliases: ['USD/TRY', 'USDTRY=X', 'DOLAR', 'TL'] },
  { symbol: 'EURTRY', yahooSymbol: 'EURTRY=X', name: 'Euro / Turkish Lira', category: 'forex', typeBadge: 'FOREX', exchange: 'FX', sector: 'EM Forex Pairs', currency: '', decimals: 4, basePrice: 55.1619, baseChangePct: 0.15, marketCap: 'FX Spot', peRatio: 0, aliases: ['EUR/TRY', 'EURTRY=X', 'EURO', 'AVRO'] },
  { symbol: 'USDCHF', yahooSymbol: 'USDCHF=X', name: 'U.S. Dollar / Swiss Franc', category: 'forex', typeBadge: 'FOREX', exchange: 'FX', sector: 'G10 Forex Pairs', currency: '', decimals: 4, basePrice: 0.8625, baseChangePct: -0.23, marketCap: 'FX Spot', peRatio: 0, aliases: ['USD/CHF', 'USDCHF=X'] },
  { symbol: 'AUDUSD', yahooSymbol: 'AUDUSD=X', name: 'Australian Dollar / U.S. Dollar', category: 'forex', typeBadge: 'FOREX', exchange: 'FX', sector: 'G10 Forex Pairs', currency: '', decimals: 4, basePrice: 0.6526, baseChangePct: 0.32, marketCap: 'FX Spot', peRatio: 0, aliases: ['AUD/USD', 'AUDUSD=X'] },
  { symbol: 'USDCAD', yahooSymbol: 'USDCAD=X', name: 'U.S. Dollar / Canadian Dollar', category: 'forex', typeBadge: 'FOREX', exchange: 'FX', sector: 'G10 Forex Pairs', currency: '', decimals: 4, basePrice: 1.4382, baseChangePct: -0.15, marketCap: 'FX Spot', peRatio: 0, aliases: ['USD/CAD', 'USDCAD=X'] },
  { symbol: 'NZDUSD', yahooSymbol: 'NZDUSD=X', name: 'New Zealand Dollar / U.S. Dollar', category: 'forex', typeBadge: 'FOREX', exchange: 'FX', sector: 'G10 Forex Pairs', currency: '', decimals: 4, basePrice: 0.5385, baseChangePct: 0.52, marketCap: 'FX Spot', peRatio: 0, aliases: ['NZD/USD', 'NZDUSD=X'] },
  { symbol: 'EURGBP', yahooSymbol: 'EURGBP=X', name: 'Euro / British Pound', category: 'forex', typeBadge: 'FOREX', exchange: 'FX', sector: 'Cross Forex Pairs', currency: '', decimals: 4, basePrice: 0.8345, baseChangePct: 0.16, marketCap: 'FX Spot', peRatio: 0, aliases: ['EUR/GBP', 'EURGBP=X'] },

  // ===================== CRYPTO (12) =====================
  { symbol: 'BTC', yahooSymbol: 'BTC-USD', name: 'Bitcoin / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Digital Assets / Store of Value', currency: '$', decimals: 2, basePrice: 47782.77, baseChangePct: 0.38, marketCap: '$945B', peRatio: 0, aliases: ['BTCUSD', 'BTCUSDT', 'BTC-USD', 'BITCOIN'] },
  { symbol: 'ETH', yahooSymbol: 'ETH-USD', name: 'Ethereum / TetherUS', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Smart Contract Infrastructure', currency: '$', decimals: 2, basePrice: 1464.44, baseChangePct: 0.46, marketCap: '$176B', peRatio: 0, aliases: ['ETHUSD', 'ETHUSDT', 'ETH-USD', 'ETHEREUM'] },
  { symbol: 'SOL', yahooSymbol: 'SOL-USD', name: 'Solana / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Layer-1 Blockchain', currency: '$', decimals: 2, basePrice: 57.34, baseChangePct: 0.44, marketCap: '$28.4B', peRatio: 0, aliases: ['SOLUSD', 'SOLUSDT', 'SOL-USD', 'SOLANA'] },
  { symbol: 'BNB', yahooSymbol: 'BNB-USD', name: 'BNB / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Exchange Ecosystem', currency: '$', decimals: 2, basePrice: 451.69, baseChangePct: 0.45, marketCap: '$64.5B', peRatio: 0, aliases: ['BNBUSD', 'BNBUSDT', 'BNB-USD'] },
  { symbol: 'XRP', yahooSymbol: 'XRP-USD', name: 'XRP / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Cross-Border Settlement', currency: '$', decimals: 4, basePrice: 0.7818, baseChangePct: 0.56, marketCap: '$45.1B', peRatio: 0, aliases: ['XRPUSD', 'XRPUSDT', 'XRP-USD', 'RIPPLE'] },
  { symbol: 'ADA', yahooSymbol: 'ADA-USD', name: 'Cardano / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Layer-1 Blockchain', currency: '$', decimals: 4, basePrice: 0.1240, baseChangePct: 0.45, marketCap: '$4.4B', peRatio: 0, aliases: ['ADAUSD', 'ADAUSDT', 'ADA-USD', 'CARDANO'] },
  { symbol: 'DOGE', yahooSymbol: 'DOGE-USD', name: 'Dogecoin / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Digital Assets / Payments', currency: '$', decimals: 4, basePrice: 0.0479, baseChangePct: 0.73, marketCap: '$7.1B', peRatio: 0, aliases: ['DOGEUSD', 'DOGEUSDT', 'DOGE-USD', 'DOGECOIN'] },
  { symbol: 'AVAX', yahooSymbol: 'AVAX-USD', name: 'Avalanche / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Layer-1 Blockchain', currency: '$', decimals: 3, basePrice: 5.752, baseChangePct: 0.60, marketCap: '$2.4B', peRatio: 0, aliases: ['AVAXUSD', 'AVAXUSDT', 'AVAX-USD', 'AVALANCHE'] },
  { symbol: 'LINK', yahooSymbol: 'LINK-USD', name: 'Chainlink / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Oracle & DeFi Infrastructure', currency: '$', decimals: 3, basePrice: 7.185, baseChangePct: 0.80, marketCap: '$4.6B', peRatio: 0, aliases: ['LINKUSD', 'LINKUSDT', 'LINK-USD', 'CHAINLINK'] },
  { symbol: 'DOT', yahooSymbol: 'DOT-USD', name: 'Polkadot / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Interoperability Protocol', currency: '$', decimals: 4, basePrice: 0.5448, baseChangePct: 1.22, marketCap: '$820M', peRatio: 0, aliases: ['DOTUSD', 'DOTUSDT', 'DOT-USD', 'POLKADOT'] },
  { symbol: 'LTC', yahooSymbol: 'LTC-USD', name: 'Litecoin / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Digital Assets / Payments', currency: '$', decimals: 2, basePrice: 40.24, baseChangePct: 1.01, marketCap: '$3.0B', peRatio: 0, aliases: ['LTCUSD', 'LTCUSDT', 'LTC-USD', 'LITECOIN'] },
  { symbol: 'TRX', yahooSymbol: 'TRX-USD', name: 'TRON / U.S. Dollar', category: 'crypto', typeBadge: 'SPOT CRYPTO', exchange: 'BINANCE / CRYPTO', sector: 'Layer-1 Blockchain', currency: '$', decimals: 4, basePrice: 0.2732, baseChangePct: 0.19, marketCap: '$23.4B', peRatio: 0, aliases: ['TRXUSD', 'TRXUSDT', 'TRX-USD', 'TRON'] },

  // ===================== INDICES (6) =====================
  { symbol: 'SPX', yahooSymbol: '^GSPC', name: 'S&P 500 Index', category: 'indices', typeBadge: 'INDEX', exchange: 'SP', sector: 'US Benchmark Index', currency: '', decimals: 2, basePrice: 7066.17, baseChangePct: 0.28, marketCap: 'Index', peRatio: 0, aliases: ['^GSPC', 'S&P 500', 'SP500'] },
  { symbol: 'NDQ', yahooSymbol: '^NDX', name: 'Nasdaq-100 Index', category: 'indices', typeBadge: 'INDEX', exchange: 'NASDAQ', sector: 'US Tech Benchmark', currency: '', decimals: 2, basePrice: 26312.85, baseChangePct: 1.28, marketCap: 'Index', peRatio: 0, aliases: ['^NDX', 'NASDAQ 100', 'NDX'] },
  { symbol: 'DJI', yahooSymbol: '^DJI', name: 'Dow Jones Industrial Average', category: 'indices', typeBadge: 'INDEX', exchange: 'DJI', sector: 'US Blue-Chip Index', currency: '', decimals: 2, basePrice: 48993.88, baseChangePct: -0.31, marketCap: 'Index', peRatio: 0, aliases: ['^DJI', 'DOW JONES'] },
  { symbol: 'VIX', yahooSymbol: '^VIX', name: 'CBOE Volatility Index', category: 'indices', typeBadge: 'INDEX', exchange: 'CBOE', sector: 'Market Volatility', currency: '', decimals: 2, basePrice: 23.25, baseChangePct: -11.36, marketCap: 'Volatility', peRatio: 0, aliases: ['^VIX', 'VOLATILITY'] },
  { symbol: 'DXY', yahooSymbol: 'DX-Y.NYB', name: 'U.S. Dollar Currency Index', category: 'indices', typeBadge: 'INDEX', exchange: 'ICE', sector: 'Currency Benchmark', currency: '', decimals: 3, basePrice: 105.493, baseChangePct: -0.01, marketCap: 'FX Index', peRatio: 0, aliases: ['DX-Y.NYB', 'DOLLAR INDEX'] },
  { symbol: 'XU100', yahooSymbol: 'XU100.IS', name: 'BIST 100 Index', category: 'indices', typeBadge: 'INDEX', exchange: 'BIST', sector: 'Borsa Istanbul Index', currency: '', decimals: 2, basePrice: 10775.95, baseChangePct: -0.59, marketCap: 'Index', peRatio: 0, aliases: ['XU100.IS', 'BIST100', 'BIST 100'] },

  // ===================== BONDS & YIELDS (4) =====================
  { symbol: 'US10Y', yahooSymbol: '^TNX', name: 'US 10-Year Treasury Yield', category: 'bonds', typeBadge: 'BOND', exchange: 'US TREASURY', sector: 'Sovereign Bond Yields', currency: '', decimals: 3, basePrice: 4.883, baseChangePct: -0.93, marketCap: '10Y Yield', peRatio: 0, aliases: ['^TNX', '10Y YIELD', 'US10Y'] },
  { symbol: 'US05Y', yahooSymbol: '^FVX', name: 'US 5-Year Treasury Yield', category: 'bonds', typeBadge: 'BOND', exchange: 'US TREASURY', sector: 'Sovereign Bond Yields', currency: '', decimals: 3, basePrice: 4.734, baseChangePct: -0.86, marketCap: '5Y Yield', peRatio: 0, aliases: ['^FVX', '5Y YIELD', 'US05Y'] },
  { symbol: 'US30Y', yahooSymbol: '^TYX', name: 'US 30-Year Treasury Yield', category: 'bonds', typeBadge: 'BOND', exchange: 'US TREASURY', sector: 'Sovereign Bond Yields', currency: '', decimals: 3, basePrice: 5.267, baseChangePct: -0.68, marketCap: '30Y Yield', peRatio: 0, aliases: ['^TYX', '30Y YIELD', 'US30Y'] },
  { symbol: 'US13W', yahooSymbol: '^IRX', name: 'US 13-Week T-Bill Yield', category: 'bonds', typeBadge: 'BOND', exchange: 'US TREASURY', sector: 'Short-Term T-Bills', currency: '', decimals: 3, basePrice: 4.245, baseChangePct: 0.12, marketCap: '13W Yield', peRatio: 0, aliases: ['^IRX', 'TBILL', '3M YIELD'] },
];

export const CATALOG_BY_SYMBOL: Record<string, CatalogInstrument> = Object.fromEntries(
  MARKET_CATALOG.map((item) => [item.symbol, item])
);

export const YAHOO_TO_DISPLAY: Record<string, string> = {};
const ALIAS_TO_CATALOG: Record<string, CatalogInstrument> = {};

for (const item of MARKET_CATALOG) {
  YAHOO_TO_DISPLAY[item.yahooSymbol.toUpperCase()] = item.symbol;
  ALIAS_TO_CATALOG[item.symbol.toUpperCase()] = item;
  ALIAS_TO_CATALOG[item.yahooSymbol.toUpperCase()] = item;
  if (item.aliases) {
    for (const al of item.aliases) {
      ALIAS_TO_CATALOG[al.toUpperCase()] = item;
    }
  }
}

export function resolveYahooSymbol(inputSymbol: string): {
  displaySymbol: string;
  yahooSymbol: string;
  catalog?: CatalogInstrument;
} {
  const clean = inputSymbol.toUpperCase().trim().replace(/\s+/g, '');
  const matched = ALIAS_TO_CATALOG[clean];
  if (matched) {
    return {
      displaySymbol: matched.symbol,
      yahooSymbol: matched.yahooSymbol,
      catalog: matched,
    };
  }

  // Handle common TradingView style pairs like ADAUSDT / SOLUSD / EURJPY
  if (clean.endsWith('USDT') && clean.length > 4) {
    const base = clean.slice(0, -4);
    if (ALIAS_TO_CATALOG[base]) {
      const cat = ALIAS_TO_CATALOG[base];
      return { displaySymbol: cat.symbol, yahooSymbol: cat.yahooSymbol, catalog: cat };
    }
    return { displaySymbol: base, yahooSymbol: `${base}-USD` };
  }

  return { displaySymbol: clean, yahooSymbol: clean };
}

export function inferAssetMeta(
  symbol: string,
  quoteType?: string,
  exchange?: string
): {
  category: AssetCategory;
  typeBadge: TypeBadge;
  currency: string;
  decimals: number;
} {
  const upper = symbol.toUpperCase().trim();
  const cat = ALIAS_TO_CATALOG[upper];
  if (cat) {
    return {
      category: cat.category,
      typeBadge: cat.typeBadge,
      currency: cat.currency,
      decimals: cat.decimals,
    };
  }

  const qt = (quoteType || '').toUpperCase();
  if (qt === 'ETF' || qt === 'MUTUALFUND') {
    return { category: 'funds', typeBadge: 'FUND ETF', currency: '$', decimals: 2 };
  }
  if (qt === 'FUTURE' || upper.endsWith('=F')) {
    return { category: 'futures', typeBadge: 'FUTURES', currency: '$', decimals: 2 };
  }
  if (qt === 'CURRENCY' || upper.endsWith('=X')) {
    return {
      category: 'forex',
      typeBadge: 'FOREX',
      currency: '',
      decimals: upper.includes('JPY') ? 3 : 4,
    };
  }
  if (qt === 'CRYPTOCURRENCY' || upper.endsWith('-USD')) {
    return { category: 'crypto', typeBadge: 'SPOT CRYPTO', currency: '$', decimals: 2 };
  }
  if (qt === 'INDEX' || upper.startsWith('^')) {
    if (upper === '^TNX' || upper === '^FVX' || upper === '^TYX' || upper === '^IRX') {
      return { category: 'bonds', typeBadge: 'BOND', currency: '', decimals: 3 };
    }
    return { category: 'indices', typeBadge: 'INDEX', currency: '', decimals: 2 };
  }

  const isBist = upper.endsWith('.IS') || (exchange || '').toUpperCase().includes('IST');
  return {
    category: 'stocks',
    typeBadge: 'STOCK',
    currency: isBist ? '₺' : '$',
    decimals: 2,
  };
}

export function getPriceDecimals(stock?: Partial<StockData>, samplePrice?: number): number {
  if (stock?.decimals !== undefined) return stock.decimals;
  const p = samplePrice ?? stock?.price ?? 100;
  if (stock?.category === 'forex') return p > 50 ? 3 : 4;
  if (stock?.category === 'bonds') return 3;
  if (p > 0 && p < 1) return 4;
  if (p >= 1 && p < 15 && stock?.category === 'crypto') return 3;
  return 2;
}

export function formatAssetPrice(price: number, stock?: Partial<StockData>): string {
  if (!Number.isFinite(price)) return '—';
  const decimals = getPriceDecimals(stock, price);
  const formatted = price.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  if (stock?.category === 'bonds' || stock?.typeBadge === 'BOND') {
    return `${formatted}%`;
  }
  if (
    stock?.category === 'forex' ||
    stock?.category === 'indices' ||
    stock?.typeBadge === 'FOREX' ||
    stock?.typeBadge === 'INDEX'
  ) {
    return formatted;
  }

  const prefix = stock?.currency !== undefined ? stock.currency : '$';
  return `${prefix}${formatted}`;
}

function generateBaselineSeries(
  basePrice: number,
  changePct: number,
  decimals: number,
  labels: string[],
  spreadFactor: number,
  seedOffset: number
): ChartPoint[] {
  const startPrice = basePrice / (1 + (changePct * spreadFactor) / 100);
  const len = labels.length;
  return labels.map((time, idx) => {
    const t = len > 1 ? idx / (len - 1) : 1;
    const wave =
      Math.sin((idx + 1 + seedOffset) * 1.35) * 0.004 * spreadFactor +
      Math.cos((idx + seedOffset) * 0.85) * 0.002 * spreadFactor;
    const raw =
      idx === len - 1
        ? basePrice
        : startPrice + (basePrice - startPrice) * t + basePrice * wave;
    const price = Number(Math.max(0.0001, raw).toFixed(decimals));
    const ma20 = Number((price * (1 - 0.003 * (1 - t))).toFixed(decimals));
    const volume = Math.round(25 + Math.abs(Math.sin(idx + seedOffset)) * 55);
    return { time, price, volume, ma20 };
  });
}

export function buildCatalogStockData(inst: CatalogInstrument): StockData {
  const seed = inst.symbol
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const price = Number(inst.basePrice.toFixed(inst.decimals));
  const prev = price / (1 + inst.baseChangePct / 100);
  const change = Number((price - prev).toFixed(inst.decimals));
  const open = Number(prev.toFixed(inst.decimals));
  const high = Number(Math.max(price, open * 1.008, price * 1.005).toFixed(inst.decimals));
  const low = Number(Math.min(price, open * 0.992, price * 0.995).toFixed(inst.decimals));
  const week52High = Number((price * 1.18).toFixed(inst.decimals));
  const week52Low = Number((price * 0.74).toFixed(inst.decimals));

  const sentiment: StockData['aiInsight']['sentiment'] =
    inst.baseChangePct >= 0.4 ? 'Bullish' : inst.baseChangePct <= -0.8 ? 'Bearish' : 'Neutral';
  const score = Math.min(93, Math.max(42, Math.round(66 + inst.baseChangePct * 4)));

  return {
    symbol: inst.symbol,
    name: inst.name,
    price,
    change,
    changePercent: Number(inst.baseChangePct.toFixed(2)),
    open,
    high,
    low,
    volume: inst.category === 'forex' ? 'FX Liquid' : inst.category === 'bonds' ? 'Yield' : '12.4M',
    marketCap: inst.marketCap,
    peRatio: inst.peRatio,
    week52High,
    week52Low,
    sector: inst.sector,
    exchange: inst.exchange,
    category: inst.category,
    typeBadge: inst.typeBadge,
    yahooSymbol: inst.yahooSymbol,
    currency: inst.currency,
    decimals: inst.decimals,
    history: {
      '15M': generateBaselineSeries(
        price,
        inst.baseChangePct,
        inst.decimals,
        ['-15m', '-13m', '-11m', '-9m', '-7m', '-5m', '-3m', '-1m', 'Now'],
        0.22,
        seed + 1
      ),
      '1D': generateBaselineSeries(
        price,
        inst.baseChangePct,
        inst.decimals,
        ['09:30', '10:30', '11:30', '12:30', '13:30', '14:30', '15:30', '16:00'],
        1,
        seed
      ),
      '1W': generateBaselineSeries(
        price,
        inst.baseChangePct,
        inst.decimals,
        ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        2.2,
        seed + 3
      ),
      '1M': generateBaselineSeries(
        price,
        inst.baseChangePct,
        inst.decimals,
        ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Now'],
        4.5,
        seed + 7
      ),
      '1Y': generateBaselineSeries(
        price,
        inst.baseChangePct,
        inst.decimals,
        ['Q1', 'Q2', 'Q3', 'Q4', 'YTD', 'Now'],
        11,
        seed + 11
      ),
    },
    aiInsight: {
      sentiment,
      sentimentScore: score,
      summary: `${inst.name} (${inst.symbol}) is trading at ${formatAssetPrice(price, inst)} (${
        inst.baseChangePct >= 0 ? '+' : ''
      }${inst.baseChangePct.toFixed(2)}%) on ${inst.exchange}. Technical structure shows institutional participation near key ${inst.sector.toLowerCase()} levels.`,
      catalysts: [
        `Active ${inst.typeBadge.toLowerCase()} liquidity across ${inst.exchange} sessions.`,
        `Momentum tracking near key support (${formatAssetPrice(low * 0.99, inst)}) and breakout zones.`,
      ],
      risks: [
        `Macro volatility across ${inst.sector.toLowerCase()} and shifting rate expectations.`,
        `Intraday spread expansion around major economic releases.`,
      ],
      technicalLevels: {
        support: Number((low * 0.985).toFixed(inst.decimals)),
        resistance: Number((high * 1.015).toFixed(inst.decimals)),
        targetPrice: Number((price * (sentiment === 'Bearish' ? 0.96 : 1.08)).toFixed(inst.decimals)),
      },
    },
  };
}
