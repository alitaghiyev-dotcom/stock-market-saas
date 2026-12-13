'use client';

import React, { useMemo, useState } from 'react';
import { StockData } from '../data/stocks';
import { formatAssetPrice } from '../data/marketCatalog';
import { PlanTier } from './AuthModal';
import {
  Briefcase,
  Trash2,
  ArrowUpRight,
  RotateCcw,
  Wallet,
  Crown,
  Calendar,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import AssetIcon from './AssetIcon';
import { usePreferences } from '../context/PreferencesContext';

export interface Position {
  id: string;
  symbol: string;
  shares: number;
  buyPrice: number;
}

interface PortfolioTrackerProps {
  stocks: Record<string, StockData>;
  positions: Position[];
  setPositions: React.Dispatch<React.SetStateAction<Position[]>>;
  cashBalance: number;
  activePlan: PlanTier;
  planStartedAt?: string | null;
  planExpiresAt?: string | null;
  onGoToTrade: (symbol?: string) => void;
  onGoToPlans: () => void;
  onSelectStock: (symbol: string) => void;
  onResetDemo?: () => void;
}

const ALLOCATION_COLORS = [
  'bg-emerald-500',
  'bg-zinc-900 dark:bg-zinc-200',
  'bg-amber-500',
  'bg-sky-500',
  'bg-rose-500',
  'bg-indigo-500',
];

export default function PortfolioTracker({
  stocks,
  positions,
  setPositions,
  cashBalance,
  activePlan,
  planStartedAt,
  planExpiresAt,
  onGoToTrade,
  onGoToPlans,
  onSelectStock,
  onResetDemo,
}: PortfolioTrackerProps) {
  const { lang, t } = usePreferences();
  const isTr = lang === 'tr';
  const [nowMs] = useState<number>(() => Date.now());

  const summary = useMemo(() => {
    const enriched = positions.map((pos, idx) => {
      const stock = stocks[pos.symbol];
      const currentPrice = stock ? stock.price : pos.buyPrice;
      const value = pos.shares * currentPrice;
      const cost = pos.shares * pos.buyPrice;
      const pnl = value - cost;
      const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
      const dayDelta = stock ? pos.shares * stock.change : 0;

      return {
        ...pos,
        stock,
        name: stock?.name || pos.symbol,
        currentPrice,
        value,
        cost,
        pnl,
        pnlPct,
        dayDelta,
        colorClass: ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length],
      };
    });

    const holdingsValue = enriched.reduce((sum, item) => sum + item.value, 0);
    const totalCost = enriched.reduce((sum, item) => sum + item.cost, 0);
    const dailyChange = enriched.reduce((sum, item) => sum + item.dayDelta, 0);
    const totalPnl = holdingsValue - totalCost;
    const totalRoi = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
    const totalEquity = holdingsValue + cashBalance;

    return {
      enriched,
      holdingsValue,
      totalEquity,
      totalCost,
      totalPnl,
      totalRoi,
      dailyChange,
    };
  }, [positions, stocks, cashBalance]);

  const subscriptionInfo = useMemo(() => {
    const isPro = activePlan === 'pro' || activePlan === 'enterprise';
    const locale = isTr ? 'tr-TR' : 'en-US';
    const startStr = planStartedAt
      ? new Date(planStartedAt).toLocaleDateString(locale, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : null;
    const endDate = planExpiresAt ? new Date(planExpiresAt) : null;
    const endStr = endDate
      ? endDate.toLocaleDateString(locale, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : null;

    let daysLeft = 30;
    if (endDate) {
      const diffMs = endDate.getTime() - nowMs;
      daysLeft = Math.max(0, Math.ceil(diffMs / 86400000));
    }
    const progressPct = Math.min(100, Math.max(4, Math.round((daysLeft / 30) * 100)));

    return { isPro, startStr, endStr, daysLeft, progressPct };
  }, [activePlan, planStartedAt, planExpiresAt, isTr, nowMs]);

  const handleRemove = (id: string) => {
    setPositions((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Equity */}
        <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 sm:p-5 transition-colors shadow-xs dark:shadow-none">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {isTr ? 'Toplam Hesap Değeri' : 'Total Account Equity'}
          </span>
          <div className="text-xl sm:text-2xl font-mono font-semibold text-zinc-900 dark:text-white mt-1.5 tabular-nums">
            ${summary.totalEquity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
            {isTr ? 'Varlıklar:' : 'Holdings:'}{' '}
            ${summary.holdingsValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>

        {/* Available Paper Cash */}
        <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 sm:p-5 transition-colors shadow-xs dark:shadow-none flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-emerald-500" />
              {isTr ? 'Kullanılabilir Nakit' : 'Available Cash'}
            </span>
            <div className="text-xl sm:text-2xl font-mono font-semibold text-zinc-900 dark:text-white mt-1.5 tabular-nums">
              ${cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onGoToTrade()}
            className="mt-2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer w-fit"
          >
            <span>{isTr ? 'Spot Al / Sat Yap' : 'Trade Spot Now'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Unrealized P&L */}
        <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 sm:p-5 transition-colors shadow-xs dark:shadow-none">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {t.portfolio.unrealizedPnl}
          </span>
          <div
            className={`text-xl sm:text-2xl font-mono font-semibold mt-1.5 tabular-nums ${
              summary.totalPnl >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {summary.totalPnl >= 0 ? '+' : '-'}$
            {Math.abs(summary.totalPnl).toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
            {t.portfolio.roi}: {summary.totalRoi >= 0 ? '+' : ''}
            {summary.totalRoi.toFixed(2)}%
          </div>
        </div>

        {/* Daily Fluctuation */}
        <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 sm:p-5 transition-colors shadow-xs dark:shadow-none">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {t.portfolio.dailyFluctuation}
          </span>
          <div
            className={`text-xl sm:text-2xl font-mono font-semibold mt-1.5 tabular-nums ${
              summary.dailyChange >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {summary.dailyChange >= 0 ? '+' : '-'}$
            {Math.abs(summary.dailyChange).toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            {t.portfolio.todaysChange}
          </div>
        </div>
      </div>

      {/* Subscription Status Card */}
      <div
        className={`rounded-xl p-4 sm:p-5 border transition-colors ${
          subscriptionInfo.isPro
            ? 'bg-zinc-900 dark:bg-[#141418] text-white border-zinc-800 dark:border-zinc-700'
            : 'bg-white dark:bg-[#121215] text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800/80'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  subscriptionInfo.isPro
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <Crown className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold">
                {isTr ? 'Abonelik Durumu:' : 'Subscription Status:'}{' '}
                {subscriptionInfo.isPro ? 'Pro Trader' : 'Basic (Free)'}
              </span>
              <span
                className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                  subscriptionInfo.isPro
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {subscriptionInfo.isPro
                  ? isTr
                    ? 'AKTİF DEMO'
                    : 'ACTIVE DEMO'
                  : isTr
                    ? 'ÜCRETSİZ'
                    : 'FREE TIER'}
              </span>
            </div>

            {subscriptionInfo.isPro ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-300 font-mono">
                {subscriptionInfo.startStr && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    {isTr ? `Başlangıç: ${subscriptionInfo.startStr}` : `Started: ${subscriptionInfo.startStr}`}
                  </span>
                )}
                {subscriptionInfo.endStr && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    {isTr
                      ? `Bitiş: ${subscriptionInfo.endStr} (${subscriptionInfo.daysLeft} gün kaldı)`
                      : `Expires: ${subscriptionInfo.endStr} (${subscriptionInfo.daysLeft} days left)`}
                  </span>
                )}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {isTr
                  ? 'Ücretsiz Basic planındasınız. 1 saniyelik canlı akış ve sınırsız AI Copilot için 30 günlük Pro Trader demosunu hemen aktif edebilirsiniz.'
                  : 'You are on the free Basic plan. Activate the 30-day Pro Trader demo for 1s live streams and unlimited AI Copilot.'}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {subscriptionInfo.isPro && (
              <div className="hidden sm:block w-32">
                <div className="flex justify-between text-[10px] font-mono text-zinc-400 mb-1">
                  <span>{isTr ? 'Kalan Süre' : 'Remaining'}</span>
                  <span>{subscriptionInfo.daysLeft}/30g</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${subscriptionInfo.progressPct}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onGoToPlans}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                subscriptionInfo.isPro
                  ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700'
                  : 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white'
              }`}
            >
              {subscriptionInfo.isPro
                ? isTr
                  ? 'Planı Yönet'
                  : 'Manage Plan'
                : isTr
                  ? 'Pro Trader Demo Başlat'
                  : 'Upgrade to Pro'}
            </button>
          </div>
        </div>
      </div>

      {/* Allocation Bar */}
      {summary.enriched.length > 0 && summary.holdingsValue > 0 && (
        <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 sm:p-5 transition-colors shadow-xs dark:shadow-none">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {t.portfolio.assetAllocation}
            </span>
            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
              {t.portfolio.totalSpread}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-zinc-100 dark:bg-zinc-900">
            {summary.enriched.map((item) => {
              const pct = (item.value / summary.holdingsValue) * 100;
              return (
                <div
                  key={item.id}
                  className={`${item.colorClass} h-full transition-all`}
                  style={{ width: `${Math.max(1, pct)}%` }}
                  title={`${item.symbol}: ${pct.toFixed(1)}%`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3 mt-3">
            {summary.enriched.map((item) => {
              const pct = (item.value / summary.holdingsValue) * 100;
              return (
                <div key={item.id} className="flex items-center gap-1.5 text-[11px]">
                  <span className={`w-2 h-2 rounded-full ${item.colorClass}`} />
                  <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">
                    {item.symbol}
                  </span>
                  <span className="font-mono text-zinc-500 dark:text-zinc-400">
                    {pct.toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Holdings List / Table */}
      <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl overflow-hidden transition-colors shadow-xs dark:shadow-none">
        <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
            <h3 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t.portfolio.activeHoldings}
            </h3>
            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              {positions.length} {t.portfolio.items}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {onResetDemo && (
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {t.portfolio.resetDemo}
              </button>
            )}
            <button
              type="button"
              onClick={() => onGoToTrade()}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-colors cursor-pointer"
            >
              {isTr ? 'Al / Sat' : 'Buy / Sell'}
            </button>
          </div>
        </div>

        {summary.enriched.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.portfolio.empty}</p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onGoToTrade()}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                {isTr ? 'Terminalde Al / Sat Yap' : 'Trade in Terminal'}
              </button>
              {onResetDemo && (
                <button
                  type="button"
                  onClick={onResetDemo}
                  className="px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  {t.portfolio.resetDemo}
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {summary.enriched.map((item) => (
                <div key={item.id} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onSelectStock(item.symbol)}
                      className="flex items-center gap-2 text-left cursor-pointer"
                    >
                      <AssetIcon
                        symbol={item.symbol}
                        category={stocks[item.symbol]?.category}
                        size="sm"
                      />
                      <span className="font-mono text-sm font-semibold text-zinc-900 dark:text-white">
                        {item.symbol}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onGoToTrade(item.symbol)}
                        className="px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-medium text-zinc-800 dark:text-zinc-200 cursor-pointer"
                      >
                        {isTr ? 'Al / Sat' : 'Trade'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(item.id)}
                        className="text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-500 dark:text-zinc-400 font-mono">
                      {Number(item.shares.toFixed(5))} {t.portfolio.unitsLabel}{' '}
                      {item.stock ? formatAssetPrice(item.buyPrice, item.stock) : `$${item.buyPrice.toFixed(2)}`}
                    </span>
                    <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                      ${item.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-100 dark:border-zinc-800/60">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {t.portfolio.unrealizedReturn}
                    </span>
                    <span
                      className={`font-mono font-medium tabular-nums ${
                        item.pnl >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {item.pnl >= 0 ? '+' : '-'}${Math.abs(item.pnl).toFixed(2)} (
                      {item.pnlPct >= 0 ? '+' : ''}
                      {item.pnlPct.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800/80 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 bg-zinc-50/70 dark:bg-zinc-900/40">
                    <th className="py-2.5 px-5">{t.portfolio.colAsset}</th>
                    <th className="py-2.5 px-4 text-right">{t.portfolio.colUnits}</th>
                    <th className="py-2.5 px-4 text-right">{t.portfolio.colAvgPrice}</th>
                    <th className="py-2.5 px-4 text-right">{t.portfolio.colCurrent}</th>
                    <th className="py-2.5 px-4 text-right">{t.portfolio.colValue}</th>
                    <th className="py-2.5 px-4 text-right">{t.portfolio.colUnrealizedPnl}</th>
                    <th className="py-2.5 px-5 text-right">{t.portfolio.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-xs">
                  {summary.enriched.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors"
                    >
                      <td className="py-3 px-5">
                        <button
                          type="button"
                          onClick={() => onSelectStock(item.symbol)}
                          className="flex items-center gap-2 hover:underline text-left cursor-pointer"
                        >
                          <AssetIcon
                            symbol={item.symbol}
                            category={stocks[item.symbol]?.category}
                            size="sm"
                          />
                          <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                            {item.symbol}
                          </span>
                          <span className="text-zinc-500 dark:text-zinc-400 truncate max-w-[160px]">
                            {item.name}
                          </span>
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-zinc-700 dark:text-zinc-300 tabular-nums">
                        {Number(item.shares.toFixed(5))}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
                        {item.stock ? formatAssetPrice(item.buyPrice, item.stock) : `$${item.buyPrice.toFixed(2)}`}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-zinc-900 dark:text-zinc-100 tabular-nums">
                        {item.stock ? formatAssetPrice(item.currentPrice, item.stock) : `$${item.currentPrice.toFixed(2)}`}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
                        ${item.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono font-medium tabular-nums ${
                          item.pnl >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {item.pnl >= 0 ? '+' : '-'}${Math.abs(item.pnl).toFixed(2)} (
                        {item.pnlPct >= 0 ? '+' : ''}
                        {item.pnlPct.toFixed(2)}%)
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onGoToTrade(item.symbol)}
                            className="px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            {isTr ? 'Al / Sat' : 'Trade'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemove(item.id)}
                            className="p-1.5 rounded-md text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
