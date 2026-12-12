'use client';

import React, { useState, useEffect } from 'react';
import { StockData } from '../data/stocks';
import { X, Bell, Trash2, CheckCircle2 } from 'lucide-react';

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
  onAddAlert: (alert: PriceAlert) => void;
  onDeleteAlert: (id: string) => void;
}

export const AlertModal: React.FC<AlertModalProps> = ({
  isOpen,
  onClose,
  stocks,
  initialSymbol = 'NVDA',
  alerts,
  onAddAlert,
  onDeleteAlert,
}) => {
  const defaultSym = stocks[initialSymbol] ? initialSymbol : Object.keys(stocks)[0] || 'NVDA';
  const [symbol, setSymbol] = useState(defaultSym);
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [targetInput, setTargetInput] = useState(() => {
    const p = stocks[defaultSym]?.price || 100;
    return (p * 1.02).toFixed(2);
  });

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const livePrice = stocks[symbol]?.price ?? 0;
  const parsedTarget = parseFloat(targetInput);
  const validTarget = Number.isFinite(parsedTarget) && parsedTarget > 0 ? parsedTarget : 0;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (validTarget <= 0) return;

    const alreadyTriggered =
      livePrice > 0 &&
      ((condition === 'above' && livePrice >= validTarget) ||
        (condition === 'below' && livePrice <= validTarget));

    onAddAlert({
      id: `alert-${symbol}-${Date.now()}`,
      symbol,
      condition,
      targetPrice: Number(validTarget.toFixed(2)),
      triggered: alreadyTriggered,
      createdAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#141417] border border-zinc-800 rounded-xl w-full max-w-md p-5 shadow-2xl animate-scaleUp"
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-4">
          <div className="flex items-center gap-2">
            <Bell size={15} className="text-zinc-300" />
            <div>
              <h3 className="text-sm font-semibold text-white">Price Alerts</h3>
              <span className="text-[11px] text-zinc-400 font-mono">Real-Time Threshold Triggers</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-500 hover:text-white p-1 rounded transition"
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-zinc-400 block mb-1">Asset</label>
              <select
                value={symbol}
                onChange={(e) => {
                  const newSym = e.target.value;
                  setSymbol(newSym);
                  const p = stocks[newSym]?.price;
                  if (p) {
                    setTargetInput((p * (condition === 'above' ? 1.02 : 0.98)).toFixed(2));
                  }
                }}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-zinc-600"
              >
                {Object.values(stocks).map((s) => (
                  <option key={s.symbol} value={s.symbol}>
                    {s.symbol} (${s.price.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-zinc-400 block mb-1">Condition</label>
              <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setCondition('above');
                    if (livePrice > 0) setTargetInput((livePrice * 1.02).toFixed(2));
                  }}
                  className={`flex-1 py-1.5 rounded text-[11px] font-medium transition ${
                    condition === 'above' ? 'bg-zinc-800 text-emerald-400' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Above
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCondition('below');
                    if (livePrice > 0) setTargetInput((livePrice * 0.98).toFixed(2));
                  }}
                  className={`flex-1 py-1.5 rounded text-[11px] font-medium transition ${
                    condition === 'below' ? 'bg-zinc-800 text-rose-400' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Below
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-zinc-400">Target Price ($ USD)</label>
              {livePrice > 0 && (
                <span className="text-[10px] font-mono text-zinc-500">
                  Live: ${livePrice.toFixed(2)}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                min="0.01"
                step="any"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-zinc-600"
                required
              />
              <button
                type="submit"
                disabled={validTarget <= 0}
                className="px-3.5 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium transition disabled:opacity-40 whitespace-nowrap"
              >
                Create Alert
              </button>
            </div>
          </div>
        </form>

        {/* Active Alerts List */}
        <div className="mt-4 pt-3 border-t border-zinc-800/80 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400 font-mono uppercase">Configured Alerts ({alerts.length})</span>
          </div>

          <div className="max-h-44 overflow-y-auto space-y-1.5 pr-0.5">
            {alerts.length === 0 ? (
              <p className="text-center py-4 text-xs text-zinc-500">
                No active price alerts yet.
              </p>
            ) : (
              alerts.map((al) => (
                <div
                  key={al.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800/60 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-semibold text-white">{al.symbol}</span>
                    <span className={`font-mono text-[11px] ${al.condition === 'above' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {al.condition === 'above' ? '≥' : '≤'} ${al.targetPrice.toFixed(2)}
                    </span>
                    {al.triggered && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                        <CheckCircle2 size={10} />
                        Triggered
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[10px] font-mono text-zinc-500">{al.createdAt}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteAlert(al.id)}
                      className="text-zinc-500 hover:text-rose-400 transition"
                      title="Delete alert"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
