'use client';

import React, { useState } from 'react';
import { StockData } from '../data/stocks';
import {
  ASSET_CATEGORIES,
  formatAssetPrice,
  getPriceDecimals,
} from '../data/marketCatalog';
import { Position } from './PortfolioTracker';
import { X, DollarSign } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { translateCategoryLabel } from '../lib/i18n';

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  stocks: Record<string, StockData>;
  initialSymbol?: string;
  onAddPosition: (pos: Position) => void;
}

export default function TradeModal({
  isOpen,
  onClose,
  stocks,
  initialSymbol = 'NVDA',
  onAddPosition,
}: TradeModalProps) {
  const { lang, t } = usePreferences();

  const stockList = Object.values(stocks);
  const startSym = stocks[initialSymbol] ? initialSymbol : stockList[0]?.symbol || 'NVDA';

  const [symbol, setSymbol] = useState(startSym);
  const [sharesStr, setSharesStr] = useState('10');
  const [buyPriceStr, setBuyPriceStr] = useState(() => {
    const s = stocks[startSym];
    return (s?.price ?? 0).toFixed(getPriceDecimals(s));
  });

  if (!isOpen) return null;

  const selectedStock = stocks[symbol] || stockList[0];
  const parsedShares = parseFloat(sharesStr);
  const parsedPrice = parseFloat(buyPriceStr);
  const validShares = Number.isFinite(parsedShares) && parsedShares > 0;
  const validPrice = Number.isFinite(parsedPrice) && parsedPrice > 0;
  const totalCost = validShares && validPrice ? parsedShares * parsedPrice : 0;

  const handleSymbolChange = (nextSym: string) => {
    setSymbol(nextSym);
    const s = stocks[nextSym];
    if (s) {
      setBuyPriceStr(s.price.toFixed(getPriceDecimals(s)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validShares || !validPrice || !selectedStock) return;
    onAddPosition({
      id: `pos-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      symbol: selectedStock.symbol,
      shares: parsedShares,
      buyPrice: parsedPrice,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t.tradeModal.title}
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {t.tradeModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
              {t.tradeModal.assetLabel}
            </label>
            <select
              value={symbol}
              onChange={(e) => handleSymbolChange(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
            >
              {ASSET_CATEGORIES.map((cat) => {
                const groupItems = stockList.filter((s) => (s.category || 'stocks') === cat);
                if (groupItems.length === 0) return null;
                return (
                  <optgroup key={cat} label={translateCategoryLabel(cat, lang)}>
                    {groupItems.map((s) => (
                      <option key={s.symbol} value={s.symbol}>
                        {s.symbol} — {s.name} ({formatAssetPrice(s.price, s)})
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {t.tradeModal.unitsLabel}
              </label>
              <input
                type="number"
                step="any"
                min="0.0001"
                value={sharesStr}
                onChange={(e) => setSharesStr(e.target.value)}
                required
                className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  {t.tradeModal.buyPriceLabel}
                </label>
                {selectedStock && (
                  <button
                    type="button"
                    onClick={() => setBuyPriceStr(selectedStock.price.toFixed(getPriceDecimals(selectedStock)))}
                    className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    {t.tradeModal.livePriceBtn}
                  </button>
                )}
              </div>
              <input
                type="number"
                step="any"
                min="0.0001"
                value={buyPriceStr}
                onChange={(e) => setBuyPriceStr(e.target.value)}
                required
                className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <span className="text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5" />
              {t.tradeModal.totalInvestment}
            </span>
            <span className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
              ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-medium transition-colors cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={!validShares || !validPrice}
              className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white font-semibold disabled:opacity-40 transition-colors cursor-pointer"
            >
              {t.common.confirm}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
