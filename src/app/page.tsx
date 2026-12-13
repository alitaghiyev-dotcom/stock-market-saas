'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { INITIAL_STOCKS, MARKET_INDICES, StockData, AssetCategory } from '../data/stocks';
import { ASSET_CATEGORIES, formatAssetPrice, getPriceDecimals } from '../data/marketCatalog';
import { connectLiveMarketStream, LiveTick } from '../lib/liveStream';
import Navbar, { WorkspaceTab } from '../components/Navbar';
import TickerTape, { IndexQuote } from '../components/TickerTape';
import StockChart from '../components/StockChart';
import Watchlist from '../components/Watchlist';
import AiAnalyst from '../components/AiAnalyst';
import AiSignalsHub from '../components/AiSignalsHub';
import PortfolioTracker, { Position } from '../components/PortfolioTracker';
import QuickOrderPanel, { TradeOrderPayload } from '../components/QuickOrderPanel';
import ProCheckoutModal from '../components/ProCheckoutModal';
import ProWelcomeModal from '../components/ProWelcomeModal';
import AlertModal, { PriceAlert } from '../components/AlertModal';
import AuthModal, { UserProfile, PlanTier, AuthFlowMode } from '../components/AuthModal';
import SymbolSearchModal from '../components/SymbolSearchModal';
import { LandingPage } from '../components/LandingPage';
import NewsSentimentFeed from '../components/NewsSentimentFeed';
import PricingSection from '../components/PricingSection';
import AssetIcon from '../components/AssetIcon';
import { usePreferences } from '../context/PreferencesContext';
import {
  signInWithGooglePopup,
  signOutFirebase,
  subscribeToFirebaseAuth,
} from '../lib/firebase';
import {
  DEFAULT_PAPER_CASH,
  DEFAULT_STARTER_WATCHLIST,
  loadOrCreateUserWorkspace,
  saveUserWorkspace,
} from '../lib/userStore';
import {
  translateCategoryLabel,
  translateSector,
  translateTypeBadge,
} from '../lib/i18n';
import { Star, Bell, RefreshCw, Search } from 'lucide-react';

const SAMPLE_POSITIONS: Position[] = [
  { id: 'pos-1', symbol: 'NVDA', shares: 35, buyPrice: 118.50 },
  { id: 'pos-2', symbol: 'AAPL', shares: 50, buyPrice: 215.20 },
  { id: 'pos-3', symbol: 'MSFT', shares: 20, buyPrice: 410.00 },
  { id: 'pos-4', symbol: 'BTC', shares: 0.20, buyPrice: 46200.00 },
  { id: 'pos-5', symbol: 'XAUUSD', shares: 2, buyPrice: 3680.00 }
];

const DEFAULT_USER: UserProfile = {
  displayName: 'Google Account',
  email: '',
  photoURL: null,
  signedIn: false,
  twoFactorEnabled: true,
  cloudSynced: false,
};

