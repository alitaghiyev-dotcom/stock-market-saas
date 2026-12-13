'use client';

import React, { useState } from 'react';
import {
  X,
  Crown,
  Check,
  ShieldCheck,
  Sparkles,
  Loader2,
  CreditCard,
  Heart,
  Calendar,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { BrandMark } from './BrandLogo';

interface ProCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
  userDisplayName?: string;
  onConfirmActivation: () => void;
}

export default function ProCheckoutModal({
  isOpen,
  onClose,
  userEmail,
  userDisplayName,
  onConfirmActivation,
}: ProCheckoutModalProps) {
  const { lang } = usePreferences();
  const isTr = lang === 'tr';

  const [accepted, setAccepted] = useState(true);
  const [isActivating, setIsActivating] = useState(false);
  const [expiryMs] = useState<number>(() => Date.now() + 30 * 86400000);

  if (!isOpen) return null;

  const expiryPreview = new Date(expiryMs).toLocaleDateString(
    isTr ? 'tr-TR' : 'en-US',
    { year: 'numeric', month: 'long', day: 'numeric' }
  );

  const features = isTr
    ? [
        '15M yüksek frekanslı canlı grafik + 1sn fiyat yenileme',
        'Sınırsız Gemini AI Copilot sohbeti ve derin analiz',
        '80+ enstrümanın tamamında AI Sinyal & Duygu Tarayıcısı',
        'Sınırsız özel fiyat alarmı (Basic planda 2 adetle sınırlıdır)',
        'Portföyde 30 günlük canlı abonelik ve yenileme takibi',
      ]
    : [
        '15M high-frequency intraday chart + 1s live refresh',
        'Unlimited Gemini AI Copilot chat & deep market synthesis',
        'Full AI Signals Hub across all 80+ global instruments',
        'Unlimited custom price alerts (Basic plan limited to 2)',
        '30-day live subscription & renewal tracking in Portfolio',
      ];

  const handleActivate = () => {
    if (!accepted || isActivating) return;
    setIsActivating(true);
    setTimeout(() => {
      setIsActivating(false);
      onConfirmActivation();
    }, 1100);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-scaleUp my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-7 h-7 shrink-0" />
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                <span>{isTr ? 'Pro Trader Aboneliğine Geçiş' : 'Upgrade to Pro Trader'}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  {isTr ? '30 GÜN DEMO' : '30-DAY DEMO'}
                </span>
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {isTr
                  ? 'Abonelik özetinizi inceleyin ve Pro Trader özelliklerini hemen aktifleştirin.'
                  : 'Review your plan details and activate Pro Trader features instantly.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isActivating}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2-Column Checkout Body */}
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Column: Plan Features */}
          <div className="md:col-span-6 p-5 sm:p-6 bg-zinc-50 dark:bg-zinc-950/60 border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center">
                  <Crown className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                    PulseTrade Pro Trader
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {isTr ? 'Tam Erişimli Yatırım Terminali' : 'Full-Access Trading Terminal'}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-mono font-bold text-zinc-950 dark:text-white">
                $0.00
              </span>
              <span className="text-sm font-mono text-zinc-400 line-through">$29.00/ay</span>
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                {isTr ? '• 30 gün ücretsiz' : '• 30 days free'}
              </span>
            </div>

            <div className="space-y-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
                {isTr ? 'Açılacak Pro Özellikler' : 'Included Pro Features'}
              </span>
              <ul className="space-y-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                {features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                    <span className="leading-snug">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
              <Calendar className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>
                {isTr
                  ? `Geçerlilik sonu: ${expiryPreview}`
                  : `Valid until: ${expiryPreview}`}
              </span>
            </div>
          </div>

          {/* Right Column: Order Summary & Friendly Demo Notice */}
          <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              {/* Account Row */}
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-mono">
                    {isTr ? 'Abone Olacak Hesap' : 'Account'}
                  </div>
                  <div className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {userDisplayName || 'PulseTrade User'}
                  </div>
                  {userEmail && (
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {userEmail}
                    </div>
                  )}
                </div>
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              </div>

              {/* Sweet Early-Access Demo Notice */}
              <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  <Heart className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500 shrink-0" />
                  <span>
                    {isTr
                      ? 'Erken Erişim Notu — Kart Bilgisi Gerekmez'
                      : 'Early Access Note — No Card Required'}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-900/80 dark:text-emerald-200/80 leading-relaxed">
                  {isTr
                    ? 'Sitemiz henüz yeni yayına alındığı için şu anda ödeme veya kart bilgisi almadan ücretsiz 30 günlük Demo Abonelik sunuyoruz. Tüm Pro özellikleri gönül rahatlığıyla deneyebilir, istediğiniz an Basic plana dönebilirsiniz.'
                    : 'Because PulseTrade is newly launched, we currently offer a completely free 30-day Demo Subscription with no credit card required. Explore every Pro feature freely and switch back to Basic anytime.'}
                </p>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2 text-xs pt-1">
                <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                  <span>{isTr ? 'Pro Trader (Aylık Plan)' : 'Pro Trader (Monthly)'}</span>
                  <span className="font-mono">$29.00</span>
                </div>
                <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                  <span>{isTr ? 'Erken Erişim Demo İndirimi' : 'Early-Access Demo Credit'}</span>
                  <span className="font-mono">-$29.00</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800 font-semibold text-zinc-900 dark:text-white">
                  <span className="inline-flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-zinc-500" />
                    {isTr ? 'Bugün Ödenecek Tutar' : 'Total Due Today'}
                  </span>
                  <span className="font-mono text-sm">$0.00</span>
                </div>
              </div>

              {/* Confirmation Checkbox */}
              <label className="flex items-start gap-2.5 text-[11px] text-zinc-600 dark:text-zinc-400 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-zinc-300 dark:border-zinc-700 accent-emerald-600 cursor-pointer"
                />
                <span>
                  {isTr
                    ? '30 günlük ücretsiz Pro Trader Demo aboneliğini başlatmayı onaylıyorum (otomatik ücret kesilmez).'
                    : 'I confirm activating the 30-day free Pro Trader Demo subscription (no automatic charges).'}
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="space-y-2">
              <button
                type="button"
                disabled={!accepted || isActivating}
                onClick={handleActivate}
                className="w-full py-3 px-4 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white disabled:opacity-50 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                {isActivating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      {isTr ? 'Pro Trader Aktifleştiriliyor...' : 'Activating Pro Trader...'}
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {isTr ? 'Pro Trader Demo Aboneliğini Başlat' : 'Confirm & Activate Pro Trader'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
