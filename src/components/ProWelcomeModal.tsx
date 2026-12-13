'use client';

import React from 'react';
import {
  X,
  Sparkles,
  Zap,
  Cpu,
  Bell,
  Briefcase,
  Calendar,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

interface ProWelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  planExpiresAt?: string | null;
  onGoToTerminal: () => void;
  onGoToPortfolio: () => void;
}

export default function ProWelcomeModal({
  isOpen,
  onClose,
  planExpiresAt,
  onGoToTerminal,
  onGoToPortfolio,
}: ProWelcomeModalProps) {
  const { lang } = usePreferences();
  const isTr = lang === 'tr';

  if (!isOpen) return null;

  const expiryText = planExpiresAt
    ? new Date(planExpiresAt).toLocaleDateString(isTr ? 'tr-TR' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : isTr
      ? '30 gün boyunca'
      : '30 days';

  const highlights = isTr
    ? [
        {
          icon: Zap,
          title: '1 Saniye Canlı Veri + 7/24 WebSocket',
          desc: 'Bitcoin, kripto ve aktif grafiklerde anlık fiyat akışı ve 15M–1Y teknik göstergeler açıldı.',
        },
        {
          icon: Cpu,
          title: 'Sınırsız AI Copilot & Derin Sinyaller',
          desc: '80+ enstrümanda sınırsız yapay zeka analizleri, hedef fiyatlar ve anlık soru-cevap aktif.',
        },
        {
          icon: Bell,
          title: 'Sınırsız Fiyat Alarmı & Spot Al/Sat',
          desc: 'Binance tarzı Al/Sat paneli ve limitsiz fiyat uyarılarıyla stratejinizi kesintisiz yönetin.',
        },
        {
          icon: Briefcase,
          title: 'Portföyde Canlı Abonelik Takibi',
          desc: 'Abonelik başlangıç, bitiş ve kalan gün bilgilerinizi Portföy sekmesinden anlık görebilirsiniz.',
        },
      ]
    : [
        {
          icon: Zap,
          title: '1-Second Live Feed + 24/7 WebSocket',
          desc: 'Sub-second crypto ticks and 1-second active chart refreshes across 15M–1Y timeframes.',
        },
        {
          icon: Cpu,
          title: 'Unlimited AI Copilot & Deep Signals',
          desc: 'Full AI market intelligence, target zones, and interactive Copilot Q&A across 80+ instruments.',
        },
        {
          icon: Bell,
          title: 'Unlimited Alerts & Spot Buy/Sell',
          desc: 'Execute instant simulated spot orders and monitor unlimited custom price alerts.',
        },
        {
          icon: Briefcase,
          title: 'Subscription Tracking in Portfolio',
          desc: 'View your Pro Trader status, renewal date, and remaining demo days right inside Portfolio.',
        },
      ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Celebration Banner */}
        <div className="bg-zinc-900 dark:bg-zinc-950 text-white px-6 py-5 relative border-b border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-mono font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isTr ? 'PRO TRADER AKTİF' : 'PRO TRADER ACTIVATED'}</span>
          </div>

          <h3 className="text-xl font-semibold tracking-tight">
            {isTr ? 'Tebrikler! Pro Trader Oldunuz' : 'Congratulations! You are now Pro Trader'}
          </h3>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
            {isTr
              ? '30 günlük ücretsiz demo aboneliğiniz hesabınıza tanımlandı. İşte Pro Trader ile hesabınızda açılan özellikler:'
              : 'Your 30-day free Pro Trader demo subscription is now active. Here is what just unlocked on your workspace:'}
          </p>

          <div className="mt-3 inline-flex items-center gap-2 text-[11px] font-mono text-zinc-300 bg-zinc-800/80 px-3 py-1.5 rounded-lg border border-zinc-700/70">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {isTr ? `Demo Bitiş Tarihi: ${expiryText}` : `Demo Valid Until: ${expiryText}`}
            </span>
          </div>
        </div>

        {/* Unlocked Features Tour */}
        <div className="p-6 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToTerminal();
              }}
              className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isTr ? 'Terminale Geç' : 'Start Trading'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToPortfolio();
              }}
              className="w-full sm:w-auto py-2.5 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-xs font-medium transition-colors cursor-pointer"
            >
              {isTr ? 'Aboneliğimi Gör' : 'View Subscription'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
