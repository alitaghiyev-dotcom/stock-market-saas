'use client';

import React, { useState, useMemo } from 'react';
import { StockData } from '../data/stocks';
import { TickerTape, IndexQuote } from './TickerTape';
import { PlanTier } from './AuthModal';
import {
  Activity,
  LineChart,
  Brain,
  Bell,
  ArrowRight,
  Check,
  FileText,
  LogOut,
} from 'lucide-react';

interface LandingPageProps {
  stocks: Record<string, StockData>;
  indices: IndexQuote[];
  isSignedIn: boolean;
  userDisplayName?: string;
  activePlan: PlanTier;
  onOpenLogin: () => void;
  onOpenSignup: (plan?: PlanTier) => void;
  onTryDemo: () => void;
  onEnterTerminal: (symbol?: string) => void;
  onSignOut: () => void;
}

const PREVIEW_SYMBOLS = ['NVDA', 'AAPL', 'TSLA', 'MSFT', 'BTC'];
const SNAPSHOT_SYMBOLS = ['NVDA', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'BTC', 'ETH'];

const CO_FOUNDERS = [
  {
    name: 'Muhammed Ali Yağmurlu',
    role: 'Partnerships & Growth',
    focus: 'Financial data provider alliances, SEO acquisition channels, and cost efficiency.',
  },
  {
    name: 'Ali Tağıyev',
    role: 'Systems & Data Engineering',
    focus: 'Full-stack TypeScript architecture, live market API pipelines, and charting.',
  },
  {
    name: 'Muhammed Furkan Tokalak',
    role: 'Product & Monetization',
    focus: 'Core value proposition, Freemium tier strategy, and B2B sentiment APIs.',
  },
  {
    name: 'Kerem Eyvel',
    role: 'Community & Operations',
    focus: 'Retail investor onboarding, community workflows, and analyst feedback.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  stocks,
  indices,
  isSignedIn,
  userDisplayName,
  activePlan,
  onOpenLogin,
  onOpenSignup,
  onTryDemo,
  onEnterTerminal,
  onSignOut,
}) => {
  const [previewSymbol, setPreviewSymbol] = useState<string>('NVDA');

  const previewStock = stocks[previewSymbol] || stocks['NVDA'];
  const previewSeries = useMemo(
    () => previewStock?.history['1D'] || [],
    [previewStock]
  );

  const { sparkPath, sparkArea, isPreviewPositive } = useMemo(() => {
    if (previewSeries.length === 0) {
      return { sparkPath: '', sparkArea: '', isPreviewPositive: true };
    }
    const w = 360;
    const h = 96;
    const prices = previewSeries.map((p) => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || Math.max(max * 0.01, 1);

    const pts = previewSeries.map((p, idx) => {
      const x = previewSeries.length > 1 ? (idx / (previewSeries.length - 1)) * w : w / 2;
      const y = h - 8 - ((p.price - min) / range) * (h - 16);
      return { x, y };
    });

    const path = pts.reduce(
      (acc, cur, i) => (i === 0 ? `M ${cur.x} ${cur.y}` : `${acc} L ${cur.x} ${cur.y}`),
      ''
    );
    const first = pts[0];
    const last = pts[pts.length - 1];
    const area = `${path} L ${last.x} ${h} L ${first.x} ${h} Z`;
    return {
      sparkPath: path,
      sparkArea: area,
      isPreviewPositive: (previewStock?.change ?? 0) >= 0,
    };
  }, [previewSeries, previewStock?.change]);

  const sparkColor = isPreviewPositive ? '#22c55e' : '#f43f5e';

  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] text-zinc-100 font-sans">
      {/* Sticky Public Navbar */}
      <header className="sticky top-0 z-40 bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800/80">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <a href="#" className="flex items-center gap-2 select-none">
              <div className="w-7 h-7 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900 font-black text-sm tracking-tighter">
                P
              </div>
              <span className="font-semibold text-zinc-100 text-sm tracking-tight">
                PulseTrade
              </span>
            </a>

            <nav className="hidden md:flex items-center gap-5 text-xs text-zinc-400">
              <a href="#features" className="hover:text-white transition">
                Features
              </a>
              <a href="#markets" className="hover:text-white transition">
                Live Markets
              </a>
              <a href="#ai-research" className="hover:text-white transition">
                AI Research
              </a>
              <a href="#pricing" className="hover:text-white transition">
                Pricing
              </a>
              <a href="#about" className="hover:text-white transition">
                Company
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {!isSignedIn ? (
              <>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white rounded-lg border border-zinc-800 hover:border-zinc-700 transition"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSignup('starter')}
                  className="px-3.5 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg transition shadow-sm"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                {userDisplayName && (
                  <span className="hidden sm:inline text-xs text-zinc-400 mr-1">
                    Hi, <span className="text-zinc-200 font-medium">{userDisplayName}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white rounded-lg border border-zinc-800 hover:border-zinc-700 transition inline-flex items-center gap-1"
                >
                  <LogOut size={12} />
                  <span>Log out</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEnterTerminal()}
                  className="px-3.5 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg transition inline-flex items-center gap-1"
                >
                  <span>Open Terminal</span>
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
        onSelectTicker={() => {
          if (isSignedIn) onEnterTerminal();
          else onOpenLogin();
        }}
      />

      {/* Hero Section */}
      <section className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Real-Time Market Intelligence Platform</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.1]">
              Institutional market clarity, built for everyday investors.
            </h1>

            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl">
              Track live global equities and digital assets, analyze multi-timeframe technical charts, manage portfolio P&amp;L, and generate instant AI market theses—without expensive institutional terminal contracts.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {!isSignedIn ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenSignup('starter')}
                    className="px-5 py-2.5 text-xs sm:text-sm font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg transition shadow-sm"
                  >
                    Start Free Account
                  </button>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={onTryDemo}
                    className="px-3 py-2 text-xs sm:text-sm font-medium text-zinc-400 hover:text-white transition inline-flex items-center gap-1"
                  >
                    <span>Try Live Demo</span>
                    <ArrowRight size={14} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onEnterTerminal()}
                  className="px-5 py-2.5 text-xs sm:text-sm font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg transition inline-flex items-center gap-1.5 shadow-sm"
                >
                  <span>Open Live Terminal</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-zinc-800/70 max-w-lg">
              <div>
                <span className="text-xs font-semibold text-white block">Real-Time Quotes</span>
                <span className="text-[11px] text-zinc-400 font-mono">Live exchange feed</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-white block">Interactive Charts</span>
                <span className="text-[11px] text-zinc-400 font-mono">1D–1Y • MA20 &amp; VOL</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-white block">Gemini NLP Insights</span>
                <span className="text-[11px] text-zinc-400 font-mono">Instant market thesis</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Live Terminal Preview Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#121215] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-2xl">
              {/* Browser Window Bar */}
              <div className="px-4 py-2.5 border-b border-zinc-800/70 bg-zinc-900/50 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                </div>
                <span className="text-[11px] font-mono text-zinc-500">
                  pulsetrade.app/terminal
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE
                </span>
              </div>

              {/* Interactive Ticker Tabs */}
              <div className="px-4 py-2.5 border-b border-zinc-800/60 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {PREVIEW_SYMBOLS.map((sym) => {
                  const s = stocks[sym];
                  const active = sym === previewSymbol;
                  const up = (s?.changePercent ?? 0) >= 0;
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => setPreviewSymbol(sym)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition flex items-center gap-1.5 whitespace-nowrap ${
                        active
                          ? 'bg-zinc-800 text-white font-semibold'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                      }`}
                    >
                      <span>{sym}</span>
                      {s && (
                        <span className={up ? 'text-emerald-400' : 'text-rose-400'}>
                          {up ? `+${s.changePercent.toFixed(2)}%` : `${s.changePercent.toFixed(2)}%`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Selected Stock Live Preview */}
              {previewStock && (
                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs text-zinc-400 block">{previewStock.name}</span>
                      <div className="flex items-baseline gap-2.5 mt-0.5">
                        <span className="text-2xl sm:text-3xl font-semibold font-mono text-white">
                          ${previewStock.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span
                          className={`text-xs font-mono font-medium ${
                            isPreviewPositive ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isPreviewPositive ? '+' : ''}
                          {previewStock.change.toFixed(2)} ({isPreviewPositive ? '+' : ''}
                          {previewStock.changePercent.toFixed(2)}%)
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
                      {previewStock.exchange || 'NASDAQ'}
                    </span>
                  </div>

                  {/* Mini SVG Sparkline */}
                  <div className="h-24 w-full bg-zinc-950/60 border border-zinc-800/50 rounded-lg p-2">
                    <svg viewBox="0 0 360 96" className="w-full h-full" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="previewSparkGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={sparkColor} stopOpacity={0.2} />
                          <stop offset="100%" stopColor={sparkColor} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      {sparkArea && <path d={sparkArea} fill="url(#previewSparkGrad)" />}
                      {sparkPath && (
                        <path
                          d={sparkPath}
                          fill="none"
                          stroke={sparkColor}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      )}
                    </svg>
                  </div>

                  {/* Day Stats */}
                  <div className="grid grid-cols-4 gap-2 text-[11px] font-mono">
                    <div className="bg-zinc-900/50 p-2 rounded border border-zinc-800/50">
                      <span className="text-zinc-500 block text-[10px]">Open</span>
                      <span className="text-zinc-200">${previewStock.open.toFixed(2)}</span>
                    </div>
                    <div className="bg-zinc-900/50 p-2 rounded border border-zinc-800/50">
                      <span className="text-zinc-500 block text-[10px]">High</span>
                      <span className="text-zinc-200">${previewStock.high.toFixed(2)}</span>
                    </div>
                    <div className="bg-zinc-900/50 p-2 rounded border border-zinc-800/50">
                      <span className="text-zinc-500 block text-[10px]">Low</span>
                      <span className="text-zinc-200">${previewStock.low.toFixed(2)}</span>
                    </div>
                    <div className="bg-zinc-900/50 p-2 rounded border border-zinc-800/50">
                      <span className="text-zinc-500 block text-[10px]">Vol</span>
                      <span className="text-zinc-200">{previewStock.volume}</span>
                    </div>
                  </div>

                  {/* AI Intelligence Snapshot */}
                  <div className="bg-zinc-900/60 border border-zinc-800/70 rounded-lg p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-zinc-300 font-medium">
                        AI Sentiment:{' '}
                        <span
                          className={
                            previewStock.aiInsight.sentiment === 'Bullish'
                              ? 'text-emerald-400'
                              : previewStock.aiInsight.sentiment === 'Bearish'
                              ? 'text-rose-400'
                              : 'text-zinc-200'
                          }
                        >
                          {previewStock.aiInsight.sentiment} ({previewStock.aiInsight.sentimentScore}%)
                        </span>
                      </span>
                      <span className="text-zinc-400">
                        Target: ${previewStock.aiInsight.technicalLevels.targetPrice.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-2">
                      {previewStock.aiInsight.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-zinc-500 font-mono">
                      Click any ticker above to preview live feed
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        isSignedIn ? onEnterTerminal(previewSymbol) : onOpenLogin()
                      }
                      className="text-xs font-medium text-white hover:text-zinc-300 inline-flex items-center gap-1 transition"
                    >
                      <span>Open Full Terminal</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Live Market Snapshot Table */}
      <section id="markets" className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-10 border-t border-zinc-800/60">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
              Live Exchange Coverage
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight mt-0.5">
              Live Market Snapshot
            </h2>
          </div>
          <button
            type="button"
            onClick={() => (isSignedIn ? onEnterTerminal() : onTryDemo())}
            className="text-xs text-zinc-400 hover:text-white font-mono inline-flex items-center gap-1 transition"
          >
            <span>Explore Global Search in Terminal</span>
            <ArrowRight size={12} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SNAPSHOT_SYMBOLS.map((sym) => {
            const s = stocks[sym];
            if (!s) return null;
            const up = s.changePercent >= 0;
            return (
              <div
                key={sym}
                className="bg-[#121215] border border-zinc-800/70 hover:border-zinc-700 rounded-xl p-4 flex flex-col justify-between gap-3 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-semibold text-sm text-white">{s.symbol}</span>
                      <span className="text-[10px] text-zinc-500 font-mono">{s.exchange || 'US'}</span>
                    </div>
                    <span className="text-xs text-zinc-400 truncate block">{s.name}</span>
                  </div>
                  <span
                    className={`text-xs font-mono font-medium ${
                      up ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {up ? `+${s.changePercent.toFixed(2)}%` : `${s.changePercent.toFixed(2)}%`}
                  </span>
                </div>

                <div className="flex items-end justify-between pt-1 border-t border-zinc-800/50">
                  <div>
                    <span className="text-lg font-semibold font-mono text-white block">
                      ${s.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500">
                      52W: ${s.week52Low.toFixed(0)} – ${s.week52High.toFixed(0)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => (isSignedIn ? onEnterTerminal(sym) : onOpenLogin())}
                    className="text-[11px] font-medium text-zinc-300 hover:text-white px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition"
                  >
                    Analyze →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Product Features Bento Grid */}
      <section id="features" className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-10 border-t border-zinc-800/60">
        <div className="mb-6">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            Platform Capabilities
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight mt-0.5">
            Everything you need in one minimal workspace
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#121215] border border-zinc-800/70 rounded-xl p-5 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-200">
              <Activity size={16} />
            </div>
            <h3 className="text-sm font-semibold text-white">Real-Time Global Market Feeds</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Monitor US equities, ETFs, and crypto pairs with live exchange quotes, 20-second background polling, and global ticker search across thousands of symbols.
            </p>
          </div>

          <div className="bg-[#121215] border border-zinc-800/70 rounded-xl p-5 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-200">
              <LineChart size={16} />
            </div>
            <h3 className="text-sm font-semibold text-white">Interactive Multi-Timeframe Charting</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Switch between 1D, 1W, 1M, and 1Y intervals, toggle Area and Candlestick views, and inspect SMA-20 moving averages and volume histograms on desktop or touch screens.
            </p>
          </div>

          <div className="bg-[#121215] border border-zinc-800/70 rounded-xl p-5 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-200">
              <Bell size={16} />
            </div>
            <h3 className="text-sm font-semibold text-white">Portfolio P&amp;L &amp; Automated Price Alerts</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Track cost basis, unrealized profit and loss, and asset allocation weights—plus real-time Above/Below target price alerts that trigger automatically as quotes update.
            </p>
          </div>

          <div id="ai-research" className="bg-[#121215] border border-zinc-800/70 rounded-xl p-5 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-200">
              <Brain size={16} />
            </div>
            <h3 className="text-sm font-semibold text-white">AI Market Sentiment &amp; Research Copilot</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Synthesize live news headlines, 52-week ranges, and momentum metrics into structured Bullish/Bearish theses, support/resistance levels, and interactive Copilot Q&amp;A.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-10 border-t border-zinc-800/60">
        <div className="mb-6">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            Workflow
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight mt-0.5">
            From signup to live market insights in seconds
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              step: '01',
              title: 'Create Your Account',
              desc: 'Sign up for free or launch the instant Demo Investor workspace with zero friction.',
            },
            {
              step: '02',
              title: 'Build Watchlist & Portfolio',
              desc: 'Star favorite equities, log simulated positions, and set threshold price alerts.',
            },
            {
              step: '03',
              title: 'Trade Smarter with Live AI',
              desc: 'Review real-time news sentiment scores, technical levels, and Copilot research briefs.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-[#121215] border border-zinc-800/70 rounded-xl p-5 space-y-2"
            >
              <span className="text-xs font-mono text-zinc-500">{item.step}</span>
              <h3 className="text-sm font-semibold text-white">{item.title}</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-10 border-t border-zinc-800/60">
        <div className="text-center space-y-2 mb-8">
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Pricing
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Transparent plans that scale with you
          </h2>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Start free with core market tracking or upgrade for unlimited watchlists, live alerts, and AI research tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {/* Starter */}
          <div className="bg-[#121215] border border-zinc-800/70 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-white">Starter</h3>
                <span className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-mono">
                  FREE
                </span>
              </div>
              <div className="mb-5">
                <span className="text-3xl font-bold text-white font-mono">$0</span>
                <span className="text-xs text-zinc-400 ml-1">/ month</span>
              </div>
              <ul className="space-y-2.5 text-xs text-zinc-400">
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-200" />
                  <span>Standard Market Data Feeds</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-200" />
                  <span>5 Watchlist Assets</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-200" />
                  <span>Interactive Technical Charts</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => (isSignedIn ? onEnterTerminal() : onOpenSignup('starter'))}
              className="mt-6 w-full py-2 rounded-lg border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-200 hover:text-white transition"
            >
              {isSignedIn && activePlan === 'starter' ? 'Open Active Workspace' : 'Get Started Free'}
            </button>
          </div>

          {/* Pro Trader */}
          <div className="bg-[#18181c] border border-zinc-700 rounded-xl p-5 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-white">Pro Trader</h3>
                <span className="text-[10px] bg-zinc-100 text-zinc-900 px-2 py-0.5 rounded font-mono font-bold">
                  POPULAR
                </span>
              </div>
              <div className="mb-5">
                <span className="text-3xl font-bold text-white font-mono">$19</span>
                <span className="text-xs text-zinc-400 ml-1">/ month</span>
              </div>
              <ul className="space-y-2.5 text-xs text-zinc-200">
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-emerald-400" />
                  <span>Live Exchange Feeds &amp; Alerts</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-emerald-400" />
                  <span>Unlimited Watchlists &amp; Portfolios</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-emerald-400" />
                  <span>Gemini AI Research Copilot</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-emerald-400" />
                  <span>News Wire NLP Sentiment Scoring</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => (isSignedIn ? onEnterTerminal() : onOpenSignup('pro'))}
              className="mt-6 w-full py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs transition shadow-sm"
            >
              {isSignedIn && activePlan === 'pro' ? 'Open Pro Workspace' : 'Start Pro Plan'}
            </button>
          </div>

          {/* B2B API */}
          <div className="bg-[#121215] border border-zinc-800/70 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-white">B2B API</h3>
                <span className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-mono">
                  ENTERPRISE
                </span>
              </div>
              <div className="mb-5">
                <span className="text-3xl font-bold text-white font-mono">$99</span>
                <span className="text-xs text-zinc-400 ml-1">/ month</span>
              </div>
              <ul className="space-y-2.5 text-xs text-zinc-400">
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-200" />
                  <span>Everything in Pro Trader</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-200" />
                  <span>REST &amp; Webhook AI Sentiment API</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-zinc-200" />
                  <span>Team Multi-Seat Access &amp; SLA</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => (isSignedIn ? onEnterTerminal() : onOpenSignup('enterprise'))}
              className="mt-6 w-full py-2 rounded-lg border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-200 hover:text-white transition"
            >
              {isSignedIn && activePlan === 'enterprise' ? 'Open Enterprise' : 'Choose B2B API'}
            </button>
          </div>
        </div>
      </section>

      {/* Company & Founding Team */}
      <section id="about" className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-10 border-t border-zinc-800/60">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div className="space-y-1 max-w-2xl">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
              Company &amp; Founding Team
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              Built to democratize financial analytics
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              PulseTrade was founded during our Innovation &amp; Entrepreneurship initiative to bridge the gap between complex institutional terminals and everyday investors.
            </p>
          </div>

          <a
            href="/Project_Proposal_Updated.pdf"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800 text-xs text-zinc-200 transition"
          >
            <FileText size={13} />
            <span>Technical Architecture &amp; Proposal (PDF)</span>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CO_FOUNDERS.map((member) => (
            <div
              key={member.name}
              className="bg-[#121215] border border-zinc-800/70 rounded-xl p-4 space-y-1"
            >
              <span className="text-xs font-semibold text-white block">{member.name}</span>
              <span className="text-[11px] font-mono text-zinc-400 block">{member.role}</span>
              <p className="text-[11px] text-zinc-500 leading-relaxed pt-1">{member.focus}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SaaS Footer */}
      <footer className="mt-auto border-t border-zinc-800/60 bg-[#09090b] py-6">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-zinc-100 flex items-center justify-center text-zinc-900 font-black text-[10px]">
              P
            </div>
            <span className="text-zinc-300 font-medium">PulseTrade</span>
            <span>• © 2026 PulseTrade Analytics</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <a href="#features" className="hover:text-zinc-300 transition">Features</a>
            <a href="#markets" className="hover:text-zinc-300 transition">Live Markets</a>
            <a href="#pricing" className="hover:text-zinc-300 transition">Pricing</a>
            {!isSignedIn ? (
              <>
                <button type="button" onClick={onOpenLogin} className="hover:text-zinc-300 transition">
                  Log in
                </button>
                <button type="button" onClick={() => onOpenSignup('starter')} className="hover:text-zinc-300 transition">
                  Sign up
                </button>
              </>
            ) : (
              <button type="button" onClick={() => onEnterTerminal()} className="hover:text-zinc-300 transition">
                Terminal
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 font-mono text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              All Systems Operational
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
