import { MARKET_CATALOG, buildCatalogStockData } from './marketCatalog';
import { NewsItem, StockData } from './types';

export type { AssetCategory, ChartPoint, NewsItem, StockData, TypeBadge } from './types';

const CUSTOM_INSIGHTS: Record<string, StockData['aiInsight']> = {
  NVDA: {
    sentiment: 'Bullish',
    sentimentScore: 88,
    summary:
      'Sustained hyperscaler demand for Blackwell GPU clusters continues to anchor data-center revenue visibility and high double-digit gross margins.',
    catalysts: [
      'Next-gen AI rack-scale architecture shipments accelerating across cloud providers.',
      'Sovereign AI compute buildouts expanding across Europe, Middle East, and APAC.',
      'CUDA and enterprise software stack strengthening recurring moat.',
    ],
    risks: [
      'Advanced CoWoS packaging capacity bottlenecks across foundry partners.',
      'Export restriction sensitivity on high-performance accelerators.',
    ],
    technicalLevels: { support: 121.0, resistance: 134.5, targetPrice: 152.0 },
  },
  AAPL: {
    sentiment: 'Bullish',
    sentimentScore: 82,
    summary:
      'High-margin Services recurring revenue expansion continues to buffer hardware cyclicality while on-device AI upgrades support ecosystem retention.',
    catalysts: [
      'Services segment maintaining gross margins above 70%.',
      'Installed base passing 2.2B active devices globally.',
      'Disciplined share buyback program reducing float.',
    ],
    risks: [
      'Regulatory app-store scrutiny in the EU and US.',
      'Smartphone market share competition in Greater China.',
    ],
    technicalLevels: { support: 325.0, resistance: 348.0, targetPrice: 372.0 },
  },
  BTC: {
    sentiment: 'Bullish',
    sentimentScore: 87,
    summary:
      'Spot ETF institutional allocation flows and dwindling liquid exchange balances continue to compress available float ahead of liquidity expansion.',
    catalysts: [
      'Sustained institutional custody inflows through regulated spot ETFs.',
      'Post-halving issuance scarcity tightening liquid supply.',
      'Rising corporate and sovereign treasury diversification demand.',
    ],
    risks: [
      'Sharp derivatives open-interest leverage flushes around resistance zones.',
      'Macro liquidity tightening if US real yields spike.',
    ],
    technicalLevels: { support: 45200, resistance: 50500, targetPrice: 56000 },
  },
  ETH: {
    sentiment: 'Neutral',
    sentimentScore: 71,
    summary:
      'Layer-2 rollup adoption drives record ecosystem activity while ETH/USD consolidates with balanced staking yields and steady ETF institutional custody.',
    catalysts: [
      'Layer-2 scaling dramatically reducing user settlement fees.',
      'Tokenization and institutional RWA pilots settling on Ethereum.',
      'Staking yield attractiveness alongside fee-burn mechanics.',
    ],
    risks: [
      'L1 fee revenue migration toward Layer-2 networks.',
      'Stiffer Layer-1 competition for retail DEX volume.',
    ],
    technicalLevels: { support: 1390, resistance: 1540, targetPrice: 1750 },
  },
  XAUUSD: {
    sentiment: 'Bullish',
    sentimentScore: 86,
    summary:
      'Spot and COMEX Gold remain supported by sovereign central-bank reserve accumulation, fiscal deficit hedging, and geopolitical haven demand.',
    catalysts: [
      'Persistent central-bank net gold purchasing across emerging markets.',
      'Real-yield moderation improving non-yielding asset carry.',
      'Portfolio diversification demand into hard monetary assets.',
    ],
    risks: [
      'Hawkish Federal Reserve surprises pushing DXY higher.',
      'Profit-taking volatility near psychological round milestones.',
    ],
    technicalLevels: { support: 3680.0, resistance: 3810.0, targetPrice: 3980.0 },
  },
  USDTRY: {
    sentiment: 'Neutral',
    sentimentScore: 61,
    summary:
      'USD/TRY maintains controlled gradual carry dynamics as domestic tight monetary stance balances inflation expectations and FX reserve accumulation.',
    catalysts: [
      'High TRY policy rate differential attracting carry-trade inflows.',
      'Improving external current-account and tourism seasonal inflows.',
    ],
    risks: [
      'Global DXY strength or EM risk-off shocks.',
      'Domestic inflation stickiness affecting real exchange rate.',
    ],
    technicalLevels: { support: 50.65, resistance: 51.65, targetPrice: 52.4 },
  },
};

