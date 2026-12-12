'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { PlanTier } from './AuthModal';

interface PricingSectionProps {
  activePlan: PlanTier;
  onSelectPlan: (plan: PlanTier) => void;
}

const BMC_BLOCKS = [
  {
    title: 'Key Partners',
    owner: 'Muhammed Ali Yağmurlu',
    items: ['Financial Data Providers (Yahoo / Finnhub)', 'AI Providers (Google Gemini)', 'Cloud & Infrastructure (Vercel / MongoDB)'],
  },
  {
    title: 'Key Activities',
    owner: 'Ali Tağıyev',
    items: ['Software Development & Maintenance', 'API Management & Data Engineering'],
  },
  {
    title: 'Key Resources',
    owner: 'Ali Tağıyev',
    items: ['TypeScript / Next.js Infrastructure', 'Financial Data APIs', 'AI Sentiment Models'],
  },
  {
    title: 'Value Propositions',
    owner: 'Muhammed Furkan Tokalak',
    items: ['Accessible Professional Analytics', 'AI-Powered Efficiency', 'Real-Time Data Centralization'],
  },
  {
    title: 'Customer Relationships',
    owner: 'Kerem Eyvel',
    items: ['Automated Self-Service Onboarding', 'Community Support & Insights'],
  },
  {
    title: 'Channels',
    owner: 'Muhammed Ali Yağmurlu',
    items: ['Direct Web Platform', 'Content Marketing & SEO', 'Social Media & Finance Forums'],
  },
  {
    title: 'Customer Segments',
    owner: 'Kerem Eyvel',
    items: ['Retail Investors', 'Financial Analysts', 'Finance Enthusiasts & Students'],
  },
  {
    title: 'Cost Structure',
    owner: 'Muhammed Ali Yağmurlu',
    items: ['Data API Licensing', 'Server & Cloud Hosting', 'AI API Usage Costs & Marketing'],
  },
  {
    title: 'Revenue Streams',
    owner: 'Muhammed Furkan Tokalak',
    items: ['Freemium Subscription Model', 'Affiliate / Brokerage Partnerships', 'B2B AI Sentiment API'],
  },
];

