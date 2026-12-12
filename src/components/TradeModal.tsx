'use client';

import React, { useState, useEffect } from 'react';
import { StockData } from '../data/stocks';
import { X } from 'lucide-react';
import { Position } from './PortfolioTracker';

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  stocks: Record<string, StockData>;
  onAddPosition: (pos: Position) => void;
  initialSymbol?: string;
}

export const TradeModal: React.FC<TradeModalProps> = ({
  isOpen,
  onClose,
  stocks,
  onAddPosition,
  initialSymbol = 'NVDA'
}) => {
  const defaultSym = stocks[initialSymbol] ? initialSymbol : Object.keys(stocks)[0] || 'NVDA';
  const [symbol, setSymbol] = useState(defaultSym);
  const [sharesInput, setSharesInput] = useState('10');
  const [priceInput, setPriceInput] = useState(
    stocks[defaultSym]?.price ? stocks[defaultSym].price.toFixed(2) : '100.00'
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shares = parseFloat(sharesInput);
  const buyPrice = parseFloat(priceInput);
  const validShares = Number.isFinite(shares) && shares > 0 ? shares : 0;
  const validPrice = Number.isFinite(buyPrice) && buyPrice > 0 ? buyPrice : 0;
  const totalCost = validShares * validPrice;
  const livePrice = stocks[symbol]?.price;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validShares <= 0 || validPrice <= 0) return;

    onAddPosition({
      id: `${symbol}-${Date.now()}`,
      symbol,
      shares: validShares,
      buyPrice: validPrice
    });

    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#141417] border border-zinc-800 rounded-xl w-full max-w-sm p-5 shadow-2xl animate-scaleUp"
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Simulate Purchase</h3>
            <span className="text-[11px] text-zinc-400 font-mono">Portfolio Position Entry</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-500 hover:text-white p-1 rounded transition"
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="text-zinc-400 block mb-1">Asset</label>
            <select
              value={symbol}
              onChange={(e) => {
                const newSym = e.target.value;
                setSymbol(newSym);
                if (stocks[newSym]) {
                  setPriceInput(stocks[newSym].price.toFixed(2));
                }
              }}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-zinc-600"
            >
              {Object.values(stocks).map((s) => (
                <option key={s.symbol} value={s.symbol}>
                  {s.symbol} — {s.name} (${s.price.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-zinc-400 block mb-1">Units / Shares</label>
              <input
                type="number"
                min="0.0001"
                step="any"
                value={sharesInput}
                onChange={(e) => setSharesInput(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-zinc-600"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-zinc-400">Buy Price ($)</label>
                {livePrice !== undefined && (
                  <button
                    type="button"
                    onClick={() => setPriceInput(livePrice.toFixed(2))}
                    className="text-[10px] font-mono text-zinc-400 hover:text-white underline"
                  >
                    Live price
                  </button>
                )}
              </div>
              <input
                type="number"
                min="0.01"
                step="any"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-zinc-600"
                required
              />
            </div>
          </div>

          <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-lg p-2.5 flex items-center justify-between text-xs">
            <span className="text-zinc-400">Total Investment</span>
            <span className="font-mono font-semibold text-white">
              ${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="pt-1 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-1.5 px-3 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={validShares <= 0 || validPrice <= 0}
              className="flex-1 py-1.5 px-3 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium transition disabled:opacity-40"
            >
              Confirm
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
