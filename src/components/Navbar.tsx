'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, User, Layers, PieChart, Sparkles, Newspaper, Tag, BookOpen, LogOut } from 'lucide-react';

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

interface NavbarProps {
  activeTab: 'terminal' | 'portfolio' | 'ai' | 'news' | 'pricing' | 'proposal';
  setActiveTab: (tab: 'terminal' | 'portfolio' | 'ai' | 'news' | 'pricing' | 'proposal') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onSelectGlobalSymbol?: (symbol: string) => void;
  openPortfolioModal: () => void;
  openAuthModal: () => void;
  onGoHome?: () => void;
  onSignOut?: () => void;
  userDisplayName?: string;
  userInitials?: string;
  isSignedIn?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onSelectGlobalSymbol,
  openPortfolioModal,
  openAuthModal,
  onGoHome,
  onSignOut,
  userDisplayName,
  userInitials,
  isSignedIn = true
}) => {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const tabs = [
    { id: 'terminal', label: 'Terminal', icon: Layers },
    { id: 'portfolio', label: 'Portfolio', icon: PieChart },
    { id: 'ai', label: 'AI Copilot', icon: Sparkles },
    { id: 'news', label: 'News Wire', icon: Newspaper },
    { id: 'pricing', label: 'Billing & Plans', icon: Tag },
    { id: 'proposal', label: 'Company', icon: BookOpen }
  ] as const;

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        if (!cancelled && res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        }
      } catch {
        if (!cancelled) setSearchResults([]);
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-[#09090b]/95 backdrop-blur-md border-b border-zinc-800/80">
      {/* Main Top Header */}
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 h-13 sm:h-14 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-4 sm:gap-8">
          <div
            onClick={() => (onGoHome ? onGoHome() : setActiveTab('terminal'))}
            className="flex items-center gap-2 cursor-pointer select-none"
            title="Back to Home"
          >
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900 font-black text-xs sm:text-sm tracking-tighter">
              P
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-semibold text-zinc-100 text-xs sm:text-sm tracking-tight">
                PulseTrade
              </span>
              <span className="hidden sm:inline text-[10px] text-zinc-500 font-mono">
                / Terminal
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs rounded-md transition-all ${
                  activeTab === tab.id
                    ? 'text-white bg-zinc-800/80 font-medium'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 font-normal'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Global Live Search Input */}
          <div className="relative w-32 xs:w-40 sm:w-56" ref={dropdownRef}>
            <Search className="absolute left-2 sm:left-2.5 top-1/2 -translate-y-1/2 w-3 sm:w-3.5 h-3 sm:h-3.5 text-zinc-500" />
            <input
              type="text"
              placeholder="Search any ticker..."
              value={searchQuery}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                if (val.trim().length < 2) {
                  setSearchResults([]);
                }
                setShowDropdown(true);
              }}
              className="w-full bg-zinc-900/70 border border-zinc-800 rounded-lg pl-6 sm:pl-8 pr-2 sm:pr-3 py-1 text-[11px] sm:text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 font-mono transition"
            />

            {showDropdown && searchQuery.trim().length >= 2 && (
              <div className="absolute right-0 sm:left-0 mt-1.5 w-[min(18rem,calc(100vw-1.5rem))] bg-[#141417] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50">
                <div className="px-3 py-1.5 border-b border-zinc-800/80 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                  <span>GLOBAL MARKET SEARCH</span>
                  <span>{isSearching ? 'Searching...' : `${searchResults.length} found`}</span>
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-zinc-800/40">
                  {searchResults.map((item) => (
                    <button
                      key={item.symbol}
                      type="button"
                      onClick={() => {
                        onSelectGlobalSymbol?.(item.symbol);
                        setSearchQuery('');
                        setShowDropdown(false);
                        setActiveTab('terminal');
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-zinc-800/60 transition flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-semibold text-xs text-white block">
                          {item.symbol}
                        </span>
                        <span className="text-[11px] text-zinc-400 truncate block">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-500 flex-shrink-0">
                        {item.exchange}
                      </span>
                    </button>
                  ))}
                  {!isSearching && searchResults.length === 0 && (
                    <div className="px-3 py-3 text-[11px] text-zinc-500 text-center">
                      No matching global symbols
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={openPortfolioModal}
            className="inline-flex items-center gap-1 bg-zinc-100 hover:bg-white text-zinc-900 text-[11px] sm:text-xs font-medium px-2 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg transition active:scale-98 shadow-sm whitespace-nowrap"
          >
            <span>+ Trade</span>
          </button>

          {/* Account Button */}
          <button
            onClick={openAuthModal}
            className="flex items-center gap-1.5 p-1 sm:pr-2 text-zinc-400 hover:text-zinc-200 rounded-lg border border-transparent hover:border-zinc-800 transition"
            title={isSignedIn ? 'Account Settings' : 'Log in'}
          >
            <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-[10px] text-zinc-200 font-mono font-semibold">
              {isSignedIn && userInitials ? userInitials : <User size={12} />}
            </div>
            {isSignedIn && userDisplayName && (
              <span className="hidden sm:inline text-xs text-zinc-300 font-medium">
                {userDisplayName.split(/\s+/)[0]}
              </span>
            )}
          </button>

          {isSignedIn && onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="hidden sm:inline-flex items-center justify-center p-1.5 text-zinc-500 hover:text-zinc-200 rounded-lg border border-transparent hover:border-zinc-800 transition"
              title="Log out"
            >
              <LogOut size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Scrollable Navigation Tabs */}
      <div className="lg:hidden flex items-center overflow-x-auto no-scrollbar px-3 py-1.5 border-t border-zinc-800/60 bg-[#0c0c0f] gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <Icon size={12} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
