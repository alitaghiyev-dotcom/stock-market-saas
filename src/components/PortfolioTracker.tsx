'use client';

import React, { useMemo } from 'react';
import { StockData } from '../data/stocks';
import { Briefcase, Plus, Trash2, ArrowUpRight, RotateCcw } from 'lucide-react';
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
  onOpenTradeModal: () => void;
  onSelectStock: (symbol: string) => void;
  onResetDemo?: () => void;
}

const ALLOCATION_COLORS = [
  'bg-emerald-500',
  'bg-zinc-900 dark:bg-zinc-200',
  'bg-amber-500',
  'bg-sky-500',
  'bg-rose-500',
  'bg-zinc-500',
];

export default function PortfolioTracker({
  stocks,
  positions,
  setPositions,
  onOpenTradeModal,
  onSelectStock,
  onResetDemo,
}: PortfolioTrackerProps) {
  const { t } = usePreferences();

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

    const totalValue = enriched.reduce((sum, item) => sum + item.value, 0);
    const totalCost = enriched.reduce((sum, item) => sum + item.cost, 0);
    const dailyChange = enriched.reduce((sum, item) => sum + item.dayDelta, 0);
    const totalPnl = totalValue - totalCost;
    const totalRoi = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

    return {
      enriched,
      totalValue,
      totalCost,
      totalPnl,
      totalRoi,
      dailyChange,
    };
  }, [positions, stocks]);

  const handleRemove = (id: string) => {
    setPositions((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 sm:p-5 transition-colors shadow-xs dark:shadow-none">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {t.portfolio.valuation}
          </span>
          <div className="text-xl sm:text-2xl font-mono font-semibold text-zinc-900 dark:text-white mt-1.5 tabular-nums">
            ${summary.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
            {t.portfolio.costBasis}{' '}
            ${summary.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>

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
            {Math.abs(summary.totalPnl).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
            {t.portfolio.roi}: {summary.totalRoi >= 0 ? '+' : ''}
            {summary.totalRoi.toFixed(2)}%
          </div>
        </div>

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
            {Math.abs(summary.dailyChange).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            {t.portfolio.todaysChange}
          </div>
        </div>

        <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 sm:p-5 flex flex-col justify-between transition-colors shadow-xs dark:shadow-none">
          <div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.portfolio.simulatedTrades}
            </span>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
              {t.portfolio.addOrRebalance}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenTradeModal}
            className="mt-3 w-full py-2 px-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.portfolio.addPosition}
          </button>
        </div>
      </div>

      {/* Allocation Bar */}
      {summary.enriched.length > 0 && summary.totalValue > 0 && (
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
              const pct = (item.value / summary.totalValue) * 100;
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
              const pct = (item.value / summary.totalValue) * 100;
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
        <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
            <h3 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t.portfolio.activeHoldings}
            </h3>
            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              {positions.length} {t.portfolio.items}
            </span>
          </div>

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
        </div>

        {summary.enriched.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.portfolio.empty}</p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onOpenTradeModal}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-medium cursor-pointer"
              >
                {t.portfolio.addPosition}
              </button>
              {onResetDemo && (
                <button
                  type="button"
                  onClick={onResetDemo}
                  className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer"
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
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {item.shares} {t.portfolio.unitsLabel} ${item.buyPrice.toFixed(2)}
                    </span>
                    <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                      ${item.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
                        {item.shares}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
                        ${item.buyPrice.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-zinc-900 dark:text-zinc-100 tabular-nums">
                        ${item.currentPrice.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
                        ${item.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
                        <button
                          type="button"
                          onClick={() => handleRemove(item.id)}
                          className="p-1.5 rounded-md text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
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
