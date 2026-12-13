'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AssetCategory } from '../data/types';

interface AssetIconProps {
  symbol: string;
  category?: AssetCategory;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AssetIconProps['size']>, { box: string; px: number; text: string }> = {
  xs: { box: 'w-4 h-4', px: 16, text: 'text-[8px]' },
  sm: { box: 'w-6 h-6', px: 24, text: 'text-[9px]' },
  md: { box: 'w-8 h-8', px: 32, text: 'text-[10px]' },
  lg: { box: 'w-10 h-10', px: 40, text: 'text-xs' },
};

const STOCK_DOMAINS: Record<string, string> = {
  NVDA: 'nvidia.com',
  AAPL: 'apple.com',
  MSFT: 'microsoft.com',
  GOOGL: 'google.com',
  AMZN: 'amazon.com',
  META: 'meta.com',
  TSLA: 'tesla.com',
  AMD: 'amd.com',
  AVGO: 'broadcom.com',
  NFLX: 'netflix.com',
  PLTR: 'palantir.com',
  CRM: 'salesforce.com',
  ORCL: 'oracle.com',
  COIN: 'coinbase.com',
  UBER: 'uber.com',
  JPM: 'jpmorganchase.com',
  V: 'visa.com',
  WMT: 'walmart.com',
  LLY: 'lilly.com',
  XOM: 'exxonmobil.com',
  TSM: 'tsmc.com',
  ASML: 'asml.com',
  'THYAO.IS': 'turkishairlines.com',
  'ASELS.IS': 'aselsan.com',
  'GARAN.IS': 'garantibbva.com.tr',
  SPY: 'ssga.com',
  DIA: 'ssga.com',
  QQQ: 'invesco.com',
  IWM: 'ishares.com',
  TLT: 'ishares.com',
  IBIT: 'ishares.com',
  VOO: 'vanguard.com',
  VTI: 'vanguard.com',
  SMH: 'vaneck.com',
  SCHD: 'schwab.com',
};

const FALLBACK_COLORS: Record<string, string> = {
  'KCHOL.IS': '#DC2626',
  NVDA: '#76B900',
  AAPL: '#18181B',
  MSFT: '#0078D4',
  GOOGL: '#4285F4',
  AMZN: '#FF9900',
  META: '#0668E1',
  TSLA: '#CC0000',
  AMD: '#18181B',
  NFLX: '#E50914',
  SPY: '#1E3A8A',
  QQQ: '#0284C7',
};

const FX_FLAG_COLORS: Record<string, { bg: string; accent: string; code: string }> = {
  EUR: { bg: '#003399', accent: '#FFCC00', code: '€' },
  USD: { bg: '#1D4ED8', accent: '#EF4444', code: '$' },
  GBP: { bg: '#1E3A8A', accent: '#DC2626', code: '£' },
  JPY: { bg: '#F8FAFC', accent: '#DC2626', code: '¥' },
  TRY: { bg: '#E30A17', accent: '#FFFFFF', code: '₺' },
  CHF: { bg: '#DC2626', accent: '#FFFFFF', code: 'F' },
  AUD: { bg: '#0F172A', accent: '#38BDF8', code: 'A' },
  CAD: { bg: '#DC2626', accent: '#FFFFFF', code: 'C' },
  NZD: { bg: '#1E293B', accent: '#EF4444', code: 'N' },
};

function renderCryptoSvg(sym: string, boxClass: string) {
  switch (sym) {
    case 'BTC':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#F7931A" />
          <text x="16" y="21.5" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="800" fontFamily="system-ui, sans-serif">
            ₿
          </text>
        </svg>
      );
    case 'ETH':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#627EEA" />
          <polygon points="16,6 10,16.2 16,19.8 22,16.2" fill="#FFFFFF" fillOpacity="0.95" />
          <polygon points="16,26 10,17.8 16,21.4 22,17.8" fill="#FFFFFF" fillOpacity="0.72" />
        </svg>
      );
    case 'SOL':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#0F172A" />
          <path d="M9.5 11.5L11.5 9.5H23L21 11.5H9.5Z" fill="#14F195" />
          <path d="M9.5 17L11.5 15H23L21 17H9.5Z" fill="#00C2FF" />
          <path d="M9.5 22.5L11.5 20.5H23L21 22.5H9.5Z" fill="#9945FF" />
        </svg>
      );
    case 'BNB':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#F3BA2F" />
          <path d="M16 8L21 13L18.8 15.2L16 12.4L13.2 15.2L11 13L16 8ZM16 24L11 19L13.2 16.8L16 19.6L18.8 16.8L21 19L16 24ZM16 13.8L18.2 16L16 18.2L13.8 16L16 13.8Z" fill="#FFFFFF" />
        </svg>
      );
    case 'XRP':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#18181B" />
          <path d="M9.5 10.5H12.2L16 14.3L19.8 10.5H22.5L17.3 15.7C16.6 16.4 15.4 16.4 14.7 15.7L9.5 10.5ZM22.5 21.5H19.8L16 17.7L12.2 21.5H9.5L14.7 16.3C15.4 15.6 16.6 15.6 17.3 16.3L22.5 21.5Z" fill="#FFFFFF" />
        </svg>
      );
    case 'ADA':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#0033AD" />
          <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" />
          <circle cx="16" cy="10" r="1.4" fill="#FFFFFF" />
          <circle cx="16" cy="22" r="1.4" fill="#FFFFFF" />
          <circle cx="10.8" cy="13" r="1.4" fill="#FFFFFF" />
          <circle cx="21.2" cy="13" r="1.4" fill="#FFFFFF" />
          <circle cx="10.8" cy="19" r="1.4" fill="#FFFFFF" />
          <circle cx="21.2" cy="19" r="1.4" fill="#FFFFFF" />
        </svg>
      );
    case 'DOGE':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#C2A633" />
          <text x="16" y="21.5" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="system-ui, sans-serif">
            Ð
          </text>
        </svg>
      );
    case 'AVAX':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#E84142" />
          <path d="M16 9L9.5 21H13.5L16 16L18.5 21H22.5L16 9Z" fill="#FFFFFF" />
        </svg>
      );
    case 'LINK':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#2A5ADA" />
          <polygon points="16,8.5 22.5,12.25 22.5,19.75 16,23.5 9.5,19.75 9.5,12.25" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
        </svg>
      );
    case 'DOT':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#E6007A" />
          <circle cx="16" cy="10" r="2.2" fill="#FFFFFF" />
          <circle cx="16" cy="22" r="2.2" fill="#FFFFFF" />
          <circle cx="10.8" cy="13" r="2.2" fill="#FFFFFF" />
          <circle cx="21.2" cy="13" r="2.2" fill="#FFFFFF" />
          <circle cx="10.8" cy="19" r="2.2" fill="#FFFFFF" />
          <circle cx="21.2" cy="19" r="2.2" fill="#FFFFFF" />
        </svg>
      );
    case 'LTC':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#345D9D" />
          <text x="16" y="21.5" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="system-ui, sans-serif">
            Ł
          </text>
        </svg>
      );
    case 'TRX':
      return (
        <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#EF0027" />
          <polygon points="9.5,10 23,13 15.5,23.5" fill="none" stroke="#FFFFFF" strokeWidth="2.1" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

function renderSpecialSvg(sym: string, boxClass: string) {
  // Commodities & Metals
  if (sym === 'XAUUSD' || sym === 'GLD') {
    return (
      <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#D97706" />
        <text x="16" y="20.5" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="800" fontFamily="system-ui, sans-serif">
          Au
        </text>
      </svg>
    );
  }
  if (sym === 'XAGUSD' || sym === 'SLV') {
    return (
      <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#64748B" />
        <text x="16" y="20.5" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="800" fontFamily="system-ui, sans-serif">
          Ag
        </text>
      </svg>
    );
  }
  if (sym === 'WTI' || sym === 'BRENT') {
    return (
      <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#18181B" />
        <path d="M16 8.5C16 8.5 10.5 15.2 10.5 18.8C10.5 21.8 13 24 16 24C19 24 21.5 21.8 21.5 18.8C21.5 15.2 16 8.5 16 8.5Z" fill="#F59E0B" />
      </svg>
    );
  }
  if (sym === 'NATGAS') {
    return (
      <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#0284C7" />
        <path d="M16 8.5C18.8 12.2 21 15 21 18.5C21 21.4 18.8 23.5 16 23.5C13.2 23.5 11 21.4 11 18.5C11 15.8 13.5 12.4 16 8.5Z" fill="#FFFFFF" />
      </svg>
    );
  }
  if (sym === 'COPPER') {
    return (
      <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#B45309" />
        <text x="16" y="20.5" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="800" fontFamily="system-ui, sans-serif">
          Cu
        </text>
      </svg>
    );
  }

  // Indices & Index Futures (TradingView style bold number badges)
  const numberBadges: Record<string, { bg: string; label: string }> = {
    NQ1: { bg: '#0090BA', label: '100' },
    'NQ1!': { bg: '#0090BA', label: '100' },
    NDQ: { bg: '#0090BA', label: '100' },
    'ES1!': { bg: '#DC2626', label: '500' },
    SPX: { bg: '#DC2626', label: '500' },
    'YM1!': { bg: '#1D4ED8', label: '30' },
    DJI: { bg: '#1D4ED8', label: '30' },
    'RTY1!': { bg: '#4F46E5', label: '2K' },
    VIX: { bg: '#7C3AED', label: 'VIX' },
    DXY: { bg: '#059669', label: 'DXY' },
    XU100: { bg: '#E30A17', label: '100' },
    US10Y: { bg: '#1E3A8A', label: '10Y' },
    US05Y: { bg: '#1E3A8A', label: '5Y' },
    US30Y: { bg: '#1E3A8A', label: '30Y' },
    US13W: { bg: '#1E3A8A', label: '3M' },
  };
  if (numberBadges[sym]) {
    const b = numberBadges[sym];
    return (
      <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill={b.bg} />
        <text
          x="16"
          y="20"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize={b.label.length >= 3 ? '10.5' : '12'}
          fontWeight="800"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          {b.label}
        </text>
      </svg>
    );
  }

  return null;
}

function renderForexSvg(sym: string, boxClass: string) {
  if (sym.length !== 6) return null;
  const c1 = FX_FLAG_COLORS[sym.slice(0, 3)];
  const c2 = FX_FLAG_COLORS[sym.slice(3, 6)];
  if (!c1 || !c2) return null;

  return (
    <svg viewBox="0 0 32 32" className={boxClass} aria-hidden="true">
      {/* Base currency circle (top-left) */}
      <circle cx="12" cy="12" r="9.5" fill={c1.bg} stroke="#FFFFFF" strokeWidth="1.5" />
      <text
        x="12"
        y="15.5"
        textAnchor="middle"
        fill={c1.bg === '#F8FAFC' ? '#DC2626' : '#FFFFFF'}
        fontSize="9.5"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
      >
        {c1.code}
      </text>
      {/* Quote currency circle (bottom-right) */}
      <circle cx="20.5" cy="20.5" r="9.5" fill={c2.bg} stroke="#FFFFFF" strokeWidth="1.5" />
      <text
        x="20.5"
        y="24"
        textAnchor="middle"
        fill={c2.bg === '#F8FAFC' ? '#DC2626' : '#FFFFFF'}
        fontSize="9.5"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
      >
        {c2.code}
      </text>
    </svg>
  );
}

export default function AssetIcon({
  symbol,
  category,
  size = 'md',
  className = '',
}: AssetIconProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const upper = symbol.toUpperCase().trim();
  const s = SIZE_CLASSES[size];

  // 1. Crypto inline brand SVG
  const cryptoEl = renderCryptoSvg(upper, `${s.box} shrink-0 ${className}`);
  if (cryptoEl) return cryptoEl;

  // 2. Commodities, Futures, Indices, Bonds inline SVG
  const specialEl = renderSpecialSvg(upper, `${s.box} shrink-0 ${className}`);
  if (specialEl) return specialEl;

  // 3. Forex dual-currency badge SVG
  if (category === 'forex' || (upper.length === 6 && FX_FLAG_COLORS[upper.slice(0, 3)] && FX_FLAG_COLORS[upper.slice(3, 6)])) {
    const fxEl = renderForexSvg(upper, `${s.box} shrink-0 ${className}`);
    if (fxEl) return fxEl;
  }

  // 4. Real Company / ETF Brand Logo (Google High-Res Favicon) with crisp fallback
  const domain = STOCK_DOMAINS[upper];
  if (domain && !imgFailed) {
    return (
      <span
        className={`${s.box} rounded-full bg-white border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center overflow-hidden shrink-0 p-[3px] ${className}`}
      >
        <Image
          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
          alt={upper}
          width={s.px}
          height={s.px}
          unoptimized
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain rounded-full"
        />
      </span>
    );
  }

  // 5. Fallback crisp monogram circle
  const bgColor = FALLBACK_COLORS[upper] || '#18181B';
  const shortCode = upper.replace('.IS', '').replace('1!', '').slice(0, 2);
  return (
    <span
      className={`${s.box} rounded-full flex items-center justify-center font-mono font-bold text-white shrink-0 ${s.text} ${className}`}
      style={{ backgroundColor: bgColor }}
    >
      {shortCode}
    </span>
  );
}
