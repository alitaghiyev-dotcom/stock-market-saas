'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  Activity,
  Search,
  Briefcase,
  Cpu,
  Newspaper,
  CreditCard,
  Loader2,
  ArrowUpRight,
  LogOut,
  Home,
  Sun,
  Moon,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import BrandLogo from './BrandLogo';

export type WorkspaceTab = 'terminal' | 'portfolio' | 'ai' | 'news' | 'pricing';

interface SearchResult {
  symbol: string;
  shortname: string;
  exchange: string;
  quoteType: string;
}

interface NavbarProps {
  activeTab: WorkspaceTab;
  setActiveTab: (tab: WorkspaceTab) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectGlobalSymbol?: (symbol: string) => void;
  onOpenSymbolSearch?: () => void;
  openPortfolioModal: () => void;
  openAuthModal: () => void;
  onGoHome?: () => void;
  onSignOut?: () => void;
  userDisplayName?: string;
  userInitials?: string;
  userPhotoURL?: string | null;
  isSignedIn?: boolean;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onSelectGlobalSymbol,
  onOpenSymbolSearch,
  openPortfolioModal,
  openAuthModal,
  onGoHome,
  onSignOut,
  userDisplayName = 'Sign In',
  userInitials = 'PT',
  userPhotoURL = null,
  isSignedIn = false,
}: NavbarProps) {
  const { lang, setLang, theme, toggleTheme, t } = usePreferences();

  const [globalResults, setGlobalResults] = useState<SearchResult[]>([]);
  const [isSearchingGlobal, setIsSearchingGlobal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const navItems: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'terminal', label: t.navbar.tabTerminal, icon: Activity },
    { id: 'portfolio', label: t.navbar.tabPortfolio, icon: Briefcase },
    { id: 'ai', label: t.navbar.tabAi, icon: Cpu },
    { id: 'news', label: t.navbar.tabNews, icon: Newspaper },
    { id: 'pricing', label: t.navbar.tabPricing, icon: CreditCard },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      Promise.resolve().then(() => {
        setGlobalResults([]);
        setIsSearchingGlobal(false);
      });
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsSearchingGlobal(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (!cancelled) {
          setGlobalResults(data.results || []);
        }
      } catch {
        if (!cancelled) {
          setGlobalResults([]);
        }
      } finally {
        if (!cancelled) {
          setIsSearchingGlobal(false);
        }
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const handleSelectResult = (symbol: string) => {
    setShowDropdown(false);
    setSearchQuery('');
    if (onSelectGlobalSymbol) {
      onSelectGlobalSymbol(symbol);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-zinc-800/80 bg-white/90 dark:bg-[#09090b]/95 backdrop-blur-md transition-colors">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand Logo + Home link */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (onGoHome) {
                onGoHome();
              } else {
                setActiveTab('terminal');
              }
            }}
            className="flex items-center text-left group cursor-pointer"
            title={t.common.backToHome}
          >
            <BrandLogo
              size="md"
              suffix={t.common.terminalSuffix}
              className="transition-transform group-hover:scale-[1.02]"
            />
          </button>

          {onGoHome && (
            <button
              type="button"
              onClick={onGoHome}
              title={t.common.backToHome}
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              <Home className="w-3 h-3" />
              <span className="hidden lg:inline">{t.common.home}</span>
            </button>
          )}
        </div>

        {/* Center Desktop Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900/80 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800/80">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Search, Theme, Language, Trade, User */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Global Multi-Asset Search Trigger or Inline Dropdown */}
          {onOpenSymbolSearch ? (
            <button
              type="button"
              onClick={onOpenSymbolSearch}
              className="h-8 px-2.5 sm:px-3 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors cursor-pointer sm:w-52 md:w-60 justify-between"
            >
              <span className="flex items-center gap-1.5 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline truncate">{t.navbar.searchPlaceholder}</span>
              </span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded text-zinc-500 dark:text-zinc-400">
                ⌘K
              </kbd>
            </button>
          ) : (
            <div ref={searchContainerRef} className="relative w-32 sm:w-48 md:w-56">
            <Search className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              placeholder={t.navbar.searchPlaceholder}
              className="w-full h-8 pl-8 pr-2.5 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
            />

            {showDropdown && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 mt-1.5 w-72 sm:w-80 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl overflow-hidden z-50">
                <div className="px-3 py-2 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[10px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-900/60">
                  <span>{t.navbar.globalSearchTitle}</span>
                  {isSearchingGlobal ? (
                    <span className="flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      {t.navbar.searching}
                    </span>
                  ) : (
                    <span>
                      {globalResults.length} {t.navbar.foundSuffix}
                    </span>
                  )}
                </div>

                {globalResults.length === 0 && !isSearchingGlobal ? (
                  <div className="px-4 py-5 text-center text-xs text-zinc-500 dark:text-zinc-400">
                    {t.navbar.noMatches}
                  </div>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-900">
                    {globalResults.map((res) => (
                      <button
                        key={`${res.symbol}-${res.exchange}`}
                        type="button"
                        onClick={() => handleSelectResult(res.symbol)}
                        className="w-full px-3 py-2.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-900 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                              {res.symbol}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-medium">
                              {res.exchange}
                            </span>
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                            {res.shortname}
                          </div>
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          )}

          {/* Language Switcher EN | TR */}
          <div className="flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                lang === 'en'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('tr')}
              className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                lang === 'tr'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              TR
            </button>
          </div>

          {/* Mobile Quick Search Button */}
          {onOpenSymbolSearch && (
            <button
              type="button"
              onClick={onOpenSymbolSearch}
              aria-label={t.navbar.searchPlaceholder}
              className="sm:hidden w-8 h-8 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 flex items-center justify-center cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Theme Toggle (Sun / Moon) */}
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? t.common.switchToLight : t.common.switchToDark}
            aria-label={t.common.toggleTheme}
            className="w-8 h-8 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          {/* Buy / Sell CTA */}
          <button
            type="button"
            onClick={openPortfolioModal}
            className="hidden sm:inline-flex items-center px-3 h-8 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer shrink-0"
          >
            {lang === 'tr' ? 'Al / Sat' : 'Buy / Sell'}
          </button>

          {/* Auth / Profile */}
          <button
            type="button"
            onClick={openAuthModal}
            className="flex items-center gap-2 pl-1.5 pr-2 sm:pr-2.5 h-8 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/90 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
            title={isSignedIn ? t.navbar.accountSettings : t.navbar.signIn}
          >
            {isSignedIn && userPhotoURL ? (
              <Image
                src={userPhotoURL}
                alt={userDisplayName}
                width={20}
                height={20}
                unoptimized
                className="w-5 h-5 rounded-full object-cover"
              />
            ) : (
              <span className="w-5 h-5 rounded bg-zinc-900 dark:bg-zinc-200 text-white dark:text-zinc-950 text-[10px] font-bold flex items-center justify-center">
                {userInitials}
              </span>
            )}
            <span className="hidden md:inline text-xs font-medium text-zinc-700 dark:text-zinc-300 max-w-[100px] truncate">
              {isSignedIn ? userDisplayName : t.navbar.signIn}
            </span>
          </button>

          {isSignedIn && onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              title={t.navbar.logOut}
              className="hidden sm:flex items-center justify-center w-8 h-8 rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Navigation Strip */}
      <div className="lg:hidden border-t border-zinc-200 dark:border-zinc-800/80 px-3 py-1.5 overflow-x-auto no-scrollbar bg-zinc-50/80 dark:bg-zinc-950/60">
        <div className="flex items-center gap-1.5 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-900 dark:bg-zinc-800 text-white dark:text-zinc-100'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