export const PricingSection: React.FC<PricingSectionProps> = ({ activePlan, onSelectPlan }) => {
  return (
    <div className="py-4 sm:py-6 max-w-5xl mx-auto space-y-8 animate-fadeIn">
      <div className="text-center space-y-2">
        <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-widest">
          Business Model &amp; Monetization
        </span>
        <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
          Transparent Tiering
        </h2>
        <p className="text-xs text-zinc-400 max-w-lg mx-auto">
          Freemium subscription architecture mapped directly to our Business Model Canvas. Select a tier to preview your active account plan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Free Starter */}
        <div
          className={`bg-[#121215] rounded-xl p-5 flex flex-col justify-between transition ${
            activePlan === 'starter'
              ? 'border-2 border-zinc-200 shadow-xl'
              : 'border border-zinc-800/70'
          }`}
        >
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold text-white">Starter</h3>
              <span className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-mono">
                FREE
              </span>
            </div>

            <div className="mb-5">
              <span className="text-3xl font-bold text-white font-mono">$0</span>
              <span className="text-xs text-zinc-400 ml-1">/ month</span>
            </div>

            <ul className="space-y-2.5 text-xs text-zinc-400">
              <li className="flex items-center gap-2">
                <Check size={13} className="text-zinc-200" />
                <span>Standard Market Data Feeds</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={13} className="text-zinc-200" />
                <span>5 Watchlist Assets</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={13} className="text-zinc-200" />
                <span>Basic Technical Charts</span>
              </li>
              <li className="flex items-center gap-2 text-zinc-600">
                <span>— Real-time AI Sentiment Digests</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onSelectPlan('starter')}
            className={`mt-6 w-full py-2 rounded-lg text-xs font-medium transition ${
              activePlan === 'starter'
                ? 'bg-zinc-100 text-zinc-950 font-semibold'
                : 'border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white'
            }`}
          >
            {activePlan === 'starter' ? 'Active Tier' : 'Switch to Starter'}
          </button>
        </div>

        {/* Pro Plan */}
        <div
          className={`bg-[#18181c] rounded-xl p-5 flex flex-col justify-between shadow-xl relative transition ${
            activePlan === 'pro'
              ? 'border-2 border-zinc-200'
              : 'border border-zinc-700'
          }`}
        >
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold text-white">Pro Trader</h3>
              <span className="text-[10px] bg-zinc-100 text-zinc-900 px-2 py-0.5 rounded font-mono font-bold">
                POPULAR
              </span>
            </div>

            <div className="mb-5">
              <span className="text-3xl font-bold text-white font-mono">$19</span>
              <span className="text-xs text-zinc-400 ml-1">/ month</span>
            </div>

            <ul className="space-y-2.5 text-xs text-zinc-200">
              <li className="flex items-center gap-2">
                <Check size={13} className="text-emerald-400" />
                <span>Sub-Second Real-Time Streaming</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={13} className="text-emerald-400" />
                <span>Unlimited Watchlists &amp; Alerts</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={13} className="text-emerald-400" />
                <span>Automated Gemini AI Research Digests</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={13} className="text-emerald-400" />
                <span>Simulated Portfolio P&amp;L Engine</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onSelectPlan('pro')}
            className={`mt-6 w-full py-2 rounded-lg font-medium text-xs transition shadow-sm ${
              activePlan === 'pro'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-zinc-100 hover:bg-white text-zinc-950'
            }`}
          >
            {activePlan === 'pro' ? 'Active Tier' : 'Upgrade to Pro'}
          </button>
        </div>

        {/* Enterprise */}
        <div
          className={`bg-[#121215] rounded-xl p-5 flex flex-col justify-between transition ${
            activePlan === 'enterprise'
              ? 'border-2 border-zinc-200 shadow-xl'
              : 'border border-zinc-800/70'
          }`}
        >
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold text-white">B2B API</h3>
              <span className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-mono">
                ENTERPRISE
              </span>
            </div>

            <div className="mb-5">
              <span className="text-3xl font-bold text-white font-mono">$99</span>
              <span className="text-xs text-zinc-400 ml-1">/ month</span>
            </div>

            <ul className="space-y-2.5 text-xs text-zinc-400">
              <li className="flex items-center gap-2">
                <Check size={13} className="text-zinc-200" />
                <span>Everything in Pro Plan</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={13} className="text-zinc-200" />
                <span>REST &amp; Webhook AI Sentiment API</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={13} className="text-zinc-200" />
                <span>Team Multi-User Access</span>
              </li>
              <li className="flex items-center gap-2">
                <Check size={13} className="text-zinc-200" />
                <span>SLA 99.9% Uptime Guarantee</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onSelectPlan('enterprise')}
            className={`mt-6 w-full py-2 rounded-lg text-xs font-medium transition ${
              activePlan === 'enterprise'
                ? 'bg-zinc-100 text-zinc-950 font-semibold'
                : 'border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white'
            }`}
          >
            {activePlan === 'enterprise' ? 'Active Tier' : 'Select Enterprise'}
          </button>
        </div>
      </div>

      {/* 9-Block Business Model Canvas Summary */}
      <div className="bg-[#121215] border border-zinc-800/70 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800/60">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200 font-mono">
              Business Model Canvas (9 Building Blocks)
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Strategic alignment across value creation, customer channels, cost structure, and revenue streams.
            </p>
          </div>
          <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
            Miro BMC Sync
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BMC_BLOCKS.map((block) => (
            <div
              key={block.title}
              className="bg-zinc-900/50 border border-zinc-800/60 rounded-lg p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white">{block.title}</span>
                <span className="text-[10px] font-mono text-zinc-500 truncate">{block.owner}</span>
              </div>
              <ul className="space-y-1 text-[11px] text-zinc-400">
                {block.items.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <span className="text-zinc-600">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