export const INITIAL_STOCKS: Record<string, StockData> = Object.fromEntries(
  MARKET_CATALOG.map((inst) => {
    const base = buildCatalogStockData(inst);
    if (CUSTOM_INSIGHTS[inst.symbol]) {
      base.aiInsight = CUSTOM_INSIGHTS[inst.symbol];
    }
    return [inst.symbol, base];
  })
);

export const MARKET_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    title: 'NVIDIA Expands Blackwell Enterprise GPU Cluster Allocations for Tier-1 Hyper-scalers',
    source: 'Bloomberg Technology',
    time: '12m ago',
    relatedSymbol: 'NVDA',
    sentiment: 'Bullish',
    score: 94,
    summary:
      'Executive supply chain verification confirms TSMC advanced packaging bottlenecks are easing faster than anticipated for Q4.',
  },
  {
    id: 'news-2',
    title: 'Federal Reserve Policy Signals Cautious Path Ahead of Upcoming US Inflation Data',
    source: 'Financial Times',
    time: '34m ago',
    relatedSymbol: 'SPY',
    sentiment: 'Neutral',
    score: 52,
    summary:
      'Treasury yields consolidate as bond traders balance strong job market resilience against rate trajectory expectations.',
  },
  {
    id: 'news-3',
    title: 'Spot Gold & COMEX Futures Hold Near Cycle Highs on Central Bank Reserve Buying',
    source: 'Reuters Commodities',
    time: '48m ago',
    relatedSymbol: 'XAUUSD',
    sentiment: 'Bullish',
    score: 84,
    summary:
      'Emerging market central banks extended consecutive monthly bullion purchases while ETF inflows resumed.',
  },
  {
    id: 'news-4',
    title: 'EUR/USD & USD/TRY Track Divergent Central Bank Rate Expectations Ahead of CPI',
    source: 'Wall Street Journal',
    time: '1h ago',
    relatedSymbol: 'EURUSD',
    sentiment: 'Neutral',
    score: 58,
    summary:
      'G10 currency volatility ticks modestly higher as desks price diverging transatlantic rate trajectories.',
  },
  {
    id: 'news-5',
    title: 'Bitcoin & Ethereum Exchange Reserves Shrink as Institutional Spot Allocations Persist',
    source: 'CoinDesk Intelligence',
    time: '2h ago',
    relatedSymbol: 'BTC',
    sentiment: 'Bullish',
    score: 89,
    summary:
      'Liquid supply on centralized venues drops further as long-term cold custody wallets absorb steady ETF demand.',
  },
];

export const MARKET_INDICES = [
  { symbol: 'S&P 500', value: '7,066.17', change: '+19.60', percent: '+0.28%', up: true },
  { symbol: 'NASDAQ 100', value: '26,312.85', change: '+332.73', percent: '+1.28%', up: true },
  { symbol: 'DOW JONES', value: '48,993.88', change: '-155.02', percent: '-0.31%', up: false },
  { symbol: 'BIST 100', value: '10,775.95', change: '-63.55', percent: '-0.59%', up: false },
  { symbol: 'GOLD (XAU)', value: '$3,743.70', change: '-2.10', percent: '-0.06%', up: false },
  { symbol: 'BTC/USD', value: '$47,782.77', change: '+181.30', percent: '+0.38%', up: true },
  { symbol: 'USD/TRY', value: '51.1520', change: '+0.0167', percent: '+0.03%', up: true },
  { symbol: 'US 10Y', value: '4.88%', change: '-0.05', percent: '-0.93%', up: false },
  { symbol: 'VIX', value: '23.25', change: '-2.98', percent: '-11.36%', up: false },
];