export default function Home() {
  const { lang, t } = usePreferences();
  const [viewMode, setViewMode] = useState<'landing' | 'app'>('landing');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('terminal');
  const [stocks, setStocks] = useState<Record<string, StockData>>(INITIAL_STOCKS);
  const [indices, setIndices] = useState<IndexQuote[]>(MARKET_INDICES);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTC');
  const [timeframe, setTimeframe] = useState<'15M' | '1D' | '1W' | '1M' | '1Y'>('1D');
  const [starredSymbols, setStarredSymbols] = useState<string[]>(DEFAULT_STARTER_WATCHLIST);
  const [mobileFilter, setMobileFilter] = useState<'all' | 'starred' | 'gainers'>('all');
  const [mobileCategory, setMobileCategory] = useState<'all' | AssetCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProCheckoutOpen, setIsProCheckoutOpen] = useState(false);
  const [isProWelcomeOpen, setIsProWelcomeOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchInitialCategory, setSearchInitialCategory] = useState<'all' | AssetCategory>('all');
  const [authInitialFlow, setAuthInitialFlow] = useState<AuthFlowMode>('signin');
  const [authPreselectedPlan, setAuthPreselectedPlan] = useState<PlanTier | undefined>(undefined);
  const [isLiveSyncing, setIsLiveSyncing] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [dataSource, setDataSource] = useState<string>('connecting...');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [cashBalance, setCashBalance] = useState<number>(DEFAULT_PAPER_CASH);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [activePlan, setActivePlan] = useState<PlanTier>('starter');
  const [planStartedAt, setPlanStartedAt] = useState<string | null>(null);
  const [planExpiresAt, setPlanExpiresAt] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER);
  const [hydrated, setHydrated] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const trackedSymbolsRef = useRef<string[]>(Object.keys(INITIAL_STOCKS));
  const workspaceLoadedRef = useRef(false);
  const pendingPlanRef = useRef<PlanTier | undefined>(undefined);
  const pendingSymbolRef = useRef<string | undefined>(undefined);
  const explicitSignInRef = useRef(false);
  const navRestoredRef = useRef(false);

  // Restore last viewMode & activeTab from URL query params or localStorage so browser refresh keeps current page
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlView = params.get('view');
      const urlTab = params.get('tab');
      const validTabs: WorkspaceTab[] = ['terminal', 'portfolio', 'ai', 'news', 'pricing'];

      let nextView: 'landing' | 'app' | null =
        urlView === 'app' || urlView === 'landing' ? urlView : null;
      let nextTab: WorkspaceTab | null =
        urlTab && validTabs.includes(urlTab as WorkspaceTab) ? (urlTab as WorkspaceTab) : null;

      if (!nextView || !nextTab) {
        const raw = window.localStorage.getItem('pulsetrade_nav_state');
        if (raw) {
          const parsed = JSON.parse(raw) as { viewMode?: string; activeTab?: string };
          if (!nextView && (parsed.viewMode === 'app' || parsed.viewMode === 'landing')) {
            nextView = parsed.viewMode;
          }
          if (!nextTab && parsed.activeTab && validTabs.includes(parsed.activeTab as WorkspaceTab)) {
            nextTab = parsed.activeTab as WorkspaceTab;
          }
        }
      }

      Promise.resolve().then(() => {
        if (nextView) setViewMode(nextView);
        if (nextTab) setActiveTab(nextTab);
        navRestoredRef.current = true;
      });
    } catch {
      navRestoredRef.current = true;
    }
  }, []);

  // Keep URL query params & localStorage synchronized with viewMode & activeTab
  useEffect(() => {
    if (typeof window === 'undefined' || !navRestoredRef.current) return;
    try {
      window.localStorage.setItem(
        'pulsetrade_nav_state',
        JSON.stringify({ viewMode, activeTab })
      );
      const url = new URL(window.location.href);
      if (viewMode === 'app') {
        url.searchParams.set('view', 'app');
        url.searchParams.set('tab', activeTab);
      } else {
        url.searchParams.delete('view');
        url.searchParams.delete('tab');
      }
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    } catch {
      // ignore history errors
    }
  }, [viewMode, activeTab]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

  // Keep trackedSymbolsRef updated with all watchlist, portfolio, and loaded symbols
  useEffect(() => {
    const merged = new Set<string>([
      ...Object.keys(stocks),
      ...positions.map((p) => p.symbol),
      ...starredSymbols,
      selectedSymbol,
    ]);
    trackedSymbolsRef.current = Array.from(merged);
  }, [stocks, positions, starredSymbols, selectedSymbol]);

  // Subscribe to Firebase Google Authentication & load personal Firestore workspace
  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeToFirebaseAuth(async (fbUser) => {
      if (!active) return;

      if (!fbUser) {
        workspaceLoadedRef.current = false;
        setUserProfile(DEFAULT_USER);
        setPositions([]);
        setCashBalance(DEFAULT_PAPER_CASH);
        setPlanStartedAt(null);
        setPlanExpiresAt(null);
        setAlerts([]);
        setStarredSymbols(DEFAULT_STARTER_WATCHLIST);
        setViewMode('landing');
        setHydrated(true);
        return;
      }

      try {
        const { workspace, isNewUser } = await loadOrCreateUserWorkspace(
          {
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName,
            photoURL: fbUser.photoURL,
          },
          pendingPlanRef.current
        );
        if (!active) return;

        workspaceLoadedRef.current = true;
        setUserProfile({
          signedIn: true,
          uid: workspace.uid,
          displayName: workspace.displayName,
          email: workspace.email,
          photoURL: workspace.photoURL,
          twoFactorEnabled: true,
          cloudSynced: true,
        });
        setActivePlan(workspace.plan);
        setPlanStartedAt(workspace.planStartedAt ?? null);
        setPlanExpiresAt(workspace.planExpiresAt ?? null);
        setCashBalance(workspace.cashBalance ?? DEFAULT_PAPER_CASH);
        setPositions(workspace.positions);
        setStarredSymbols(workspace.watchlist);
        setAlerts(workspace.alerts);

        const targetSym = pendingSymbolRef.current || workspace.selectedSymbol || 'BTC';
        setSelectedSymbol(targetSym);
        pendingSymbolRef.current = undefined;

        if (explicitSignInRef.current || isNewUser) {
          setViewMode('app');
          showToast(
            isNewUser
              ? `${t.terminal.toastWelcomeNew} ${workspace.displayName}`
              : `${t.terminal.toastWelcomeBack} ${workspace.displayName}`
          );
          explicitSignInRef.current = false;
        }
        pendingPlanRef.current = undefined;
      } finally {
        if (active) setHydrated(true);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [showToast, t.terminal.toastWelcomeBack, t.terminal.toastWelcomeNew]);

  // Auto-save personal user workspace to Cloud Firestore on changes
  useEffect(() => {
    if (!hydrated || !userProfile.signedIn || !userProfile.uid || !workspaceLoadedRef.current) {
      return;
    }

    const uid = userProfile.uid;
    const timer = setTimeout(() => {
      saveUserWorkspace(uid, {
        positions,
        cashBalance,
        watchlist: starredSymbols,
        alerts,
        plan: activePlan,
        planStartedAt,
        planExpiresAt,
        selectedSymbol,
      });
    }, 450);

    return () => clearTimeout(timer);
  }, [
    hydrated,
    userProfile.signedIn,
    userProfile.uid,
    positions,
    cashBalance,
    starredSymbols,
    alerts,
    activePlan,
    planStartedAt,
    planExpiresAt,
    selectedSymbol,
  ]);

  // Evaluate active price alerts whenever stock quotes update
  const evaluateAlerts = useCallback(
    (latestStocks: Record<string, StockData>) => {
      setAlerts((prevAlerts) => {
        let anyTriggered = false;
        const nextAlerts = prevAlerts.map((al) => {
          if (al.triggered) return al;
          const livePrice = latestStocks[al.symbol]?.price;
          if (livePrice === undefined) return al;

          const hit =
            (al.condition === 'above' && livePrice >= al.targetPrice) ||
            (al.condition === 'below' && livePrice <= al.targetPrice);

          if (hit) {
            anyTriggered = true;
            showToast(
              `${t.terminal.toastAlertTriggered} ${al.symbol} ${t.terminal.toastHit} $${livePrice.toFixed(2)} (${
                al.condition === 'above' ? t.alertModal.above : t.alertModal.below
              } $${al.targetPrice.toFixed(2)})`
            );
            return { ...al, triggered: true };
          }
          return al;
        });
        return anyTriggered ? nextAlerts : prevAlerts;
      });
    },
    [showToast, t]
  );

  // Merge newly fetched stocks into state cleanly
  const mergeStockMap = useCallback(
    (incoming: Record<string, StockData>) => {
      setStocks((prev) => {
        const merged = { ...prev };
        for (const [sym, liveStock] of Object.entries(incoming)) {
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
        evaluateAlerts(merged);
        return merged;
      });
    },
    [evaluateAlerts]
  );

  // Global Cmd+K / Ctrl+K shortcut for TradingView-style Symbol Search Modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchInitialCategory('all');
        setIsSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Fetch all tracked stocks + live indices
  const syncAllMarkets = useCallback(async () => {
    try {
      const extraSymbols = trackedSymbolsRef.current.filter((s) => !INITIAL_STOCKS[s]);
      const extraQuery =
        extraSymbols.length > 0 ? `&extra=${encodeURIComponent(extraSymbols.join(','))}` : '';
      const res = await fetch(`/api/stocks?range=1D${extraQuery}`);
      if (res.ok) {
        const data = await res.json();
        if (data.stocks) {
          mergeStockMap(data.stocks as Record<string, StockData>);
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
    }
  }, [mergeStockMap]);

  // Fetch specific timeframe / global ticker from /api/stocks
  const fetchSymbolTimeframe = useCallback(
    async (symbol: string, tf: '15M' | '1D' | '1W' | '1M' | '1Y') => {
      try {
        const res = await fetch(`/api/stocks?symbol=${encodeURIComponent(symbol)}&range=${tf}`);
        if (res.ok) {
          const data = await res.json();
          if (data.stock) {
            const liveStock: StockData = data.stock;
            setStocks((prev) => {
              const existing = prev[symbol];
              const incomingTfSeries = liveStock.history[tf];
              const next = {
                ...prev,
                [symbol]: existing
                  ? {
                      ...existing,
                      ...liveStock,
                      history: {
                        ...existing.history,
                        [tf]:
                          incomingTfSeries && incomingTfSeries.length > 1
                            ? incomingTfSeries
                            : existing.history[tf],
                      },
                    }
                  : liveStock,
              };
              evaluateAlerts(next);
              return next;
            });
          }
          if (data.source) setDataSource(data.source);
        }
      } catch {
        // Keep cached stock data
      }
    },
    [evaluateAlerts]
  );

  // Apply sub-second WebSocket trade ticks directly to state & active 1D chart
  const applyLiveTicks = useCallback(
    (ticks: LiveTick[]) => {
      if (ticks.length === 0) return;

      setStocks((prev) => {
        let changed = false;
        const next = { ...prev };

        for (const tick of ticks) {
          const existing = prev[tick.symbol];
          if (!existing) continue;
          const dec = getPriceDecimals(existing, tick.price);
          const nextPrice = Number(tick.price.toFixed(dec));
          if (nextPrice === existing.price) continue;

          changed = true;
          const baseOpen = existing.open > 0 ? existing.open : existing.price;
          const nextChange = Number((nextPrice - baseOpen).toFixed(dec));
          const nextPct =
            baseOpen > 0 ? Number(((nextChange / baseOpen) * 100).toFixed(2)) : existing.changePercent;
          const nextHigh = Math.max(existing.high, nextPrice);
          const nextLow = existing.low > 0 ? Math.min(existing.low, nextPrice) : nextPrice;

          const cur1D = existing.history['1D'] || [];
          const next1D =
            cur1D.length > 0
              ? [
                  ...cur1D.slice(0, -1),
                  {
                    ...cur1D[cur1D.length - 1],
                    price: nextPrice,
                  },
                ]
              : cur1D;

          const cur15M = existing.history['15M'] || [];
          const next15M =
            cur15M.length > 0
              ? [
                  ...cur15M.slice(0, -1),
                  {
                    ...cur15M[cur15M.length - 1],
                    price: nextPrice,
                  },
                ]
              : cur15M;

          next[tick.symbol] = {
            ...existing,
            price: nextPrice,
            change: nextChange,
            changePercent: nextPct,
            high: nextHigh,
            low: nextLow,
            history: {
              ...existing.history,
              '15M': next15M,
              '1D': next1D,
            },
          };
        }

        if (changed) {
          evaluateAlerts(next);
          return next;
        }
        return prev;
      });

      const btcTick = ticks.find((tk) => tk.symbol === 'BTC');
      if (btcTick) {
        setIndices((prev) =>
          prev.map((idx) =>
            idx.targetSymbol === 'BTC'
              ? {
                  ...idx,
                  value: `$${btcTick.price.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`,
                }
              : idx
          )
        );
      }
    },
    [evaluateAlerts]
  );

  // Real-time sub-second WebSocket stream (Bitstamp public trade feed — 24/7)
  useEffect(() => {
    const disconnect = connectLiveMarketStream(applyLiveTicks, setWsConnected);
    return disconnect;
  }, [applyLiveTicks]);

  // Initial load + 10s full-catalog market polling
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;

    const runSync = async () => {
      if (cancelled) return;
      await syncAllMarkets();
    };

    runSync();
    const timer = setInterval(runSync, 10000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [hydrated, syncAllMarkets]);

  // Fast 1s live polling for the active symbol (with in-flight guard) + immediate fetch on change
  useEffect(() => {
    let cancelled = false;
    let inFlight = false;
    const runActiveFetch = async () => {
      if (cancelled || inFlight) return;
      inFlight = true;
      try {
        await fetchSymbolTimeframe(selectedSymbol, timeframe);
      } finally {
        inFlight = false;
      }
    };

    runActiveFetch();
    const fastTimer = setInterval(runActiveFetch, 1000);
    return () => {
      cancelled = true;
      clearInterval(fastTimer);
    };
  }, [selectedSymbol, timeframe, fetchSymbolTimeframe]);

  const handleManualSync = async () => {
    setIsLiveSyncing(true);
    try {
      await Promise.all([syncAllMarkets(), fetchSymbolTimeframe(selectedSymbol, timeframe)]);
      showToast(`${t.terminal.toastSynced} ${selectedSymbol}`);
    } finally {
      setIsLiveSyncing(false);
    }
  };

  const currentStock = stocks[selectedSymbol] || stocks['BTC'] || stocks['NVDA'];

  const handleToggleStar = (sym: string) => {
    setStarredSymbols((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleSelectGlobalSymbol = async (sym: string) => {
    const upper = sym.toUpperCase().trim();
    if (!stocks[upper]) {
      setIsLiveSyncing(true);
      try {
        await fetchSymbolTimeframe(upper, timeframe);
      } finally {
        setIsLiveSyncing(false);
      }
    }
    setSelectedSymbol(upper);
  };

  const isPro = activePlan === 'pro' || activePlan === 'enterprise';

  const openProCheckout = () => {
    if (!userProfile.signedIn) {
      openSignup('pro');
      return;
    }
    setIsProCheckoutOpen(true);
  };

  const handleActivateProDemo = () => {
    const nowIso = new Date().toISOString();
    const expiryIso = new Date(Date.now() + 30 * 86400000).toISOString();
    setActivePlan('pro');
    setPlanStartedAt(nowIso);
    setPlanExpiresAt(expiryIso);
    setIsProCheckoutOpen(false);
    setIsProWelcomeOpen(true);
    showToast(
      lang === 'tr'
        ? 'Tebrikler! 30 günlük Pro Trader demo aboneliğiniz aktifleşti.'
        : 'Congratulations! Your 30-day Pro Trader demo is now active.'
    );
  };

  const handleSelectPlan = (plan: PlanTier) => {
    if (plan === 'pro' || plan === 'enterprise') {
      openProCheckout();
      return;
    }
    setActivePlan('starter');
    setPlanStartedAt(null);
    setPlanExpiresAt(null);
    if (timeframe === '15M') {
      setTimeframe('1D');
    }
    showToast(`${t.terminal.toastPlanSwitched} ${t.authModal.planStarter}`);
  };

  const handleExecuteOrder = (order: TradeOrderPayload) => {
    const stockRef = stocks[order.symbol];
    const priceLabel = stockRef
      ? formatAssetPrice(order.executionPrice, stockRef)
      : `$${order.executionPrice.toFixed(2)}`;

    if (order.side === 'buy') {
      setCashBalance((prev) => Math.max(0, Number((prev - order.totalUsd).toFixed(2))));
      setPositions((prev) => {
        const existingIdx = prev.findIndex((p) => p.symbol === order.symbol);
        if (existingIdx >= 0) {
          const existing = prev[existingIdx];
          const totalShares = existing.shares + order.quantity;
          const weightedAvg =
            (existing.shares * existing.buyPrice + order.quantity * order.executionPrice) /
            totalShares;
          const updated = [...prev];
          updated[existingIdx] = {
            ...existing,
            shares: Number(totalShares.toFixed(6)),
            buyPrice: Number(weightedAvg.toFixed(4)),
          };
          return updated;
        }
        return [
          {
            id: `pos-${Date.now()}`,
            symbol: order.symbol,
            shares: Number(order.quantity.toFixed(6)),
            buyPrice: order.executionPrice,
          },
          ...prev,
        ];
      });
      showToast(
        lang === 'tr'
          ? `Alım gerçekleşti: ${order.quantity} ${order.symbol} @ ${priceLabel}`
          : `Bought ${order.quantity} ${order.symbol} @ ${priceLabel}`
      );
    } else {
      setCashBalance((prev) => Number((prev + order.totalUsd).toFixed(2)));
      setPositions((prev) => {
        let remainingToSell = order.quantity;
        const next: Position[] = [];
        for (const p of prev) {
          if (p.symbol !== order.symbol || remainingToSell <= 0) {
            next.push(p);
            continue;
          }
          if (p.shares <= remainingToSell + 0.000001) {
            remainingToSell -= p.shares;
          } else {
            next.push({
              ...p,
              shares: Number((p.shares - remainingToSell).toFixed(6)),
            });
            remainingToSell = 0;
          }
        }
        return next;
      });
      showToast(
        lang === 'tr'
          ? `Satış gerçekleşti: ${order.quantity} ${order.symbol} @ ${priceLabel}`
          : `Sold ${order.quantity} ${order.symbol} @ ${priceLabel}`
      );
    }
  };

  const scrollToSpotOrder = (sym?: string) => {
    if (sym) {
      handleSelectGlobalSymbol(sym);
    }
    setActiveTab('terminal');
    setTimeout(() => {
      const el = document.getElementById('spot-order-panel');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const openLogin = () => {
    setAuthInitialFlow('signin');
    setAuthPreselectedPlan(undefined);
    setIsAuthModalOpen(true);
  };

  const openSignup = (plan?: PlanTier) => {
    setAuthInitialFlow('signup');
    setAuthPreselectedPlan(plan);
    setIsAuthModalOpen(true);
  };

  const handleGoogleSignIn = async (preferredPlan?: PlanTier) => {
    pendingPlanRef.current = preferredPlan;
    explicitSignInRef.current = true;
    await signInWithGooglePopup();
  };

  const handleSignOut = async () => {
    await signOutFirebase();
    workspaceLoadedRef.current = false;
    setUserProfile(DEFAULT_USER);
    setPositions([]);
    setAlerts([]);
    setStarredSymbols(DEFAULT_STARTER_WATCHLIST);
    setIsAuthModalOpen(false);
    setViewMode('landing');
    showToast(t.terminal.toastSignedOut);
  };

  const handleEnterTerminal = (sym?: string) => {
    if (!userProfile.signedIn) {
      pendingSymbolRef.current = sym;
      openLogin();
      return;
    }
    if (sym) {
      handleSelectGlobalSymbol(sym);
    }
    setActiveTab('terminal');
    setViewMode('app');
  };

  const openSymbolSearch = (cat: 'all' | AssetCategory = 'all') => {
    setSearchInitialCategory(cat);
    setIsSearchModalOpen(true);
  };

  const userInitials = userProfile.displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'IA';

  const isCurrentStarred = starredSymbols.includes(currentStock.symbol);
  const mobileFilteredStocks = Object.values(stocks).filter((s) => {
    if (mobileCategory !== 'all' && (s.category || 'stocks') !== mobileCategory) return false;
    if (mobileFilter === 'starred') return starredSymbols.includes(s.symbol);
    if (mobileFilter === 'gainers') return s.changePercent > 0;
    return true;
  });
  const activeAlertsCount = alerts.filter((a) => !a.triggered).length;

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 font-sans selection:bg-zinc-300 dark:selection:bg-zinc-700 selection:text-zinc-900 dark:selection:text-white transition-colors">
      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed top-14 sm:top-16 right-3 sm:right-6 z-50 bg-white dark:bg-[#18181c] border border-zinc-200 dark:border-zinc-700 p-2.5 sm:p-3 rounded-lg flex items-center gap-2 text-xs animate-fadeIn shadow-lg max-w-[calc(100vw-1.5rem)]">
          <Bell size={13} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <span className="text-zinc-800 dark:text-zinc-200 font-mono text-[11px]">{toastMessage}</span>
        </div>
      )}

      {viewMode === 'landing' ? (
        <LandingPage
          stocks={stocks}
          indices={indices}
          isSignedIn={userProfile.signedIn}
          userDisplayName={userProfile.displayName}
          userPhotoURL={userProfile.photoURL}
          activePlan={activePlan}
          onOpenLogin={openLogin}
          onOpenSignup={openSignup}
          onEnterTerminal={handleEnterTerminal}
          onOpenSymbolSearch={openSymbolSearch}
          onSignOut={handleSignOut}
        />
      ) : (
        <>
          {/* Top Navigation */}
          <Navbar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onSelectGlobalSymbol={handleSelectGlobalSymbol}
            onOpenSymbolSearch={() => openSymbolSearch('all')}
            openPortfolioModal={() => scrollToSpotOrder()}
            openAuthModal={() => {
              setAuthInitialFlow('signin');
              setIsAuthModalOpen(true);
            }}
            onGoHome={() => setViewMode('landing')}
            onSignOut={handleSignOut}
            userDisplayName={userProfile.displayName}
            userInitials={userInitials}
            userPhotoURL={userProfile.photoURL}
            isSignedIn={userProfile.signedIn}
          />

          {/* Live Ticker Ribbon */}
          <TickerTape
            indices={indices}
            onSelectTicker={(sym) => {
              handleSelectGlobalSymbol(sym);
            }}
          />

          {/* Main Container */}
          <main className="flex-1 max-w-[1600px] w-full mx-auto p-3 sm:p-6 space-y-3 sm:space-y-4">
        {/* VIEW 1: TERMINAL */}
        {activeTab === 'terminal' && (
          <div className="space-y-3 sm:space-y-4 animate-fadeIn">
            {/* Mobile Filter & Quick Horizontal Asset Bar */}
            <div className="lg:hidden space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 p-0.5 rounded-lg text-[10px]">
                  <button
                    onClick={() => setMobileFilter('all')}
                    className={`px-2 py-0.5 rounded transition ${
                      mobileFilter === 'all'
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-medium shadow-xs'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {t.common.all} ({Object.keys(stocks).length})
                  </button>
                  <button
                    onClick={() => setMobileFilter('starred')}
                    className={`px-2 py-0.5 rounded transition ${
                      mobileFilter === 'starred'
                        ? 'bg-white dark:bg-zinc-800 text-amber-600 dark:text-amber-300 font-medium shadow-xs'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {t.common.watchlist}
                  </button>
                  <button
                    onClick={() => setMobileFilter('gainers')}
                    className={`px-2 py-0.5 rounded transition ${
                      mobileFilter === 'gainers'
                        ? 'bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 font-medium shadow-xs'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {t.common.gainers}
                  </button>
                </div>
                <span className="text-[10px] font-mono text-zinc-500">{t.terminal.swipeAssets}</span>
              </div>

              {/* Mobile Category Filter Strip */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                {(['all', ...ASSET_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMobileCategory(cat)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-medium whitespace-nowrap transition ${
                      mobileCategory === cat
                        ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                        : 'bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {translateCategoryLabel(cat, lang)}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {mobileFilteredStocks.map((s) => {
                  const isSelected = s.symbol === selectedSymbol;
                  const isUp = s.changePercent >= 0;
                  return (
                    <button
                      key={s.symbol}
                      onClick={() => setSelectedSymbol(s.symbol)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs whitespace-nowrap transition ${
                        isSelected
                          ? 'bg-zinc-900 dark:bg-zinc-800 border-zinc-900 dark:border-zinc-600 text-white shadow-xs font-semibold'
                          : 'bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      <AssetIcon symbol={s.symbol} category={s.category} size="xs" />
                      <span className="font-mono">{s.symbol}</span>
                      <span
                        className={`font-mono text-[11px] ${
                          isSelected ? 'text-zinc-200' : 'text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        {formatAssetPrice(s.price, s)}
                      </span>
                      <span
                        className={`font-mono text-[10px] ${
                          isUp
                            ? isSelected
                              ? 'text-emerald-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                            : isSelected
                              ? 'text-rose-400'
                              : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isUp ? `+${s.changePercent.toFixed(1)}%` : `${s.changePercent.toFixed(1)}%`}
                      </span>
                    </button>
                  );
                })}
                {mobileFilteredStocks.length === 0 && (
                  <span className="text-[11px] text-zinc-500 py-1">{t.watchlist.empty}</span>
                )}
              </div>
            </div>

            {/* Stock Header */}
            <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/70 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors shadow-xs dark:shadow-none">
              <div className="flex items-center gap-2.5 sm:gap-3.5">
                <AssetIcon
                  symbol={currentStock.symbol}
                  category={currentStock.category}
                  size="lg"
                />
                <div>
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <h1 className="text-base sm:text-xl font-semibold text-zinc-900 dark:text-white tracking-tight">
                      {currentStock.name}
                    </h1>
                    <span className="text-[11px] sm:text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono font-medium px-1.5 py-0.5 rounded">
                      {currentStock.symbol}
                    </span>
                    {currentStock.typeBadge && (
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
                        {translateTypeBadge(currentStock.typeBadge, lang)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openSymbolSearch(currentStock.category || 'all')}
                      className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 transition cursor-pointer"
                      title={t.searchModal.title}
                    >
                      <Search size={10} />
                      <span className="hidden sm:inline">{t.searchModal.changeSymbol}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStar(currentStock.symbol)}
                      className="text-zinc-400 dark:text-zinc-600 hover:text-amber-500 dark:hover:text-amber-400 transition"
                      title={t.common.watchlist}
                    >
                      <Star
                        size={14}
                        className={isCurrentStarred ? 'fill-amber-400 text-amber-400' : ''}
                      />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 flex-wrap">
                    <span>{translateSector(currentStock.sector, lang)}</span>
                    {currentStock.exchange && (
                      <>
                        <span className="text-zinc-400 dark:text-zinc-600">•</span>
                        <span className="font-mono text-[10px] sm:text-[11px]">{currentStock.exchange}</span>
                      </>
                    )}
                    <span className="text-zinc-400 dark:text-zinc-600">•</span>
                    <span className="font-mono text-[10px] sm:text-[11px] uppercase inline-flex items-center gap-1">
                      {wsConnected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      )}
                      {wsConnected
                        ? `${t.common.liveFeed} · WS`
                        : dataSource.startsWith('live')
                        ? t.common.liveFeed
                        : dataSource}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={handleManualSync}
                  disabled={isLiveSyncing}
                  className="flex items-center gap-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 text-xs font-medium px-2.5 py-1.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
                  title={t.terminal.syncBtn}
                >
                  <RefreshCw size={12} className={isLiveSyncing ? 'animate-spin text-emerald-500 dark:text-emerald-400' : 'text-zinc-500 dark:text-zinc-400'} />
                  <span className="hidden sm:inline">{t.terminal.syncBtn}</span>
                </button>

                <button
                  onClick={() => setIsAlertModalOpen(true)}
                  className="flex items-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 text-xs font-medium px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <Bell size={12} className="text-zinc-500 dark:text-zinc-400" />
                  <span>{t.terminal.alertBtn}</span>
                  {activeAlertsCount > 0 && (
                    <span className="text-[10px] font-mono bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 px-1 rounded">
                      {activeAlertsCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => scrollToSpotOrder()}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition shadow-sm cursor-pointer"
                >
                  {lang === 'tr' ? 'Al / Sat' : 'Buy / Sell'}
                </button>
              </div>
            </div>

            {/* 3-Column Core Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
              {/* Left Column: Watchlist */}
              <div className="hidden lg:block lg:col-span-3">
                <Watchlist
                  stocks={Object.values(stocks)}
                  selectedSymbol={selectedSymbol}
                  onSelectStock={(sym) => setSelectedSymbol(sym)}
                  starredSymbols={starredSymbols}
                  onToggleStar={handleToggleStar}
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
                  isPro={isPro}
                  onRequirePro={openProCheckout}
                />

                {/* Binance-Style Spot Buy / Sell Panel */}
                <div id="spot-order-panel" className="scroll-mt-20">
                  <QuickOrderPanel
                    key={currentStock.symbol}
                    stock={currentStock}
                    cashBalance={cashBalance}
                    positions={positions}
                    onExecuteOrder={handleExecuteOrder}
                  />
                </div>

                {/* Fundamental Metrics */}
                <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/70 rounded-xl p-3 sm:p-4 transition-colors shadow-xs dark:shadow-none">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-2">
                    {t.terminal.valuationTitle}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 text-xs">
                    <div className="bg-zinc-50 dark:bg-zinc-900/50 p-2 sm:p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800/50">
                      <span className="text-zinc-500 dark:text-zinc-400 block text-[10px] uppercase font-mono">{t.terminal.marketCap}</span>
                      <span className="font-mono font-medium text-zinc-900 dark:text-white text-xs">{currentStock.marketCap}</span>
                    </div>

                    <div className="bg-zinc-50 dark:bg-zinc-900/50 p-2 sm:p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800/50">
                      <span className="text-zinc-500 dark:text-zinc-400 block text-[10px] uppercase font-mono">{t.terminal.peRatio}</span>
                      <span className="font-mono font-medium text-zinc-900 dark:text-white text-xs">{currentStock.peRatio || 'N/A'}</span>
                    </div>

                    <div className="bg-zinc-50 dark:bg-zinc-900/50 p-2 sm:p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800/50">
                      <span className="text-zinc-500 dark:text-zinc-400 block text-[10px] uppercase font-mono">{t.terminal.week52High}</span>
                      <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200 text-xs">{formatAssetPrice(currentStock.week52High, currentStock)}</span>
                    </div>

                    <div className="bg-zinc-50 dark:bg-zinc-900/50 p-2 sm:p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800/50">
                      <span className="text-zinc-500 dark:text-zinc-400 block text-[10px] uppercase font-mono">{t.terminal.week52Low}</span>
                      <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200 text-xs">{formatAssetPrice(currentStock.week52Low, currentStock)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Market Intelligence */}
              <div className="lg:col-span-12 xl:col-span-3">
                <AiAnalyst
                  key={`${currentStock.symbol}-${lang}`}
                  stock={currentStock}
                  isPro={isPro}
                  onRequirePro={openProCheckout}
                />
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
              cashBalance={cashBalance}
              activePlan={activePlan}
              planStartedAt={planStartedAt}
              planExpiresAt={planExpiresAt}
              onGoToTrade={(sym) => scrollToSpotOrder(sym)}
              onGoToPlans={() => setActiveTab('pricing')}
              onSelectStock={(sym) => {
                setSelectedSymbol(sym);
                setActiveTab('terminal');
              }}
              onResetDemo={() => {
                setPositions(SAMPLE_POSITIONS);
                setCashBalance(DEFAULT_PAPER_CASH);
                showToast(t.terminal.toastDemoRestored);
              }}
            />
          </div>
        )}

        {/* VIEW 3: AI INTELLIGENCE ROOM */}
        {activeTab === 'ai' && (
          <AiSignalsHub
            stocks={stocks}
            selectedSymbol={selectedSymbol}
            isPro={isPro}
            onRequirePro={openProCheckout}
            onSelectSymbol={(sym) => setSelectedSymbol(sym)}
            onOpenInTerminal={(sym) => {
              setSelectedSymbol(sym);
              setActiveTab('terminal');
            }}
          />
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
        {activeTab === 'pricing' && (
          <PricingSection
            activePlan={activePlan}
            planExpiresAt={planExpiresAt}
            onSelectPlan={handleSelectPlan}
          />
        )}
      </main>

      {/* Pro Trader Realistic Checkout Flow Modal */}
      <ProCheckoutModal
        isOpen={isProCheckoutOpen}
        onClose={() => setIsProCheckoutOpen(false)}
        userEmail={userProfile.email}
        userDisplayName={userProfile.displayName}
        onConfirmActivation={handleActivateProDemo}
      />

      {/* Pro Trader Welcome & Feature Tour Modal */}
      <ProWelcomeModal
        isOpen={isProWelcomeOpen}
        onClose={() => setIsProWelcomeOpen(false)}
        planExpiresAt={planExpiresAt}
        onGoToTerminal={() => setActiveTab('terminal')}
        onGoToPortfolio={() => setActiveTab('portfolio')}
      />

      {/* Price Alert Modal */}
      {isAlertModalOpen && (
        <AlertModal
          isOpen={isAlertModalOpen}
          onClose={() => setIsAlertModalOpen(false)}
          stocks={stocks}
          initialSymbol={selectedSymbol}
          alerts={alerts}
          isPro={isPro}
          onRequirePro={openProCheckout}
          onAddAlert={(newAlert) => {
            setAlerts((prev) => [newAlert, ...prev]);
            const condLabel = newAlert.condition === 'above' ? t.alertModal.above : t.alertModal.below;
            showToast(`${t.terminal.toastAlertCreated} ${newAlert.symbol} (${condLabel}) ${formatAssetPrice(newAlert.targetPrice, stocks[newAlert.symbol])}`);
          }}
          onDeleteAlert={(id) => setAlerts((prev) => prev.filter((a) => a.id !== id))}
        />
      )}

      {/* Minimal Commercial Footer */}
      <footer className="mt-auto border-t border-zinc-200 dark:border-zinc-800/60 bg-white dark:bg-[#09090b] py-3.5 text-xs text-zinc-500 transition-colors">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="text-zinc-900 dark:text-zinc-300 font-medium">
              {t.common.brand}
            </span>
            <span>• {t.terminal.footerTag}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setViewMode('landing')}
              className="hover:text-zinc-900 dark:hover:text-zinc-300 transition cursor-pointer"
            >
              {t.common.home}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('terminal')}
              className="hover:text-zinc-900 dark:hover:text-zinc-300 transition cursor-pointer"
            >
              {t.terminal.footerMarkets}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pricing')}
              className="hover:text-zinc-900 dark:hover:text-zinc-300 transition cursor-pointer"
            >
              {t.terminal.footerPlans}
            </button>
            <span className="font-mono text-zinc-400 dark:text-zinc-500">© 2026 PulseTrade</span>
          </div>
        </div>
      </footer>
        </>
      )}

      {/* Global TradingView-Style Symbol Search Modal */}
      {isSearchModalOpen && (
        <SymbolSearchModal
          isOpen={isSearchModalOpen}
          onClose={() => setIsSearchModalOpen(false)}
          stocks={stocks}
          selectedSymbol={selectedSymbol}
          starredSymbols={starredSymbols}
          onToggleStar={handleToggleStar}
          onSelectSymbol={(sym) => {
            if (!userProfile.signedIn) {
              pendingSymbolRef.current = sym;
              openLogin();
            } else {
              handleSelectGlobalSymbol(sym);
              setActiveTab('terminal');
              setViewMode('app');
            }
          }}
          initialCategory={searchInitialCategory}
        />
      )}

      {/* Global Auth Modal (Google OAuth 2.0) */}
      {isAuthModalOpen && (
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          user={userProfile}
          activePlan={activePlan}
          initialFlow={authInitialFlow}
          preselectedPlan={authPreselectedPlan}
          onGoogleSignIn={handleGoogleSignIn}
          onChangePlan={handleSelectPlan}
          onSignOut={handleSignOut}
        />
      )}
    </div>
  );
}
