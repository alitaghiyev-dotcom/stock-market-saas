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
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Adaptive Swiss Squircle Container */}
      <rect
        width="32"
        height="32"
        rx="7.5"
        className="fill-zinc-950 dark:fill-zinc-50 transition-colors"
      />
      {/* Architectural P Monogram */}
      <path
        d="M9.5 23.2V9.2H16.2C18.95 9.2 20.8 10.85 20.8 13.35C20.8 15.85 18.95 17.5 16.2 17.5H9.5"
        className="stroke-white dark:stroke-zinc-950 transition-colors"
        strokeWidth="2.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Precision Ascending Market Pulse */}
      <path
        d="M14.6 22.8L18.1 19.4L20.3 21.2L24.1 16.4"
        stroke="#10B981"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24.1" cy="16.4" r="1.45" fill="#10B981" />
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
            <span className="font-semibold text-zinc-950 dark:text-white">Pulse</span>
            <span className="font-medium text-zinc-500 dark:text-zinc-400">Trade</span>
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
