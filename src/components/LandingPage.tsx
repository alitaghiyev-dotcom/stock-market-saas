'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { StockData, AssetCategory, MARKET_NEWS, NewsItem } from '../data/stocks';
import {
  ASSET_CATEGORIES,
  formatAssetPrice,
  getPriceDecimals,
} from '../data/marketCatalog';
import { TickerTape, IndexQuote } from './TickerTape';
import StockChart from './StockChart';
import BrandLogo from './BrandLogo';
import AssetIcon from './AssetIcon';
import { GoogleLogoSvg, PlanTier } from './AuthModal';
import { usePreferences } from '../context/PreferencesContext';
import {
  translateSentiment,
  getLocalizedBaselineInsight,
  translateCategoryLabel,
  translateTypeBadge,
  translateRelativeTime,
  translateNewsItem,
} from '../lib/i18n';
import {
  Activity,
  CandlestickChart,
  Bell,
  ArrowRight,
  Check,
  LogOut,
  Sun,
  Moon,
  ShieldCheck,
  Lock,
  Cloud,
  Globe,
  ExternalLink,
} from 'lucide-react';

interface LandingPageProps {
  stocks: Record<string, StockData>;
  indices: IndexQuote[];
  isSignedIn: boolean;
  userDisplayName?: string;
  userPhotoURL?: string | null;
  activePlan: PlanTier;
  onOpenLogin: () => void;
  onOpenSignup: (plan?: PlanTier) => void;
  onEnterTerminal: (symbol?: string) => void;
  onOpenSymbolSearch?: (category?: 'all' | AssetCategory) => void;
  onSignOut: () => void;
}

const PREVIEW_SYMBOLS = ['BTC', 'ETH', 'NVDA', 'XAUUSD', 'EURUSD', 'SPY', 'THYAO.IS'];
const CHART_SHOWCASE_SYMBOLS = ['BTC', 'ETH', 'NVDA', 'XAUUSD', 'EURUSD', 'USDTRY', 'SPY', 'THYAO.IS'];
const RESEARCH_SHOWCASE_SYMBOLS = ['BTC', 'NVDA', 'XAUUSD', 'USDTRY', 'THYAO.IS'];
const ALL_SCREENER_SYMBOLS = [
  'BTC',
  'ETH',
  'SOL',
  'NVDA',
  'AAPL',
  'MSFT',
  'THYAO.IS',
  'SPY',
  'QQQ',
  'XAUUSD',
  'NQ1!',
  'WTI',
  'EURUSD',
  'USDTRY',
  'SPX',
];

