'use client';

import React, { useState } from 'react';
import { StockData } from '../data/stocks';
import {
  ASSET_CATEGORIES,
  formatAssetPrice,
  getPriceDecimals,
} from '../data/marketCatalog';
import { X, Bell, Trash2, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { translateCategoryLabel } from '../lib/i18n';

export interface PriceAlert {
  id: string;
  symbol: string;
  condition: 'above' | 'below';
  targetPrice: number;
  triggered: boolean;
  createdAt: string;
}

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  stocks: Record<string, StockData>;
  initialSymbol?: string;
  alerts: PriceAlert[];
  isPro?: boolean;
  onRequirePro?: () => void;
  onAddAlert: (alert: PriceAlert) => void;
  onDeleteAlert: (id: string) => void;
}

const BASIC_ALERT_LIMIT = 2;

export default function AlertModal({
  isOpen,
  onClose,
  stocks,
  initialSymbol = 'BTC',
  alerts,
  isPro = true,
  onRequirePro,
  onAddAlert,
  onDeleteAlert,
}: AlertModalProps) {
  const { lang, t } = usePreferences();
  const isTr = lang === 'tr';
  const reachedBasicLimit = !isPro && alerts.length >= BASIC_ALERT_LIMIT;

  const stockList = Object.values(stocks);
  const startSym = stocks[initialSymbol] ? initialSymbol : stockList[0]?.symbol || 'NVDA';

  const [symbol, setSymbol] = useState(startSym);
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [targetPriceStr, setTargetPriceStr] = useState(() => {
    const s = stocks[startSym];
    return ((s?.price ?? 100) * 1.03).toFixed(getPriceDecimals(s));
  });

  if (!isOpen) return null;

  const selectedStock = stocks[symbol] || stockList[0];
  const parsedTarget = parseFloat(targetPriceStr);
  const isValid = Number.isFinite(parsedTarget) && parsedTarget > 0;

  const handleSymbolChange = (nextSym: string) => {
    setSymbol(nextSym);
    const s = stocks[nextSym];
    if (s) {
      const dec = getPriceDecimals(s);
      setTargetPriceStr(
        (condition === 'above' ? s.price * 1.03 : s.price * 0.97).toFixed(dec)
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reachedBasicLimit) {
      onClose();
      onRequirePro?.();
      return;
    }
    if (!isValid || !selectedStock) return;

    onAddAlert({
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      symbol: selectedStock.symbol,
      condition,
      targetPrice: parsedTarget,
      triggered: false,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
              <Bell className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.alertModal.title}
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t.alertModal.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Create Alert Form */}
        {reachedBasicLimit ? (
          <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 space-y-3 text-center bg-zinc-50 dark:bg-zinc-900/50">
            <div className="w-9 h-9 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center mx-auto">
              <Lock className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold text-zinc-900 dark:text-white">
                {isTr
                  ? 'Basic Plan Alarm Limiti Doldu (2/2)'
                  : 'Basic Plan Alert Limit Reached (2/2)'}
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {isTr
                  ? 'Sınırsız fiyat alarmı oluşturmak için 30 günlük ücretsiz Pro Trader demosuna geçin veya mevcut bir alarmı silin.'
                  : 'Upgrade to the free 30-day Pro Trader demo for unlimited alerts, or remove an existing alert.'}
              </p>
            </div>
            {onRequirePro && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequirePro();
                }}
                className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isTr ? 'Pro Trader\'a Geç' : 'Upgrade to Pro Trader'}</span>
              </button>
            )}
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
              {t.alertModal.assetLabel}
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
                        {s.symbol} — {formatAssetPrice(s.price, s)}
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
                {t.alertModal.conditionLabel}
              </label>
              <div className="grid grid-cols-2 gap-1 bg-zinc-100 dark:bg-zinc-900 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setCondition('above')}
                  className={`py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    condition === 'above'
                      ? 'bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {t.alertModal.above}
                </button>
                <button
                  type="button"
                  onClick={() => setCondition('below')}
                  className={`py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    condition === 'below'
                      ? 'bg-white dark:bg-zinc-800 text-rose-600 dark:text-rose-400 shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {t.alertModal.below}
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  {t.alertModal.targetPriceLabel}
                </label>
                {selectedStock && (
                  <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500">
                    {t.alertModal.liveLabel} {formatAssetPrice(selectedStock.price, selectedStock)}
                  </span>
                )}
              </div>
              <input
                type="number"
                step="any"
                min="0.0001"
                value={targetPriceStr}
                onChange={(e) => setTargetPriceStr(e.target.value)}
                required
                className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!isValid}
            className="w-full py-2.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white font-semibold disabled:opacity-40 transition-colors cursor-pointer"
          >
            {t.alertModal.createBtn}
          </button>
        </form>
        )}

        {/* Active Alerts List */}
        <div className="p-5 max-h-60 overflow-y-auto space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {t.alertModal.configuredAlerts} ({alerts.length})
          </div>

          {alerts.length === 0 ? (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 py-3 text-center">
              {t.alertModal.empty}
            </p>
          ) : (
            <div className="space-y-2">
              {alerts.map((al) => (
                <div
                  key={al.id}
                  className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                      {al.symbol}
                    </span>
                    <span
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                        al.condition === 'above'
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                          : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {al.condition === 'above' ? t.alertModal.above : t.alertModal.below}
                    </span>
                    <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">
                      {formatAssetPrice(al.targetPrice, stocks[al.symbol])}
                    </span>
                    {al.triggered && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3 h-3" />
                        {t.alertModal.triggered}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteAlert(al.id)}
                    title={t.alertModal.deleteTitle}
                    className="p-1 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
