'use client';

import React, { useState, useMemo, useRef } from 'react';
import { StockData } from '../data/stocks';
import { formatAssetPrice, getPriceDecimals } from '../data/marketCatalog';
import { BarChart2, TrendingUp, Lock } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

interface StockChartProps {
  stock: StockData;
  timeframe?: '15M' | '1D' | '1W' | '1M' | '1Y';
  setTimeframe?: (tf: '15M' | '1D' | '1W' | '1M' | '1Y') => void;
  isLiveTicking?: boolean;
  isPro?: boolean;
  onRequirePro?: () => void;
}

type Timeframe = '15M' | '1D' | '1W' | '1M' | '1Y';
type ChartMode = 'area' | 'candle';

export default function StockChart({
  stock,
  timeframe: controlledTimeframe,
  setTimeframe: onChangeTimeframe,
  isPro = true,
  onRequirePro,
}: StockChartProps) {
  const { theme, t } = usePreferences();
  const isDark = theme === 'dark';

  const [internalTimeframe, setInternalTimeframe] = useState<Timeframe>('1D');
  const timeframe = controlledTimeframe ?? internalTimeframe;
  const setTimeframe = onChangeTimeframe ?? setInternalTimeframe;
  const [chartMode, setChartMode] = useState<ChartMode>('area');
  const [showMa20, setShowMa20] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const rawPoints = useMemo(() => {
    const tfData = stock.history?.[timeframe];
    if (tfData && tfData.length > 0) return tfData;
    return stock.history?.['1D'] || [];
  }, [stock.history, timeframe]);

  const metrics = useMemo(() => {
    if (rawPoints.length === 0) {
      return {
        minPrice: stock.price * 0.98,
        maxPrice: stock.price * 1.02,
        maxVol: 1,
        firstPrice: stock.price,
        lastPrice: stock.price,
      };
    }

    const prices: number[] = [];
    let maxVol = 0;
    for (const pt of rawPoints) {
      prices.push(pt.price);
      if (pt.ma20 !== undefined) prices.push(pt.ma20);
      if (pt.volume > maxVol) maxVol = pt.volume;
    }

    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const pad = Math.max((maxP - minP) * 0.14, stock.price * 0.004);

    return {
      minPrice: minP - pad,
      maxPrice: maxP + pad,
      maxVol: maxVol || 1,
      firstPrice: rawPoints[0].price,
      lastPrice: rawPoints[rawPoints.length - 1].price,
    };
  }, [rawPoints, stock.price]);

  const activePoint =
    hoveredIdx !== null && rawPoints[hoveredIdx]
      ? rawPoints[hoveredIdx]
      : rawPoints[rawPoints.length - 1];

  const displayPrice = activePoint ? activePoint.price : stock.price;
  const refOpen = metrics.firstPrice || stock.open || stock.price;
  const periodChange = displayPrice - refOpen;
  const periodChangePct = refOpen > 0 ? (periodChange / refOpen) * 100 : stock.changePercent;
  const isPositive = timeframe === '1D' && hoveredIdx === null ? stock.changePercent >= 0 : periodChange >= 0;

  const shownChange = timeframe === '1D' && hoveredIdx === null ? stock.change : periodChange;
  const shownPct = timeframe === '1D' && hoveredIdx === null ? stock.changePercent : periodChangePct;
  const dec = getPriceDecimals(stock, displayPrice);

  // SVG coordinate helpers (viewBox 800 x 300)
  const W = 800;
  const H = 300;
  const padTop = 18;
  const padBottom = showVolume ? 56 : 24;
  const chartH = H - padTop - padBottom;
  const padLeft = 10;
  const padRight = 10;
  const plotW = W - padLeft - padRight;

  const getX = (idx: number) => {
    if (rawPoints.length <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (rawPoints.length - 1)) * plotW;
  };

  const getY = (price: number) => {
    const span = metrics.maxPrice - metrics.minPrice || 1;
    const ratio = (price - metrics.minPrice) / span;
    return padTop + chartH - ratio * chartH;
  };

  const linePath = useMemo(() => {
    if (rawPoints.length === 0) return '';
    return rawPoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(2)} ${getY(pt.price).toFixed(2)}`)
      .join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawPoints, metrics, showVolume]);

  const areaPath = useMemo(() => {
    if (rawPoints.length === 0) return '';
    const bottomY = padTop + chartH;
    const firstX = getX(0).toFixed(2);
    const lastX = getX(rawPoints.length - 1).toFixed(2);
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linePath, rawPoints.length, chartH]);

  const ma20Path = useMemo(() => {
    const pts = rawPoints
      .map((pt, i) => ({ pt, i }))
      .filter((item) => item.pt.ma20 !== undefined);
    if (pts.length < 2) return '';
    return pts
      .map((item, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(item.i).toFixed(2)} ${getY(item.pt.ma20 as number).toFixed(2)}`)
      .join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawPoints, metrics, showVolume]);

  const candles = useMemo(() => {
    return rawPoints.map((pt, i) => {
      const prevPrice = i > 0 ? rawPoints[i - 1].price : stock.open || pt.price;
      const open = prevPrice;
      const close = pt.price;
      const spread = Math.max(Math.abs(close - open) * 0.45, pt.price * 0.0018);
      const high = Math.max(open, close) + spread;
      const low = Math.min(open, close) - spread * 0.85;
      return { open, close, high, low, up: close >= open };
    });
  }, [rawPoints, stock.open]);

  const handlePointerPosition = (clientX: number) => {
    if (!svgRef.current || rawPoints.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / (rect.width || 1)));
    const idx = Math.round(relX * (rawPoints.length - 1));
    setHoveredIdx(Math.max(0, Math.min(rawPoints.length - 1, idx)));
  };

  const accentHex = isPositive
    ? isDark
      ? '#10b981'
      : '#059669'
    : isDark
      ? '#f43f5e'
      : '#e11d48';
  const gridHex = isDark ? '#27272a' : '#e4e4e7';
  const crosshairHex = isDark ? '#52525b' : '#a1a1aa';

  const priceTicks = [
    metrics.maxPrice,
    metrics.minPrice + (metrics.maxPrice - metrics.minPrice) * 0.66,
    metrics.minPrice + (metrics.maxPrice - metrics.minPrice) * 0.33,
    metrics.minPrice,
  ];

  const gradId = `chart-grad-${stock.symbol.replace(/[^a-zA-Z0-9]/g, '')}-${theme}`;

  return (
    <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 sm:p-5 flex flex-col justify-between transition-colors shadow-xs dark:shadow-none">
      {/* Top Price & Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <span className="text-2xl sm:text-3xl font-mono font-semibold text-zinc-900 dark:text-white tracking-tight tabular-nums">
              {formatAssetPrice(displayPrice, stock)}
            </span>
            <span
              className={`text-xs sm:text-sm font-mono font-medium tabular-nums ${
                isPositive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {shownChange >= 0 ? '+' : ''}
              {shownChange.toFixed(dec)} ({shownPct >= 0 ? '+' : ''}
              {shownPct.toFixed(2)}%)
            </span>
            {activePoint && (
              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                {hoveredIdx !== null ? activePoint.time : t.common.live}
              </span>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Line vs Candle */}
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setChartMode('area')}
              title={t.chart.lineTitle}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                chartMode === 'area'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setChartMode('candle')}
              title={t.chart.candleTitle}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                chartMode === 'candle'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* MA20 & VOL Overlays */}
          <button
            type="button"
            onClick={() => setShowMa20((prev) => !prev)}
            className={`px-2 py-1 rounded-md text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
              showMa20
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700/60 text-amber-700 dark:text-amber-300'
                : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {t.chart.ma20}
          </button>

          <button
            type="button"
            onClick={() => setShowVolume((prev) => !prev)}
            className={`px-2 py-1 rounded-md text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
              showVolume
                ? 'bg-zinc-900 dark:bg-zinc-800 border-zinc-900 dark:border-zinc-700 text-white dark:text-zinc-100'
                : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {t.chart.volBtn}
          </button>

          {/* Timeframes */}
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5">
            {(['15M', '1D', '1W', '1M', '1Y'] as Timeframe[]).map((tf) => {
              const locked = tf === '15M' && !isPro;
              return (
                <button
                  key={tf}
                  type="button"
                  onClick={() => {
                    if (locked) {
                      onRequirePro?.();
                      return;
                    }
                    setTimeframe(tf);
                    setHoveredIdx(null);
                  }}
                  title={locked ? 'Pro Trader' : undefined}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono font-medium transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    timeframe === tf && !locked
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                      : locked
                        ? 'text-zinc-400 dark:text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {locked && <Lock className="w-2.5 h-2.5" />}
                  <span>{tf}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SVG Plot Area with crisp HTML Right Y-Axis */}
      <div className="relative h-64 sm:h-72 w-full select-none flex">
        <div className="relative flex-1 h-full">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="w-full h-full touch-pan-y cursor-crosshair"
            onMouseMove={(e) => handlePointerPosition(e.clientX)}
            onMouseLeave={() => setHoveredIdx(null)}
            onTouchMove={(e) => {
              if (e.touches[0]) handlePointerPosition(e.touches[0].clientX);
            }}
            onTouchEnd={() => setHoveredIdx(null)}
          >
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accentHex} stopOpacity={isDark ? 0.28 : 0.2} />
                <stop offset="100%" stopColor={accentHex} stopOpacity={0} />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines */}
            {priceTicks.map((tickVal, idx) => {
              const y = getY(tickVal);
              return (
                <line
                  key={idx}
                  x1={padLeft}
                  y1={y}
                  x2={W - padRight}
                  y2={y}
                  stroke={gridHex}
                  strokeWidth={1}
                  strokeDasharray="3 4"
                />
              );
            })}

            {/* Volume Histogram */}
            {showVolume &&
              rawPoints.map((pt, i) => {
                const barW = Math.max(2, (plotW / Math.max(rawPoints.length, 1)) * 0.58);
                const x = getX(i) - barW / 2;
                const barMaxH = 34;
                const h = Math.max(2, (pt.volume / metrics.maxVol) * barMaxH);
                const y = H - 6 - h;
                const prev = i > 0 ? rawPoints[i - 1].price : pt.price;
                const upBar = pt.price >= prev;
                return (
                  <rect
                    key={`vol-${i}`}
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx={1}
                    fill={
                      upBar
                        ? isDark
                          ? 'rgba(16,185,129,0.28)'
                          : 'rgba(5,150,105,0.25)'
                        : isDark
                          ? 'rgba(244,63,94,0.28)'
                          : 'rgba(225,29,72,0.25)'
                    }
                  />
                );
              })}

            {/* Area / Line Mode */}
            {chartMode === 'area' && linePath && (
              <>
                <path d={areaPath} fill={`url(#${gradId})`} />
                <path
                  d={linePath}
                  fill="none"
                  stroke={accentHex}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            )}

            {/* Candlestick Mode */}
            {chartMode === 'candle' &&
              candles.map((c, i) => {
                const x = getX(i);
                const yHigh = getY(c.high);
                const yLow = getY(c.low);
                const yOpen = getY(c.open);
                const yClose = getY(c.close);
                const bodyTop = Math.min(yOpen, yClose);
                const bodyH = Math.max(2.5, Math.abs(yClose - yOpen));
                const bodyW = Math.max(3, Math.min(12, (plotW / Math.max(rawPoints.length, 1)) * 0.55));
                const color = c.up
                  ? isDark
                    ? '#10b981'
                    : '#059669'
                  : isDark
                    ? '#f43f5e'
                    : '#e11d48';

                return (
                  <g key={`c-${i}`}>
                    <line x1={x} y1={yHigh} x2={x} y2={yLow} stroke={color} strokeWidth={1.3} />
                    <rect
                      x={x - bodyW / 2}
                      y={bodyTop}
                      width={bodyW}
                      height={bodyH}
                      rx={1}
                      fill={color}
                    />
                  </g>
                );
              })}

            {/* MA20 Overlay */}
            {showMa20 && ma20Path && (
              <path
                d={ma20Path}
                fill="none"
                stroke="#f59e0b"
                strokeWidth={1.6}
                strokeDasharray="4 3"
              />
            )}

            {/* Active Crosshair */}
            {hoveredIdx !== null && rawPoints[hoveredIdx] && (
              <g>
                <line
                  x1={getX(hoveredIdx)}
                  y1={padTop}
                  x2={getX(hoveredIdx)}
                  y2={padTop + chartH}
                  stroke={crosshairHex}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <line
                  x1={padLeft}
                  y1={getY(rawPoints[hoveredIdx].price)}
                  x2={W - padRight}
                  y2={getY(rawPoints[hoveredIdx].price)}
                  stroke={crosshairHex}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <circle
                  cx={getX(hoveredIdx)}
                  cy={getY(rawPoints[hoveredIdx].price)}
                  r={4.5}
                  fill={accentHex}
                  stroke={isDark ? '#09090b' : '#ffffff'}
                  strokeWidth={2}
                />
              </g>
            )}
          </svg>
        </div>

        {/* Crisp HTML Y-Axis Labels */}
        <div className="w-16 sm:w-20 flex flex-col justify-between py-3 pl-2 text-right font-mono text-[10px] text-zinc-400 dark:text-zinc-500 tabular-nums shrink-0">
          {priceTicks.map((tick, idx) => (
            <span key={idx}>
              {formatAssetPrice(tick, stock)}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Session OHLCV Summary */}
      <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800/70 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
            {t.chart.open}
          </span>
          <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
            {formatAssetPrice(stock.open, stock)}
          </span>
        </div>
        <div>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
            {t.chart.high}
          </span>
          <span className="font-mono font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatAssetPrice(stock.high, stock)}
          </span>
        </div>
        <div>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
            {t.chart.low}
          </span>
          <span className="font-mono font-medium text-rose-600 dark:text-rose-400 tabular-nums">
            {formatAssetPrice(stock.low, stock)}
          </span>
        </div>
        <div>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
            {t.chart.vol}
          </span>
          <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
            {stock.volume}
          </span>
        </div>
      </div>
    </div>
  );
}