export const LandingPage: React.FC<LandingPageProps> = ({
  stocks,
  indices,
  isSignedIn,
  userDisplayName,
  userPhotoURL,
  activePlan,
  onOpenLogin,
  onOpenSignup,
  onEnterTerminal,
  onOpenSymbolSearch,
  onSignOut,
}) => {
  const { lang, setLang, theme, toggleTheme, t } = usePreferences();

  // Hero mini-terminal symbol
  const [previewSymbol, setPreviewSymbol] = useState<string>('BTC');
  // Section 1 (#markets) screener filter
  const [screenerCategory, setScreenerCategory] = useState<'all' | AssetCategory>('all');
  // Section 2 (#charting) interactive charting showcase
  const [showcaseSymbol, setShowcaseSymbol] = useState<string>('BTC');
  const [showcaseTf, setShowcaseTf] = useState<'15M' | '1D' | '1W' | '1M' | '1Y'>('1D');
  const [showcaseLiveStock, setShowcaseLiveStock] = useState<StockData | null>(null);
  // Section 3 (#ai-signals) research brief + live news wire
  const [researchSymbol, setResearchSymbol] = useState<string>('BTC');
  const [wireNews, setWireNews] = useState<NewsItem[]>(MARKET_NEWS);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Fetch non-1D chart ranges on demand for the #charting interactive showcase
  useEffect(() => {
    if (showcaseTf === '1D') {
      Promise.resolve().then(() => setShowcaseLiveStock(null));
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `/api/stocks?symbol=${encodeURIComponent(showcaseSymbol)}&range=${showcaseTf}`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.stock) {
          setShowcaseLiveStock(data.stock as StockData);
        }
      } catch {
        // fallback cleanly to stocks[showcaseSymbol]
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [showcaseSymbol, showcaseTf]);

  // Fetch live financial news wire for #ai-signals
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/news');
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.news) && data.news.length > 0) {
          setWireNews(data.news);
        }
      } catch {
        // keep default MARKET_NEWS
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const previewStock = stocks[previewSymbol] || stocks['BTC'] || stocks['NVDA'];
  const previewDec = getPriceDecimals(previewStock);
  const previewSeries = useMemo(() => previewStock?.history['1D'] || [], [previewStock]);
  const previewInsight = useMemo(
    () => (previewStock ? getLocalizedBaselineInsight(previewStock, lang) : null),
    [previewStock, lang]
  );

  const chartShowcaseStock =
    showcaseLiveStock && showcaseLiveStock.symbol === showcaseSymbol
      ? showcaseLiveStock
      : stocks[showcaseSymbol] || stocks['BTC'] || stocks['NVDA'];

  const researchStock = stocks[researchSymbol] || stocks['BTC'] || stocks['NVDA'];
  const researchInsight = useMemo(
    () => (researchStock ? getLocalizedBaselineInsight(researchStock, lang) : null),
    [researchStock, lang]
  );

  const screenerStocks = useMemo(() => {
    if (screenerCategory === 'all') {
      return ALL_SCREENER_SYMBOLS.map((sym) => stocks[sym]).filter(
        (s): s is StockData => Boolean(s)
      );
    }
    return Object.values(stocks).filter(
      (s) => (s.category || 'stocks') === screenerCategory
    );
  }, [stocks, screenerCategory]);

  // Build mini candlestick + SMA-20 + volume geometry for Hero Preview
  const candleGeometry = useMemo(() => {
    const w = 380;
    const h = 112;
    const plotH = 84;
    if (previewSeries.length === 0) {
      return {
        candles: [],
        smaPath: '',
        volBars: [],
        currentY: plotH / 2,
      };
    }

    const allPrices = previewSeries.flatMap((p) =>
      p.ma20 !== undefined ? [p.price, p.ma20] : [p.price]
    );
    const minP = Math.min(...allPrices);
    const maxP = Math.max(...allPrices);
    const rangeP = maxP - minP || Math.max(maxP * 0.015, 0.001);
    const padMin = minP - rangeP * 0.08;
    const padRange = rangeP * 1.16;

    const toY = (val: number) => plotH - ((val - padMin) / padRange) * plotH;
    const maxVol = Math.max(...previewSeries.map((p) => p.volume), 1);

    const candles = previewSeries.map((pt, i) => {
      const prev = i > 0 ? previewSeries[i - 1] : pt;
      const x =
        previewSeries.length > 1
          ? 12 + (i / (previewSeries.length - 1)) * (w - 24)
          : w / 2;
      const openY = toY(prev.price);
      const closeY = toY(pt.price);
      const bodyTop = Math.min(openY, closeY);
      const bodyH = Math.max(2.5, Math.abs(openY - closeY));
      const wickTop = Math.max(4, bodyTop - 6);
      const wickBottom = Math.min(plotH - 2, bodyTop + bodyH + 6);
      const isUp = pt.price >= prev.price;
      return { x, bodyTop, bodyH, wickTop, wickBottom, isUp };
    });

    const smaPts = previewSeries
      .map((pt, i) => {
        if (pt.ma20 === undefined) return null;
        const x =
          previewSeries.length > 1
            ? 12 + (i / (previewSeries.length - 1)) * (w - 24)
            : w / 2;
        return { x, y: toY(pt.ma20) };
      })
      .filter((v): v is { x: number; y: number } => v !== null);

    const smaPath = smaPts.reduce(
      (acc, cur, idx) => (idx === 0 ? `M ${cur.x} ${cur.y}` : `${acc} L ${cur.x} ${cur.y}`),
      ''
    );

    const volBars = previewSeries.map((pt, i) => {
      const prev = i > 0 ? previewSeries[i - 1] : pt;
      const x =
        previewSeries.length > 1
          ? 12 + (i / (previewSeries.length - 1)) * (w - 24)
          : w / 2;
      const barH = Math.max(2, (pt.volume / maxVol) * 20);
      return {
        x,
        y: h - barH,
        h: barH,
        isUp: pt.price >= prev.price,
      };
    });

    const lastPrice = previewSeries[previewSeries.length - 1].price;
    return { candles, smaPath, volBars, currentY: toY(lastPrice) };
  }, [previewSeries]);

  const gainColor = theme === 'dark' ? '#22c55e' : '#16a34a';
  const lossColor = theme === 'dark' ? '#f43f5e' : '#e11d48';
  const gridStroke = theme === 'dark' ? '#27272a' : '#e4e4e7';

  const bidPrice = previewStock ? previewStock.price * 0.9994 : 0;
  const askPrice = previewStock ? previewStock.price * 1.0006 : 0;
  const isPreviewUp = (previewStock?.changePercent ?? 0) >= 0;

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 dark:bg-[#09090b] dark:text-zinc-100 font-sans transition-colors">
      {/* Sticky Trading Header */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-7">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center select-none cursor-pointer group"
            >
              <BrandLogo size="md" className="transition-transform group-hover:scale-[1.02]" />
            </button>

            <nav className="hidden lg:flex items-center gap-5 text-xs text-zinc-600 dark:text-zinc-400">
              <button
                type="button"
                onClick={() => scrollToSection('markets')}
                className="hover:text-zinc-950 dark:hover:text-white transition cursor-pointer"
              >
                {t.landing.navMarkets}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('charting')}
                className="hover:text-zinc-950 dark:hover:text-white transition cursor-pointer"
              >
                {t.landing.navCharting}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('ai-signals')}
                className="hover:text-zinc-950 dark:hover:text-white transition cursor-pointer"
              >
                {t.landing.navAiSignals}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('pricing')}
                className="hover:text-zinc-950 dark:hover:text-white transition cursor-pointer"
              >
                {t.landing.navPricing}
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Language Switcher EN | TR */}
            <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded transition cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white font-semibold shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('tr')}
                className={`px-2 py-0.5 rounded transition cursor-pointer ${
                  lang === 'tr'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white font-semibold shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                TR
              </button>
            </div>

            {/* Theme Toggle Sun / Moon */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition cursor-pointer"
              title={theme === 'dark' ? t.common.switchToLight : t.common.switchToDark}
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>

            {!isSignedIn ? (
              <>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="px-2.5 sm:px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-transparent transition whitespace-nowrap cursor-pointer"
                >
                  {t.landing.logIn}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSignup('starter')}
                  className="px-3 sm:px-3.5 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 rounded-lg transition shadow-xs whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <GoogleLogoSvg className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.landing.openAccount}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="hidden md:inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white mr-1 cursor-pointer"
                >
                  {userPhotoURL && (
                    <Image
                      src={userPhotoURL}
                      alt={userDisplayName || 'Account'}
                      width={22}
                      height={22}
                      unoptimized
                      className="w-5.5 h-5.5 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                    />
                  )}
                  <span>
                    {t.landing.hiUser}{' '}
                    <span className="text-zinc-900 dark:text-zinc-100 font-medium">
                      {userDisplayName?.split(/\s+/)[0]}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-2.5 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white rounded-lg border border-zinc-200 dark:border-zinc-800 transition inline-flex items-center gap-1 cursor-pointer"
                >
                  <LogOut size={12} />
                  <span className="hidden sm:inline">{t.landing.logOut}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEnterTerminal()}
                  className="px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 rounded-lg transition inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <span>{t.landing.openTerminal}</span>
                  <ArrowRight size={12} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Live Indices Ribbon */}
      <TickerTape
        indices={indices}
        onSelectTicker={(sym) => {
          onEnterTerminal(sym);
        }}
      />

      {/* Hero Showcase */}
      <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              {t.landing.heroMarketsLine}
            </p>

            <h1 className="text-3xl sm:text-5xl font-semibold text-zinc-950 dark:text-white tracking-tight leading-[1.1]">
              {t.landing.heroTitle}
            </h1>

            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl">
              {t.landing.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {!isSignedIn ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenSignup('starter')}
                    className="px-5 py-2.5 text-xs sm:text-sm font-medium bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 rounded-lg transition shadow-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <GoogleLogoSvg className="w-4 h-4 shrink-0" />
                    <span>{t.landing.ctaGoogleStart}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('markets')}
                    className="px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{t.landing.ctaExploreMarkets}</span>
                    <ArrowRight size={14} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onEnterTerminal()}
                  className="px-5 py-2.5 text-xs sm:text-sm font-medium bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 rounded-lg transition inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <span>{t.landing.ctaOpenTerminal}</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>

            {/* 4 Grounded Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-zinc-200 dark:border-zinc-800/70">
              <div>
                <span className="text-base font-semibold font-mono text-zinc-950 dark:text-white block">
                  {t.landing.kpiSymbolsVal}
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {t.landing.kpiSymbolsLabel}
                </span>
              </div>
              <div>
                <span className="text-base font-semibold font-mono text-zinc-950 dark:text-white block">
                  {t.landing.kpiSyncVal}
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {t.landing.kpiSyncLabel}
                </span>
              </div>
              <div>
                <span className="text-base font-semibold font-mono text-zinc-950 dark:text-white block">
                  {t.landing.kpiIntervalsVal}
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {t.landing.kpiIntervalsLabel}
                </span>
              </div>
              <div>
                <span className="text-base font-semibold font-mono text-zinc-950 dark:text-white block">
                  {t.landing.kpiAiVal}
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {t.landing.kpiAiLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Interactive Market Ticket Preview */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-lg dark:shadow-2xl">
              {/* Interactive Ticker Tabs */}
              <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800/70 bg-zinc-50 dark:bg-zinc-900/40 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {PREVIEW_SYMBOLS.map((sym) => {
                    const s = stocks[sym];
                    const active = sym === previewSymbol;
                    const up = (s?.changePercent ?? 0) >= 0;
                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => setPreviewSymbol(sym)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-zinc-900 text-white dark:bg-zinc-800 dark:text-white font-semibold'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/40'
                        }`}
                      >
                        <AssetIcon symbol={sym} category={s?.category} size="xs" />
                        <span>{sym}</span>
                        {s && (
                          <span
                            className={
                              up
                                ? active
                                  ? 'text-emerald-400'
                                  : 'text-emerald-600 dark:text-emerald-400'
                                : active
                                ? 'text-rose-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }
                          >
                            {up ? `+${s.changePercent.toFixed(1)}%` : `${s.changePercent.toFixed(1)}%`}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">
                  {t.common.live}
                </span>
              </div>

              {previewStock && (
                <div className="p-4 sm:p-5 space-y-4">
                  {/* Header with Bid / Ask Spread */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <AssetIcon
                          symbol={previewStock.symbol}
                          category={previewStock.category}
                          size="md"
                        />
                        <span className="font-semibold text-base text-zinc-950 dark:text-white">
                          {previewStock.name}
                        </span>
                        <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                          {previewStock.exchange || 'NASDAQ'}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2.5 mt-1">
                        <span className="text-2xl sm:text-3xl font-semibold font-mono text-zinc-950 dark:text-white">
                          {formatAssetPrice(previewStock.price, previewStock)}
                        </span>
                        <span
                          className={`text-xs font-mono font-medium ${
                            isPreviewUp
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {isPreviewUp ? '+' : ''}
                          {previewStock.change.toFixed(previewDec)} ({isPreviewUp ? '+' : ''}
                          {previewStock.changePercent.toFixed(2)}%)
                        </span>
                      </div>
                    </div>

                    {/* Bid / Ask Spread Pills */}
                    <div className="flex items-center gap-1.5 text-[10px] font-mono">
                      <div className="px-2 py-1 rounded bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                        <span className="opacity-70 mr-1">{t.landing.bid}</span>
                        <span className="font-semibold">
                          {formatAssetPrice(bidPrice, previewStock)}
                        </span>
                      </div>
                      <div className="px-2 py-1 rounded bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400">
                        <span className="opacity-70 mr-1">{t.landing.ask}</span>
                        <span className="font-semibold">
                          {formatAssetPrice(askPrice, previewStock)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Candlestick + SMA-20 SVG Chart */}
                  <div className="h-32 w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800/60 rounded-xl p-2.5">
                    <svg viewBox="0 0 380 112" className="w-full h-full" preserveAspectRatio="none">
                      {[20, 50, 80].map((gy) => (
                        <line
                          key={gy}
                          x1="0"
                          y1={gy}
                          x2="380"
                          y2={gy}
                          stroke={gridStroke}
                          strokeWidth="0.7"
                          strokeDasharray="2 3"
                          vectorEffect="non-scaling-stroke"
                        />
                      ))}

                      <line
                        x1="0"
                        y1={candleGeometry.currentY}
                        x2="380"
                        y2={candleGeometry.currentY}
                        stroke={isPreviewUp ? gainColor : lossColor}
                        strokeWidth="0.8"
                        strokeDasharray="3 3"
                        opacity="0.55"
                        vectorEffect="non-scaling-stroke"
                      />

                      {candleGeometry.volBars.map((v, idx) => (
                        <rect
                          key={`v-${idx}`}
                          x={v.x - 4}
                          y={v.y}
                          width="8"
                          height={v.h}
                          fill={v.isUp ? gainColor : lossColor}
                          opacity="0.2"
                          rx="1"
                        />
                      ))}

                      {candleGeometry.smaPath && (
                        <path
                          d={candleGeometry.smaPath}
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="1.2"
                          strokeDasharray="3 2"
                          opacity="0.85"
                          vectorEffect="non-scaling-stroke"
                        />
                      )}

                      {candleGeometry.candles.map((c, idx) => (
                        <g key={`c-${idx}`}>
                          <line
                            x1={c.x}
                            y1={c.wickTop}
                            x2={c.x}
                            y2={c.wickBottom}
                            stroke={c.isUp ? gainColor : lossColor}
                            strokeWidth="1.1"
                            vectorEffect="non-scaling-stroke"
                          />
                          <rect
                            x={c.x - 4}
                            y={c.bodyTop}
                            width="8"
                            height={c.bodyH}
                            fill={c.isUp ? gainColor : lossColor}
                            rx="1"
                          />
                        </g>
                      ))}
                    </svg>
                  </div>

                  {/* Monospace OHLCV Strip */}
                  <div className="grid grid-cols-5 gap-1.5 text-[10px] sm:text-[11px] font-mono">
                    <div className="bg-zinc-50 dark:bg-zinc-900/60 p-2 rounded border border-zinc-200 dark:border-zinc-800/60">
                      <span className="text-zinc-500 block text-[9px]">{t.common.open}</span>
                      <span className="text-zinc-900 dark:text-zinc-200">
                        {formatAssetPrice(previewStock.open, previewStock)}
                      </span>
                    </div>
                    <div className="bg-zinc-50 dark:bg-zinc-900/60 p-2 rounded border border-zinc-200 dark:border-zinc-800/60">
                      <span className="text-zinc-500 block text-[9px]">{t.common.high}</span>
                      <span className="text-zinc-900 dark:text-zinc-200">
                        {formatAssetPrice(previewStock.high, previewStock)}
                      </span>
                    </div>
                    <div className="bg-zinc-50 dark:bg-zinc-900/60 p-2 rounded border border-zinc-200 dark:border-zinc-800/60">
                      <span className="text-zinc-500 block text-[9px]">{t.common.low}</span>
                      <span className="text-zinc-900 dark:text-zinc-200">
                        {formatAssetPrice(previewStock.low, previewStock)}
                      </span>
                    </div>
                    <div className="bg-zinc-50 dark:bg-zinc-900/60 p-2 rounded border border-zinc-200 dark:border-zinc-800/60">
                      <span className="text-zinc-500 block text-[9px]">
                        {t.landing.week52HighShort}
                      </span>
                      <span className="text-zinc-900 dark:text-zinc-200">
                        {formatAssetPrice(previewStock.week52High, previewStock)}
                      </span>
                    </div>
                    <div className="bg-zinc-50 dark:bg-zinc-900/60 p-2 rounded border border-zinc-200 dark:border-zinc-800/60">
                      <span className="text-zinc-500 block text-[9px]">{t.common.volShort}</span>
                      <span className="text-zinc-900 dark:text-zinc-200 truncate block">
                        {previewStock.volume}
                      </span>
                    </div>
                  </div>

                  {previewInsight && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono pt-1 border-t border-zinc-100 dark:border-zinc-800/60">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {t.landing.previewHint}
                      </span>
                      <button
                        type="button"
                        onClick={() => onEnterTerminal(previewSymbol)}
                        className="text-xs font-sans font-medium text-zinc-900 dark:text-white hover:opacity-75 inline-flex items-center gap-1 transition whitespace-nowrap cursor-pointer"
                      >
                        <span>{t.landing.openFullChartTrade}</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: LIVE MULTI-ASSET SCREENER (#markets) */}
      <section
        id="markets"
        className="scroll-mt-16 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-10 border-t border-zinc-200 dark:border-zinc-800/60"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
              {t.landing.screenerKicker}
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold text-zinc-950 dark:text-white tracking-tight mt-0.5">
              {t.landing.screenerTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onOpenSymbolSearch
                ? onOpenSymbolSearch(screenerCategory)
                : onEnterTerminal()
            }
            className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white font-mono inline-flex items-center gap-1 transition cursor-pointer"
          >
            <span>{t.landing.screenerExplore}</span>
            <ArrowRight size={12} />
          </button>
        </div>

        {/* Asset Class Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3 mb-2">
          {(['all', ...ASSET_CATEGORIES] as const).map((cat) => {
            const active = screenerCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setScreenerCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-2xs'
                    : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white border border-zinc-200 dark:border-zinc-800'
                }`}
              >
                {translateCategoryLabel(cat, lang)}
              </button>
            );
          })}
        </div>

        {/* Desktop Screener Table */}
        <div className="hidden md:block bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/70 rounded-xl overflow-hidden shadow-2xs">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-zinc-50 dark:bg-zinc-900/70 text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800/70">
              <tr>
                <th className="py-3 px-4 font-medium">{t.landing.colSymbol}</th>
                <th className="py-3 px-4 font-medium">{t.landing.colLastPrice}</th>
                <th className="py-3 px-4 font-medium">{t.landing.colChange24h}</th>
                <th className="py-3 px-4 font-medium">{t.landing.colDayRange}</th>
                <th className="py-3 px-4 font-medium">{t.landing.colVolume}</th>
                <th className="py-3 px-4 font-medium">{t.landing.colAiSignal}</th>
                <th className="py-3 px-4 font-medium text-right">{t.landing.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/50">
              {screenerStocks.map((s) => {
                const up = s.changePercent >= 0;
                const span = Math.max(s.high - s.low, 0.0001);
                const posPct = Math.max(4, Math.min(96, ((s.price - s.low) / span) * 100));
                return (
                  <tr
                    key={s.symbol}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <AssetIcon symbol={s.symbol} category={s.category} size="sm" />
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                          <span className="font-semibold text-zinc-950 dark:text-white">{s.symbol}</span>
                          {s.typeBadge && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                              {translateTypeBadge(s.typeBadge, lang)}
                            </span>
                          )}
                          <span className="font-sans text-zinc-500 dark:text-zinc-400 text-[11px] truncate max-w-[180px]">
                            {s.name}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatAssetPrice(s.price, s)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-medium ${
                          up
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {up ? `+${s.changePercent.toFixed(2)}%` : `${s.changePercent.toFixed(2)}%`}
                      </span>
                    </td>
                    <td className="py-3 px-4 w-48">
                      <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                        <span>{formatAssetPrice(s.low, s)}</span>
                        <div className="relative flex-1 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full">
                          <div
                            className={`absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${
                              up ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                            style={{ left: `calc(${posPct}% - 4px)` }}
                          />
                        </div>
                        <span>{formatAssetPrice(s.high, s)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">{s.volume}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[11px] font-medium ${
                          s.aiInsight.sentiment === 'Bullish'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : s.aiInsight.sentiment === 'Bearish'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-zinc-600 dark:text-zinc-400'
                        }`}
                      >
                        {translateSentiment(s.aiInsight.sentiment, lang)} ({s.aiInsight.sentimentScore}%)
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onEnterTerminal(s.symbol)}
                        className="font-sans text-[11px] font-medium text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition cursor-pointer"
                      >
                        {t.landing.tradeBtn}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Screener Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
          {screenerStocks.map((s) => {
            const up = s.changePercent >= 0;
            return (
              <div
                key={s.symbol}
                className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/70 rounded-xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <AssetIcon symbol={s.symbol} category={s.category} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono font-semibold text-sm text-zinc-950 dark:text-white">
                        {s.symbol}
                      </span>
                      {s.typeBadge && (
                        <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          {translateTypeBadge(s.typeBadge, lang)}
                        </span>
                      )}
                      <span
                        className={`font-mono text-[11px] font-medium ${
                          up
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {up ? `+${s.changePercent.toFixed(2)}%` : `${s.changePercent.toFixed(2)}%`}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate block">
                      {s.name}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="font-mono font-semibold text-sm text-zinc-950 dark:text-white block">
                    {formatAssetPrice(s.price, s)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEnterTerminal(s.symbol)}
                    className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300 hover:underline mt-0.5 cursor-pointer"
                  >
                    {t.landing.tradeBtn}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: DEDICATED TECHNICAL CHARTING (#charting) */}
      <section
        id="charting"
        className="scroll-mt-16 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-12 border-t border-zinc-200 dark:border-zinc-800/60"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Interactive Multi-Timeframe Chart */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {CHART_SHOWCASE_SYMBOLS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => setShowcaseSymbol(sym)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono transition cursor-pointer whitespace-nowrap ${
                      showcaseSymbol === sym
                        ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold'
                        : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onEnterTerminal(showcaseSymbol)}
                className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{t.landing.openFullChartTrade}</span>
                <ArrowRight size={12} />
              </button>
            </div>

            {chartShowcaseStock && (
              <StockChart
                stock={chartShowcaseStock}
                timeframe={showcaseTf}
                setTimeframe={setShowcaseTf}
                isLiveTicking
              />
            )}
          </div>

          {/* Right 5 Cols: Editorial Workflow Highlights */}
          <div className="lg:col-span-5 space-y-6 lg:pt-8">
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                {t.landing.chartSectionKicker}
              </span>
              <h2 className="text-xl sm:text-2xl font-semibold text-zinc-950 dark:text-white tracking-tight">
                {t.landing.chartSectionTitle}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t.landing.chartSectionDesc}
              </p>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800/70 border-y border-zinc-200 dark:border-zinc-800/70">
              <div className="py-4 flex items-start gap-3">
                <Activity size={16} className="text-zinc-700 dark:text-zinc-300 mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-xs sm:text-sm font-semibold text-zinc-950 dark:text-white">
                    {t.landing.feat1Title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                    {t.landing.feat1Desc}
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3">
                <CandlestickChart
                  size={16}
                  className="text-zinc-700 dark:text-zinc-300 mt-0.5 shrink-0"
                />
                <div>
                  <h3 className="text-xs sm:text-sm font-semibold text-zinc-950 dark:text-white">
                    {t.landing.feat2Title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                    {t.landing.feat2Desc}
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3">
                <Bell size={16} className="text-zinc-700 dark:text-zinc-300 mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-xs sm:text-sm font-semibold text-zinc-950 dark:text-white">
                    {t.landing.feat3Title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                    {t.landing.feat3Desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: QUANTITATIVE BRIEF & LIVE NEWS WIRE (#ai-signals) */}
      <section
        id="ai-signals"
        className="scroll-mt-16 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-12 border-t border-zinc-200 dark:border-zinc-800/60"
      >
        <div className="max-w-2xl mb-6 space-y-1.5">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            {t.landing.intelKicker}
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-zinc-950 dark:text-white tracking-tight">
            {t.landing.intelTitle}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {t.landing.intelSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left 6 Cols: Interactive Quantitative Brief */}
          <div className="lg:col-span-6 bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/70 rounded-2xl p-5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-800/70">
              <span className="text-xs font-semibold text-zinc-950 dark:text-white">
                {t.landing.intelNoteHeader}
              </span>
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {RESEARCH_SHOWCASE_SYMBOLS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => setResearchSymbol(sym)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono transition cursor-pointer ${
                      researchSymbol === sym
                        ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold'
                        : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>

            {researchStock && researchInsight && (
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AssetIcon
                      symbol={researchStock.symbol}
                      category={researchStock.category}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-zinc-950 dark:text-white truncate">
                        {researchStock.name} ({researchStock.symbol})
                      </div>
                      <div className="font-mono text-zinc-500 dark:text-zinc-400 text-[11px]">
                        {formatAssetPrice(researchStock.price, researchStock)}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border ${
                      researchInsight.sentiment === 'Bullish'
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400'
                        : researchInsight.sentiment === 'Bearish'
                        ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-400'
                        : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {translateSentiment(researchInsight.sentiment, lang)} ({researchInsight.sentimentScore}/100)
                  </span>
                </div>

                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {researchInsight.summary}
                </p>

                {/* Support / Resistance / Target Strip */}
                <div className="grid grid-cols-3 gap-2.5 font-mono">
                  <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <span className="text-[10px] text-zinc-500 block">{t.landing.supportLabel}</span>
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatAssetPrice(researchInsight.technicalLevels.support, researchStock)}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <span className="text-[10px] text-zinc-500 block">
                      {t.landing.resistanceLabel}
                    </span>
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatAssetPrice(researchInsight.technicalLevels.resistance, researchStock)}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <span className="text-[10px] text-zinc-500 block">{t.landing.targetLabel}</span>
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatAssetPrice(researchInsight.technicalLevels.targetPrice, researchStock)}
                    </span>
                  </div>
                </div>

                {/* Catalysts & Risks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-emerald-600 dark:text-emerald-400 font-semibold">
                      {t.ai.growthCatalysts}
                    </span>
                    <ul className="space-y-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                      {researchInsight.catalysts.slice(0, 2).map((c, idx) => (
                        <li key={idx} className="leading-snug">
                          • {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-rose-600 dark:text-rose-400 font-semibold">
                      {t.ai.downsideRisks}
                    </span>
                    <ul className="space-y-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                      {researchInsight.risks.slice(0, 2).map((r, idx) => (
                        <li key={idx} className="leading-snug">
                          • {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right 6 Cols: Live Financial Wire */}
          <div className="lg:col-span-6 bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/70 rounded-2xl overflow-hidden shadow-2xs flex flex-col">
            <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800/70 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-950 dark:text-white">
                {t.landing.intelWireHeader}
              </span>
              <span className="text-[10px] font-mono text-zinc-500">{t.news.liveFeed}</span>
            </div>

            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60 flex-1">
              {wireNews.slice(0, 4).map((item) => {
                const loc = translateNewsItem(item, lang);
                return (
                  <div
                    key={item.id}
                    className="p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-zinc-500 mb-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEnterTerminal(item.relatedSymbol)}
                          className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                        >
                          {item.relatedSymbol}
                        </button>
                        <span>{item.source}</span>
                        <span>• {translateRelativeTime(item.time, lang)}</span>
                      </div>
                      <span
                        className={
                          item.sentiment === 'Bullish'
                            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                            : item.sentiment === 'Bearish'
                            ? 'text-rose-600 dark:text-rose-400 font-semibold'
                            : 'text-amber-600 dark:text-amber-300 font-semibold'
                        }
                      >
                        {translateSentiment(item.sentiment, lang)}
                      </span>
                    </div>

                    <h4 className="text-xs font-medium text-zinc-900 dark:text-zinc-100 leading-snug">
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:underline"
                        >
                          <span>{loc.title}</span>
                          <ExternalLink className="w-3 h-3 text-zinc-400 shrink-0" />
                        </a>
                      ) : (
                        loc.title
                      )}
                    </h4>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Account & Infrastructure Security Strip */}
      <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-8 border-t border-zinc-200 dark:border-zinc-800/60">
        <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block mb-4">
          {t.landing.secKicker}
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { icon: Lock, title: t.landing.sec1Title, desc: t.landing.sec1Desc },
            { icon: Cloud, title: t.landing.sec2Title, desc: t.landing.sec2Desc },
            { icon: ShieldCheck, title: t.landing.sec3Title, desc: t.landing.sec3Desc },
            { icon: Globe, title: t.landing.sec4Title, desc: t.landing.sec4Desc },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/70 rounded-xl p-4 space-y-1.5"
              >
                <Icon size={15} className="text-zinc-700 dark:text-zinc-300" />
                <span className="text-xs font-semibold text-zinc-950 dark:text-white block">
                  {item.title}
                </span>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: MEMBERSHIP PLANS (#pricing) */}
      <section
        id="pricing"
        className="scroll-mt-16 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-10 border-t border-zinc-200 dark:border-zinc-800/60"
      >
        <div className="text-center space-y-2 mb-8">
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            {t.landing.pricingKicker}
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-white tracking-tight">
            {t.landing.pricingTitle}
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
            {t.landing.pricingSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {/* Basic */}
          <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/70 rounded-xl p-5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                  {t.landing.planBasicName}
                </h3>
                <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-2 py-0.5 rounded font-mono">
                  {t.landing.planBasicBadge}
                </span>
              </div>
              <div className="mb-5">
                <span className="text-3xl font-bold text-zinc-950 dark:text-white font-mono">
                  {t.landing.planBasicPrice}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 ml-1">
                  {t.landing.planPerMonth}
                </span>
              </div>
              <ul className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400">
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-900 dark:text-zinc-200" />
                  <span>{t.pricing.basicFeat1}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-900 dark:text-zinc-200" />
                  <span>{t.pricing.basicFeat2}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-900 dark:text-zinc-200" />
                  <span>{t.pricing.basicFeat3}</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => (isSignedIn ? onEnterTerminal() : onOpenSignup('starter'))}
              className="mt-6 w-full py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white transition cursor-pointer"
            >
              {isSignedIn && activePlan === 'starter'
                ? t.landing.planBasicActiveCta
                : t.landing.planBasicCta}
            </button>
          </div>

          {/* Pro Trader */}
          <div className="bg-zinc-900 text-white dark:bg-[#18181c] border border-zinc-800 dark:border-zinc-700 rounded-xl p-5 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-white">{t.landing.planProName}</h3>
                <span className="text-[10px] bg-white text-zinc-950 px-2 py-0.5 rounded font-mono font-bold">
                  {t.landing.planProBadge}
                </span>
              </div>
              <div className="mb-5">
                <span className="text-3xl font-bold text-white font-mono">
                  {t.landing.planProPrice}
                </span>
                <span className="text-xs text-zinc-400 ml-1">{t.landing.planPerMonth}</span>
              </div>
              <ul className="space-y-2.5 text-xs text-zinc-200">
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-emerald-400" />
                  <span>{t.pricing.proFeat1}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-emerald-400" />
                  <span>{t.pricing.proFeat2}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-emerald-400" />
                  <span>{t.pricing.proFeat3}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-emerald-400" />
                  <span>{t.pricing.proFeat4}</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => (isSignedIn ? onEnterTerminal() : onOpenSignup('pro'))}
              className="mt-6 w-full py-2 rounded-lg bg-white hover:bg-zinc-100 text-zinc-950 font-medium text-xs transition shadow-sm cursor-pointer"
            >
              {isSignedIn && activePlan === 'pro'
                ? t.landing.planProActiveCta
                : t.landing.planProCta}
            </button>
          </div>

          {/* Institutional API */}
          <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/70 rounded-xl p-5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                  {t.landing.planInstName}
                </h3>
                <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-2 py-0.5 rounded font-mono">
                  {t.landing.planInstBadge}
                </span>
              </div>
              <div className="mb-5">
                <span className="text-3xl font-bold text-zinc-950 dark:text-white font-mono">
                  {t.landing.planInstPrice}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 ml-1">
                  {t.landing.planPerMonth}
                </span>
              </div>
              <ul className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400">
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-900 dark:text-zinc-200" />
                  <span>{t.pricing.instFeat1}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-900 dark:text-zinc-200" />
                  <span>{t.pricing.instFeat2}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-900 dark:text-zinc-200" />
                  <span>{t.pricing.instFeat3}</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => (isSignedIn ? onEnterTerminal() : onOpenSignup('enterprise'))}
              className="mt-6 w-full py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white transition cursor-pointer"
            >
              {isSignedIn && activePlan === 'enterprise'
                ? t.landing.planInstActiveCta
                : t.landing.planInstCta}
            </button>
          </div>
        </div>
      </section>

      {/* Commercial Trading Footer */}
      <footer className="mt-auto border-t border-zinc-200 dark:border-zinc-800/60 bg-white dark:bg-[#09090b] py-6">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="sm" />
              <span>• {t.landing.copyright}</span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px]">
              <button
                type="button"
                onClick={() => scrollToSection('markets')}
                className="hover:text-zinc-900 dark:hover:text-zinc-300 transition cursor-pointer"
              >
                {t.landing.navMarkets}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('charting')}
                className="hover:text-zinc-900 dark:hover:text-zinc-300 transition cursor-pointer"
              >
                {t.landing.navCharting}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('ai-signals')}
                className="hover:text-zinc-900 dark:hover:text-zinc-300 transition cursor-pointer"
              >
                {t.landing.navAiSignals}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('pricing')}
                className="hover:text-zinc-900 dark:hover:text-zinc-300 transition cursor-pointer"
              >
                {t.landing.navPricing}
              </button>
              {!isSignedIn ? (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="hover:text-zinc-900 dark:hover:text-zinc-300 transition cursor-pointer"
                >
                  {t.landing.logIn}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onEnterTerminal()}
                  className="hover:text-zinc-900 dark:hover:text-zinc-300 transition cursor-pointer"
                >
                  {t.landing.openTerminal}
                </button>
              )}
              <span className="inline-flex items-center gap-1.5 font-mono text-zinc-600 dark:text-zinc-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {t.common.allSystemsOperational}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 pt-3 border-t border-zinc-100 dark:border-zinc-800/50">
            {t.landing.disclaimer}
          </p>
        </div>
      </footer>
    </div>
  );
};
