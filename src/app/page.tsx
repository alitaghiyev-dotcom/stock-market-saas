'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { INITIAL_STOCKS, MARKET_INDICES, StockData } from '../data/stocks';
import { Navbar } from '../components/Navbar';
import { TickerTape, IndexQuote } from '../components/TickerTape';
import { StockChart } from '../components/StockChart';
import { Watchlist } from '../components/Watchlist';
import { AiAnalyst } from '../components/AiAnalyst';
import { PortfolioTracker, Position } from '../components/PortfolioTracker';
import { TradeModal } from '../components/TradeModal';
import { AuthModal } from '../components/AuthModal';
import { NewsSentimentFeed } from '../components/NewsSentimentFeed';
import { PricingSection } from '../components/PricingSection';
import { ProposalView } from '../components/ProposalView';
import { Star, Bell, RefreshCw } from 'lucide-react';

const DEFAULT_POSITIONS: Position[] = [
  { id: 'pos-1', symbol: 'NVDA', shares: 35, buyPrice: 118.50 },
  { id: 'pos-2', symbol: 'AAPL', shares: 50, buyPrice: 215.20 },
  { id: 'pos-3', symbol: 'MSFT', shares: 20, buyPrice: 410.00 },
  { id: 'pos-4', symbol: 'BTC', shares: 0.20, buyPrice: 64200.00 },
  { id: 'pos-5', symbol: 'GOOGL', shares: 25, buyPrice: 172.00 }
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<'terminal' | 'portfolio' | 'ai' | 'news' | 'pricing' | 'proposal'>('terminal');
  const [stocks, setStocks] = useState<Record<string, StockData>>(INITIAL_STOCKS);
  const [indices, setIndices] = useState<IndexQuote[]>(MARKET_INDICES);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('NVDA');
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y'>('1D');
  const [starredSymbols, setStarredSymbols] = useState<string[]>(['NVDA', 'AAPL', 'BTC', 'GOOGL']);
  const [searchQuery, setSearchQuery] = useState('');
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLiveSyncing, setIsLiveSyncing] = useState(false);
  const [dataSource, setDataSource] = useState<string>('connecting...');
  const [alertNotification, setAlertNotification] = useState<string | null>(null);
  const [positions, setPositions] = useState<Position[]>(DEFAULT_POSITIONS);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted watchlist & portfolio positions from localStorage
  useEffect(() => {
    try {
      const savedStars = localStorage.getItem('pulsetrade_watchlist');
      const savedPositions = localStorage.getItem('pulsetrade_positions');
      if (savedStars) setStarredSymbols(JSON.parse(savedStars));
      if (savedPositions) setPositions(JSON.parse(savedPositions));
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('pulsetrade_watchlist', JSON.stringify(starredSymbols));
    } catch {
      // Ignore storage errors
    }
  }, [starredSymbols, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('pulsetrade_positions', JSON.stringify(positions));
    } catch {
      // Ignore storage errors
    }
  }, [positions, hydrated]);

  // Fetch all tracked stocks + live market indices from /api/stocks
  const syncAllMarkets = useCallback(async () => {
    setIsLiveSyncing(true);
    try {
      const tracked = Object.keys(stocks).join(',');
      const res = await fetch(`/api/stocks?symbols=${encodeURIComponent(tracked)}&range=1D`);
      if (res.ok) {
        const data = await res.json();
        if (data.stocks) {
          setStocks((prev) => {
            const merged = { ...prev };
            for (const [sym, liveStock] of Object.entries(data.stocks as Record<string, StockData>)) {
              const existing = prev[sym];
              merged[sym] = existing
                ? {
                    ...liveStock,
                    history: {
                      ...existing.history,
                      '1D': liveStock.history['1D']?.length > 1 ? liveStock.history['1D'] : existing.history['1D'],
                    },
                  }
                : liveStock;
            }
            return merged;
          });
        }
        if (Array.isArray(data.indices) && data.indices.length > 0) {
          setIndices(data.indices);
        }
        if (data.source) {
          setDataSource(data.source);
        }
      }
    } catch {
      setDataSource('fallback');
    } finally {
      setIsLiveSyncing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch specific timeframe / global ticker from /api/stocks
  const fetchSymbolTimeframe = useCallback(async (symbol: string, tf: '1D' | '1W' | '1M' | '1Y') => {
    setIsLiveSyncing(true);
    try {
      const res = await fetch(`/api/stocks?symbol=${encodeURIComponent(symbol)}&range=${tf}`);
      if (res.ok) {
        const data = await res.json();
        if (data.stock) {
          const liveStock: StockData = data.stock;
          setStocks((prev) => {
            const existing = prev[symbol];
            return {
              ...prev,
              [symbol]: existing
                ? {
                    ...existing,
                    ...liveStock,
                    history: {
                      ...existing.history,
                      [tf]: liveStock.history[tf]?.length > 1 ? liveStock.history[tf] : existing.history[tf],
                    },
                  }
                : liveStock,
            };
          });
        }
        if (data.source) setDataSource(data.source);
      }
    } catch {
      // Keep cached stock data
    } finally {
      setIsLiveSyncing(false);
    }
  }, []);

  // Initial load + 20s real-time polling
  useEffect(() => {
    syncAllMarkets();
    const timer = setInterval(syncAllMarkets, 20000);
    return () => clearInterval(timer);
  }, [syncAllMarkets]);

  // Fetch live candles whenever selected symbol or timeframe changes
  useEffect(() => {
    fetchSymbolTimeframe(selectedSymbol, timeframe);
  }, [selectedSymbol, timeframe, fetchSymbolTimeframe]);

  const currentStock = stocks[selectedSymbol] || stocks['NVDA'];

  const handleToggleStar = (sym: string) => {
    setStarredSymbols((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleSelectGlobalSymbol = async (sym: string) => {
    const upper = sym.toUpperCase().trim();
    if (!stocks[upper]) {
      await fetchSymbolTimeframe(upper, timeframe);
    }
    setSelectedSymbol(upper);
  };

  const handleSetAlert = () => {
    setAlertNotification(`Alert set for ${currentStock.symbol} at $${(currentStock.price * 1.02).toFixed(2)}`);
    setTimeout(() => {
      setAlertNotification(null);
    }, 3500);
  };

  const isCurrentStarred = starredSymbols.includes(currentStock.symbol);

  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] text-zinc-100 font-sans selection:bg-zinc-700 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSelectGlobalSymbol={handleSelectGlobalSymbol}
        openPortfolioModal={() => setIsTradeModalOpen(true)}
        openAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Live Ticker Ribbon */}
      <TickerTape
        indices={indices}
        onSelectTicker={(sym) => {
          if (stocks[sym]) setSelectedSymbol(sym);
        }}
      />

      {/* Toast Alert */}
      {alertNotification && (
        <div className="fixed top-14 sm:top-16 right-3 sm:right-6 z-50 bg-[#18181c] border border-zinc-700 p-2.5 sm:p-3 rounded-lg flex items-center gap-2 text-xs animate-fadeIn shadow-lg">
          <Bell size={13} className="text-zinc-300" />
          <span className="text-zinc-200 font-mono text-[11px]">{alertNotification}</span>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-3 sm:p-6 space-y-3 sm:space-y-4">
        {/* VIEW 1: TERMINAL */}
        {activeTab === 'terminal' && (
          <div className="space-y-3 sm:space-y-4 animate-fadeIn">
            {/* Quick Horizontal Asset Bar on Mobile */}
            <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {Object.values(stocks).map((s) => {
                const isSelected = s.symbol === selectedSymbol;
                const isUp = s.changePercent >= 0;
                return (
                  <button
                    key={s.symbol}
                    onClick={() => setSelectedSymbol(s.symbol)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs whitespace-nowrap transition ${
                      isSelected
                        ? 'bg-zinc-800 border-zinc-600 text-white shadow-xs font-semibold'
                        : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span className="font-mono">{s.symbol}</span>
                    <span className="font-mono text-[11px] text-zinc-300">${s.price.toFixed(1)}</span>
                    <span className={`font-mono text-[10px] ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isUp ? `+${s.changePercent.toFixed(1)}%` : `${s.changePercent.toFixed(1)}%`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Stock Header */}
            <div className="bg-[#121215] border border-zinc-800/70 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3.5">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-bold font-mono text-white">
                  {currentStock.symbol.slice(0, 3)}
                </div>
                <div>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <h1 className="text-base sm:text-xl font-semibold text-white tracking-tight">
                      {currentStock.name}
                    </h1>
                    <span className="text-[11px] sm:text-xs bg-zinc-800 text-zinc-300 font-mono font-medium px-1.5 py-0.5 rounded">
                      {currentStock.symbol}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleStar(currentStock.symbol)}
                      className="text-zinc-600 hover:text-amber-400 transition"
                    >
                      <Star
                        size={14}
                        className={isCurrentStarred ? 'fill-amber-400 text-amber-400' : ''}
                      />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] sm:text-xs text-zinc-400 mt-0.5">
                    <span>{currentStock.sector}</span>
                    <span className="text-zinc-600">•</span>
                    <span className="font-mono text-[10px] sm:text-[11px] uppercase">
                      {dataSource.startsWith('live') ? 'LIVE FEED' : dataSource}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => fetchSymbolTimeframe(selectedSymbol, timeframe)}
                  disabled={isLiveSyncing}
                  className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs font-medium px-2.5 py-1.5 rounded-lg transition disabled:opacity-50"
                  title="Sync live API quote"
                >
                  <RefreshCw size={12} className={isLiveSyncing ? 'animate-spin text-emerald-400' : 'text-zinc-400'} />
                  <span className="hidden sm:inline">Sync</span>
                </button>

                <button
                  onClick={handleSetAlert}
                  className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs font-medium px-2.5 py-1.5 rounded-lg transition"
                >
                  <Bell size={12} className="text-zinc-400" />
                  <span>Alert</span>
                </button>

                <button
                  onClick={() => setIsTradeModalOpen(true)}
                  className="bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium px-3 py-1.5 rounded-lg transition shadow-sm"
                >
                  + Add Position
                </button>
              </div>
            </div>

            {/* 3-Column Core Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
              {/* Left Column: Watchlist */}
              <div className="hidden lg:block lg:col-span-3">
                <Watchlist
                  stocks={stocks}
                  selectedSymbol={selectedSymbol}
                  onSelectStock={(sym) => setSelectedSymbol(sym)}
                  starredSymbols={starredSymbols}
                  toggleStar={handleToggleStar}
                  searchFilter={searchQuery}
                />
              </div>

              {/* Center Column: Interactive Chart */}
              <div className="lg:col-span-9 xl:col-span-6 space-y-3 sm:space-y-4">
                <StockChart
                  stock={currentStock}
                  timeframe={timeframe}
                  setTimeframe={setTimeframe}
                  isLiveTicking={dataSource.startsWith('live')}
                />

                {/* Fundamental Metrics */}
                <div className="bg-[#121215] border border-zinc-800/70 rounded-xl p-3 sm:p-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block mb-2">
                    Valuation &amp; Fundamentals
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 text-xs">
                    <div className="bg-zinc-900/50 p-2 sm:p-2.5 rounded-lg border border-zinc-800/50">
                      <span className="text-zinc-400 block text-[10px] uppercase font-mono">Market Cap</span>
                      <span className="font-mono font-medium text-white text-xs">{currentStock.marketCap}</span>
                    </div>

                    <div className="bg-zinc-900/50 p-2 sm:p-2.5 rounded-lg border border-zinc-800/50">
                      <span className="text-zinc-400 block text-[10px] uppercase font-mono">P/E Ratio</span>
                      <span className="font-mono font-medium text-white text-xs">{currentStock.peRatio || 'N/A'}</span>
                    </div>

                    <div className="bg-zinc-900/50 p-2 sm:p-2.5 rounded-lg border border-zinc-800/50">
                      <span className="text-zinc-400 block text-[10px] uppercase font-mono">52W High</span>
                      <span className="font-mono font-medium text-zinc-200 text-xs">${currentStock.week52High.toFixed(2)}</span>
                    </div>

                    <div className="bg-zinc-900/50 p-2 sm:p-2.5 rounded-lg border border-zinc-800/50">
                      <span className="text-zinc-400 block text-[10px] uppercase font-mono">52W Low</span>
                      <span className="font-mono font-medium text-zinc-200 text-xs">${currentStock.week52Low.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Market Intelligence */}
              <div className="lg:col-span-12 xl:col-span-3">
                <AiAnalyst stock={currentStock} />
              </div>
            </div>

            {/* Bottom Wire Feed */}
            <div className="pt-1">
              <NewsSentimentFeed
                selectedSymbol={selectedSymbol}
                onSelectSymbol={(sym) => {
                  handleSelectGlobalSymbol(sym);
                }}
              />
            </div>
          </div>
        )}

        {/* VIEW 2: PORTFOLIO */}
        {activeTab === 'portfolio' && (
          <div className="animate-fadeIn">
            <PortfolioTracker
              stocks={stocks}
              positions={positions}
              setPositions={setPositions}
              onOpenTradeModal={() => setIsTradeModalOpen(true)}
              onSelectStock={(sym) => {
                setSelectedSymbol(sym);
                setActiveTab('terminal');
              }}
            />
          </div>
        )}

        {/* VIEW 3: AI INTELLIGENCE ROOM */}
        {activeTab === 'ai' && (
          <div className="max-w-4xl mx-auto animate-fadeIn space-y-3">
            <div className="bg-[#121215] border border-zinc-800/70 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Dedicated Intelligence Feed</h2>
                <span className="text-xs text-zinc-400">Select asset to view automated NLP thesis</span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                {Object.keys(stocks).map((sym) => (
                  <button
                    key={sym}
                    onClick={() => setSelectedSymbol(sym)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md transition whitespace-nowrap ${
                      selectedSymbol === sym ? 'bg-zinc-100 text-zinc-950 font-medium' : 'bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>
            <div className="min-h-[500px]">
              <AiAnalyst stock={currentStock} />
            </div>
          </div>
        )}

        {/* VIEW 4: NEWS */}
        {activeTab === 'news' && (
          <div className="max-w-4xl mx-auto animate-fadeIn">
            <NewsSentimentFeed
              selectedSymbol={selectedSymbol}
              onSelectSymbol={(sym) => {
                handleSelectGlobalSymbol(sym);
                setActiveTab('terminal');
              }}
            />
          </div>
        )}

        {/* VIEW 5: PRICING */}
        {activeTab === 'pricing' && <PricingSection />}

        {/* VIEW 6: PROPOSAL */}
        {activeTab === 'proposal' && <ProposalView />}
      </main>

      {/* Trade Modal */}
      <TradeModal
        isOpen={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        stocks={stocks}
        initialSymbol={selectedSymbol}
        onAddPosition={(newPos) => setPositions((prev) => [newPos, ...prev])}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Minimal Footer */}
      <footer className="mt-auto border-t border-zinc-800/60 bg-[#09090b] py-3 text-xs text-zinc-500">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="text-zinc-300 font-medium">PulseTrade</span>
            <span>• Innovation &amp; Entrepreneurship</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setActiveTab('proposal')} className="hover:text-zinc-300 transition">
              Proposal
            </button>
            <button onClick={() => setActiveTab('pricing')} className="hover:text-zinc-300 transition">
              BMC
            </button>
            <span className="font-mono text-zinc-400">v2.1 Live API</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
