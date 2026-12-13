'use client';

import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  suffix?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'w-6 h-6', text: 'text-xs' },
  md: { box: 'w-7 h-7', text: 'text-sm' },
  lg: { box: 'w-9 h-9', text: 'text-base' },
};

export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Container */}
      <rect
        width="40"
        height="40"
        rx="10"
        className="fill-zinc-950 dark:fill-zinc-900 stroke-zinc-950 dark:stroke-zinc-800 transition-colors"
        strokeWidth="1"
      />
      {/* Left Candle */}
      <rect x="9.5" y="21" width="4.5" height="9" rx="1.5" fill="#FAFAFA" opacity="0.45" />
      <line
        x1="11.75"
        y1="18"
        x2="11.75"
        y2="32"
        stroke="#FAFAFA"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Mid Candle */}
      <rect x="17.75" y="15.5" width="4.5" height="11.5" rx="1.5" fill="#FAFAFA" opacity="0.82" />
      <line
        x1="20"
        y1="12"
        x2="20"
        y2="30"
        stroke="#FAFAFA"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.82"
      />
      {/* Breakout Tall Emerald Candle */}
      <rect x="26" y="10" width="4.5" height="14" rx="1.5" fill="#10B981" />
      <line
        x1="28.25"
        y1="7"
        x2="28.25"
        y2="27.5"
        stroke="#10B981"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function BrandLogo({
  size = 'md',
  showWordmark = true,
  suffix,
  className = '',
}: BrandLogoProps) {
  const s = SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <BrandMark className={`${s.box} shrink-0 shadow-2xs`} />
      {showWordmark && (
        <span className="inline-flex items-baseline gap-1.5">
          <span className={`${s.text} tracking-[-0.03em] leading-none`}>
            <span className="font-bold text-zinc-950 dark:text-white">Pulse</span>
            <span className="font-normal text-zinc-500 dark:text-zinc-400">Trade</span>
          </span>
          {suffix && (
            <span className="hidden xl:inline text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
              {suffix}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
