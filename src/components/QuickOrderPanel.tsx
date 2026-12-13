'use client';

import React, { useState, useMemo } from 'react';
import { StockData } from '../data/stocks';
import { formatAssetPrice, getPriceDecimals } from '../data/marketCatalog';
import { Position } from './PortfolioTracker';
import { usePreferences } from '../context/PreferencesContext';
import AssetIcon from './AssetIcon';
import { Wallet, ArrowDownUp, CheckCircle2 } from 'lucide-react';

export interface TradeOrderPayload {
  side: 'buy' | 'sell';
  orderType: 'market' | 'limit';
  symbol: string;
  quantity: number;
  executionPrice: number;
  totalUsd: number;
}

interface QuickOrderPanelProps {
  stock: StockData;
  cashBalance: number;
  positions: Position[];
  onExecuteOrder: (order: TradeOrderPayload) => void;
}

const PCT_STEPS = [25, 50, 75, 100] as const;

export default function QuickOrderPanel({
  stock,
  cashBalance,
  positions,
  onExecuteOrder,
}: QuickOrderPanelProps) {
  const { lang } = usePreferences();
  const isTr = lang === 'tr';

  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [limitPriceStr, setLimitPriceStr] = useState<string>('');
  const [quantityStr, setQuantityStr] = useState<string>('');
  const [activePct, setActivePct] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const dec = getPriceDecimals(stock, stock.price);
  const effectivePrice = useMemo(() => {
    if (orderType === 'limit') {
      const parsed = parseFloat(limitPriceStr);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : stock.price;
    }
    return stock.price;
  }, [orderType, limitPriceStr, stock.price]);

  const heldShares = useMemo(() => {
    return positions
      .filter((p) => p.symbol === stock.symbol)
      .reduce((sum, p) => sum + p.shares, 0);
  }, [positions, stock.symbol]);

  const parsedQty = parseFloat(quantityStr);
  const validQty = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : 0;
  const estimatedTotal = validQty * effectivePrice;

  const qtyDecimals = stock.category === 'crypto' ? 5 : stock.price > 500 ? 4 : 2;

  const handlePercentClick = (pct: number) => {
    setErrorMsg('');
    setActivePct(pct);
    if (side === 'buy') {
      if (effectivePrice <= 0 || cashBalance <= 0) {
        setQuantityStr('0');
        return;
      }
      const budget = (cashBalance * pct) / 100;
      const qty = budget / effectivePrice;
      setQuantityStr(qty.toFixed(qtyDecimals).replace(/\.?0+$/, ''));
    } else {
      if (heldShares <= 0) {
        setQuantityStr('0');
        return;
      }
      const qty = (heldShares * pct) / 100;
      setQuantityStr(qty.toFixed(qtyDecimals).replace(/\.?0+$/, ''));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (validQty <= 0) {
      setErrorMsg(isTr ? 'Geçerli bir miktar girin.' : 'Enter a valid quantity.');
      return;
    }
    if (side === 'buy' && estimatedTotal > cashBalance + 0.01) {
      setErrorMsg(
        isTr ? 'Yetersiz simüle nakit bakiyesi.' : 'Insufficient simulated cash balance.'
      );
      return;
    }
    if (side === 'sell' && validQty > heldShares + 0.000001) {
      setErrorMsg(
        isTr
          ? `Satmak için yeterli ${stock.symbol} bakiyeniz yok.`
          : `Not enough ${stock.symbol} holdings to sell.`
      );
      return;
    }

    onExecuteOrder({
      side,
      orderType,
      symbol: stock.symbol,
      quantity: validQty,
      executionPrice: Number(effectivePrice.toFixed(dec)),
      totalUsd: Number(estimatedTotal.toFixed(2)),
    });

    setQuantityStr('');
    setActivePct(null);
  };

  return (
    <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl overflow-hidden transition-colors shadow-xs dark:shadow-none">
      {/* Top Header: Symbol + Order Type + Available Cash */}
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AssetIcon symbol={stock.symbol} category={stock.category} size="sm" />
          <div>
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <span>{isTr ? 'Spot Al / Sat' : 'Spot Buy / Sell'}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                {stock.symbol}/USD
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
          <Wallet className="w-3.5 h-3.5 text-emerald-500" />
          <span>{isTr ? 'Bakiye:' : 'Cash:'}</span>
          <span className="font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
            ${cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
        {/* Buy / Sell Segmented Tabs (Binance Style) */}
        <div className="grid grid-cols-2 gap-1.5 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800/80">
          <button
            type="button"
            onClick={() => {
              setSide('buy');
              setErrorMsg('');
              setActivePct(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              side === 'buy'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {isTr ? `Al (${stock.symbol})` : `Buy ${stock.symbol}`}
          </button>
          <button
            type="button"
            onClick={() => {
              setSide('sell');
              setErrorMsg('');
              setActivePct(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              side === 'sell'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {isTr ? `Sat (${stock.symbol})` : `Sell ${stock.symbol}`}
          </button>
        </div>

        {/* Order Type + Held Balance Row */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOrderType('market')}
              className={`font-semibold pb-0.5 border-b-2 transition-colors cursor-pointer ${
                orderType === 'market'
                  ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              {isTr ? 'Piyasa' : 'Market'}
            </button>
            <button
              type="button"
              onClick={() => {
                setOrderType('limit');
                if (!limitPriceStr) setLimitPriceStr(stock.price.toFixed(dec));
              }}
              className={`font-semibold pb-0.5 border-b-2 transition-colors cursor-pointer ${
                orderType === 'limit'
                  ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              Limit
            </button>
          </div>

          <span className="font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
            {isTr ? 'Mevcut:' : 'Held:'}{' '}
            <strong className="text-zinc-800 dark:text-zinc-200">
              {heldShares > 0 ? Number(heldShares.toFixed(qtyDecimals)) : 0} {stock.symbol}
            </strong>
          </span>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Price Field */}
          <div className="bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0">
              {isTr ? 'Fiyat' : 'Price'}
            </span>
            {orderType === 'market' ? (
              <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                {formatAssetPrice(stock.price, stock)} ({isTr ? 'Canlı' : 'Live'})
              </span>
            ) : (
              <input
                type="number"
                step="any"
                min="0"
                value={limitPriceStr}
                onChange={(e) => setLimitPriceStr(e.target.value)}
                className="w-full bg-transparent text-right font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none tabular-nums"
                placeholder={stock.price.toFixed(dec)}
              />
            )}
          </div>

          {/* Quantity Field */}
          <div className="bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2 focus-within:border-zinc-400 dark:focus-within:border-zinc-600">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0">
              {isTr ? 'Miktar' : 'Amount'}
            </span>
            <input
              type="number"
              step="any"
              min="0"
              value={quantityStr}
              onChange={(e) => {
                setQuantityStr(e.target.value);
                setActivePct(null);
                setErrorMsg('');
              }}
              placeholder="0.00"
              className="w-full bg-transparent text-right font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none tabular-nums"
            />
            <span className="font-mono text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 shrink-0">
              {stock.symbol}
            </span>
          </div>
        </div>

        {/* 25% / 50% / 75% / 100% Quick Percentage Buttons */}
        <div className="grid grid-cols-4 gap-1.5">
          {PCT_STEPS.map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => handlePercentClick(pct)}
              className={`py-1 rounded-md text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
                activePct === pct
                  ? side === 'buy'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/50 border-rose-500/60 text-rose-700 dark:text-rose-300'
                  : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {pct}%
            </button>
          ))}
        </div>

        {/* Total Row + Submit */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
          <div className="flex items-center justify-between sm:justify-start gap-2 text-xs">
            <span className="text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1">
              <ArrowDownUp className="w-3 h-3" />
              {isTr ? 'Tahmini Toplam:' : 'Est. Total:'}
            </span>
            <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
              ${estimatedTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <button
            type="submit"
            className={`w-full sm:w-auto sm:min-w-[160px] py-2.5 px-4 rounded-xl text-xs font-semibold text-white transition-all shadow-sm cursor-pointer inline-flex items-center justify-center gap-1.5 ${
              side === 'buy'
                ? 'bg-emerald-600 hover:bg-emerald-500'
                : 'bg-rose-600 hover:bg-rose-500'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {side === 'buy'
                ? isTr
                  ? `${stock.symbol} Satın Al`
                  : `Buy ${stock.symbol}`
                : isTr
                  ? `${stock.symbol} Sat`
                  : `Sell ${stock.symbol}`}
            </span>
          </button>
        </div>

        {errorMsg && (
          <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{errorMsg}</p>
        )}
      </form>
    </div>
  );
}
