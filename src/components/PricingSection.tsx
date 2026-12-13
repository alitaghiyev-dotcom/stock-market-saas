'use client';

import React from 'react';
import { Check, Cpu, Zap, Sparkles } from 'lucide-react';
import { PlanTier } from './AuthModal';
import { usePreferences } from '../context/PreferencesContext';

interface PricingSectionProps {
  activePlan: PlanTier;
  planExpiresAt?: string | null;
  onSelectPlan: (plan: PlanTier) => void;
}

export default function PricingSection({
  activePlan,
  planExpiresAt,
  onSelectPlan,
}: PricingSectionProps) {
  const { lang, t } = usePreferences();
  const isTr = lang === 'tr';

  const normalizedPlan: 'starter' | 'pro' = activePlan === 'starter' ? 'starter' : 'pro';

  const formattedExpiry = planExpiresAt
    ? new Date(planExpiresAt).toLocaleDateString(isTr ? 'tr-TR' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  const tiers: {
    id: 'starter' | 'pro';
    name: string;
    badge: string;
    price: string;
    desc: string;
    features: string[];
    cta: string;
    featured?: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'starter',
      name: t.landing.planBasicName,
      badge: t.landing.planBasicBadge,
      price: t.landing.planBasicPrice,
      desc: t.pricing.basicDesc,
      features: [
        t.pricing.basicFeat1,
        t.pricing.basicFeat2,
        t.pricing.basicFeat3,
        t.pricing.basicFeat4,
      ],
      cta: t.pricing.switchToBasic,
      icon: Zap,
    },
    {
      id: 'pro',
      name: t.landing.planProName,
      badge: t.landing.planProBadge,
      price: t.landing.planProPrice,
      desc: t.pricing.proDesc,
      features: [
        t.pricing.proFeat1,
        t.pricing.proFeat2,
        t.pricing.proFeat3,
        t.pricing.proFeat4,
      ],
      cta: isTr ? 'Pro Trader Demo Başlat (30 Gün)' : 'Activate Pro Trader Demo (30 Days)',
      featured: true,
      icon: Cpu,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-semibold">
          {t.pricing.kicker}
        </span>
        <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-white tracking-tight">
          {t.pricing.title}
        </h2>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
          {isTr
            ? 'Sade ve şeffaf iki plan: Ücretsiz Basic ile başlayın veya tek tıkla 30 günlük Pro Trader demosunu aktifleştirin.'
            : 'Two clean plans: start free with Basic or activate the 30-day Pro Trader demo in one click.'}
        </p>
      </div>

      {/* 2-Column Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {tiers.map((tier) => {
          const isActive = normalizedPlan === tier.id;
          const Icon = tier.icon;
          return (
            <div
              key={tier.id}
              className={`rounded-2xl p-6 flex flex-col justify-between border transition-colors ${
                tier.featured
                  ? 'bg-zinc-900 dark:bg-[#141418] text-white border-zinc-800 dark:border-zinc-700 shadow-xl'
                  : 'bg-white dark:bg-[#121215] text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800/80 shadow-xs dark:shadow-none'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        tier.featured
                          ? 'bg-zinc-800 text-emerald-400'
                          : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-base font-semibold">{tier.name}</span>
                  </div>

                  <span
                    className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : tier.featured
                          ? 'bg-zinc-800 text-zinc-300'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {isActive ? t.pricing.activeTier : tier.badge}
                  </span>
                </div>

                <div className="flex items-baseline gap-1 mb-1.5">
                  <span className="text-3xl font-mono font-semibold tabular-nums">
                    {tier.price}
                  </span>
                  <span
                    className={`text-xs ${
                      tier.featured ? 'text-zinc-400' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {t.landing.planPerMonth}
                  </span>
                </div>

                {tier.id === 'pro' && isActive && formattedExpiry && (
                  <p className="text-[11px] font-mono text-emerald-400 mb-2">
                    {isTr
                      ? `Aktif Demo • Bitiş: ${formattedExpiry}`
                      : `Active Demo • Expires: ${formattedExpiry}`}
                  </p>
                )}

                <p
                  className={`text-xs mb-5 ${
                    tier.featured ? 'text-zinc-400' : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {tier.desc}
                </p>

                <ul className="space-y-2.5 text-xs mb-6">
                  {tier.features.map((feat, i) => {
                    const isMuted = feat.startsWith('—');
                    return (
                      <li
                        key={i}
                        className={`flex items-start gap-2 ${
                          isMuted
                            ? tier.featured
                              ? 'text-zinc-500'
                              : 'text-zinc-400 dark:text-zinc-600'
                            : tier.featured
                              ? 'text-zinc-200'
                              : 'text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        <Check
                          className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                            isMuted ? 'opacity-30' : 'text-emerald-500'
                          }`}
                        />
                        <span>{feat.replace(/^—\s*/, '')}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                type="button"
                disabled={isActive}
                onClick={() => onSelectPlan(tier.id)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default inline-flex items-center justify-center gap-1.5 ${
                  isActive
                    ? tier.featured
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                    : tier.featured
                      ? 'bg-white text-zinc-950 hover:bg-zinc-100'
                      : 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white'
                }`}
              >
                {tier.featured && !isActive && <Sparkles className="w-3.5 h-3.5" />}
                <span>{isActive ? t.pricing.activeTier : tier.cta}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Clean 2-Plan Comparison Table */}
      <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-2xl overflow-hidden transition-colors shadow-xs dark:shadow-none">
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800/80">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t.pricing.comparisonTitle}
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {t.pricing.comparisonSubtitle}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-900/50 text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                <th className="py-3 px-5">{t.pricing.compFeature}</th>
                <th className="py-3 px-4">{t.pricing.compBasic}</th>
                <th className="py-3 px-5 text-emerald-700 dark:text-emerald-400">
                  {t.pricing.compPro}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-xs">
              {t.pricing.compRows.map((row, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
                >
                  <td className="py-3 px-5 font-medium text-zinc-900 dark:text-zinc-100">
                    {row[0]}
                  </td>
                  <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">{row[1]}</td>
                  <td className="py-3 px-5 font-medium text-zinc-900 dark:text-zinc-200">
                    {row[2]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
