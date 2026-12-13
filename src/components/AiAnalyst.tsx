'use client';

import React, { useState, useEffect, useRef } from 'react';
import { StockData } from '../data/stocks';
import { formatAssetPrice } from '../data/marketCatalog';
import {
  Cpu,
  TrendingUp,
  AlertTriangle,
  Target,
  Send,
  RefreshCw,
  CheckCircle2,
  ShieldAlert,
  Lock,
  Sparkles,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { getLocalizedBaselineInsight, translateSentiment } from '../lib/i18n';

interface AiAnalystProps {
  stock: StockData;
  isPro?: boolean;
  onRequirePro?: () => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export default function AiAnalyst({ stock, isPro = true, onRequirePro }: AiAnalystProps) {
  const { lang, t } = usePreferences();
  const isTr = lang === 'tr';

  const [tab, setTab] = useState<'thesis' | 'targets' | 'copilot'>('thesis');
  const [insight, setInsight] = useState<StockData['aiInsight']>(() =>
    getLocalizedBaselineInsight(stock, lang)
  );
  const [provider, setProvider] = useState<'quant' | 'gemini'>('quant');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      role: 'assistant',
      text: `${t.ai.greetingPrefix} ${stock.name} (${stock.symbol}). ${t.ai.greetingSuffix}`,
    },
  ]);
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/ai-insight', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'analysis', stock, lang }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.insight) {
          setInsight(data.insight);
          setProvider(String(data.provider || '').startsWith('gemini') ? 'gemini' : 'quant');
        }
      } catch {
        // Keep baseline localized insight gracefully
      }
    })();

    return () => {
      cancelled = true;
    };
    // Mount-only fetch because parent keys on symbol + lang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAsking]);

  const handleRefreshAnalysis = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/ai-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'analysis', stock, lang }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.insight) {
          setInsight(data.insight);
          setProvider(String(data.provider || '').startsWith('gemini') ? 'gemini' : 'quant');
        }
      }
    } catch {
      // ignore error
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSendQuestion = async (promptText?: string) => {
    const q = (promptText ?? question).trim();
    if (!q || isAsking) return;

    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    if (!promptText) setQuestion('');
    setIsAsking(true);

    try {
      const res = await fetch('/api/ai-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'chat', stock, question: q, lang }),
      });
      if (!res.ok) {
        setMessages((prev) => [...prev, { role: 'assistant', text: t.ai.unableReply }]);
        return;
      }
      const data = await res.json();
      if (data.provider) {
        setProvider(String(data.provider).startsWith('gemini') ? 'gemini' : 'quant');
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.reply || t.ai.unableReply },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: t.ai.connInterrupted }]);
    } finally {
      setIsAsking(false);
    }
  };

  const sentimentColor =
    insight.sentiment === 'Bullish'
      ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60'
      : insight.sentiment === 'Bearish'
        ? 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/60'
        : 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60';

  const sentimentBarColor =
    insight.sentiment === 'Bullish'
      ? 'bg-emerald-500'
      : insight.sentiment === 'Bearish'
        ? 'bg-rose-500'
        : 'bg-amber-500';

  return (
    <div className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80 rounded-xl flex flex-col h-full overflow-hidden transition-colors shadow-xs dark:shadow-none">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shrink-0">
            <Cpu className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {t.ai.title}
            </div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
              {provider === 'gemini' ? t.ai.geminiProvider : t.ai.quantProvider}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefreshAnalysis}
          disabled={isRefreshing}
          title={t.ai.refreshTitle}
          className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Sentiment Strip */}
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800/70 bg-zinc-50/70 dark:bg-zinc-900/40 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            {t.ai.sentimentPosture}
          </span>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${sentimentColor}`}>
              {translateSentiment(insight.sentiment, lang)}
            </span>
            <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
              {insight.sentimentScore}/100
            </span>
          </div>
        </div>
        <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${sentimentBarColor}`}
            style={{ width: `${Math.min(100, Math.max(0, insight.sentimentScore))}%` }}
          />
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="px-4 pt-3">
        <div className="grid grid-cols-3 gap-1 bg-zinc-100 dark:bg-zinc-900 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800/70">
          <button
            type="button"
            onClick={() => setTab('thesis')}
            className={`py-1 px-2 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
              tab === 'thesis'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {t.ai.tabThesis}
          </button>
          <button
            type="button"
            onClick={() => setTab('targets')}
            className={`py-1 px-2 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
              tab === 'targets'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {t.ai.tabTargets}
          </button>
          <button
            type="button"
            onClick={() => setTab('copilot')}
            className={`py-1 px-2 rounded-md text-[11px] font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-1 ${
              tab === 'copilot'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {!isPro && <Lock className="w-2.5 h-2.5 text-amber-500" />}
            <span>{t.ai.tabCopilot}</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 overflow-y-auto flex flex-col">
        {tab === 'thesis' && (
          <div className="space-y-4 text-xs">
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                {t.ai.execSummary}
              </h4>
              <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {insight.summary}
              </p>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.ai.growthCatalysts}
              </h4>
              <ul className="space-y-1.5">
                {insight.catalysts.map((c, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-zinc-700 dark:text-zinc-300 leading-relaxed"
                  >
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-emerald-500 shrink-0" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                {t.ai.downsideRisks}
              </h4>
              <ul className="space-y-1.5">
                {insight.risks.map((r, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-zinc-700 dark:text-zinc-300 leading-relaxed"
                  >
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-rose-500 shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === 'targets' && (
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t.ai.target12m}</span>
              </div>
              <span className="font-mono text-sm font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatAssetPrice(insight.technicalLevels.targetPrice, stock)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">
                  {t.ai.support}
                </div>
                <div className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                  {formatAssetPrice(insight.technicalLevels.support, stock)}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">
                  {t.ai.resistance}
                </div>
                <div className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                  {formatAssetPrice(insight.technicalLevels.resistance, stock)}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                {t.ai.confidence}
              </span>
              <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {insight.sentimentScore}%
              </span>
            </div>
          </div>
        )}

        {tab === 'copilot' && !isPro && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4 space-y-3 min-h-[260px]">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div className="space-y-1 max-w-[240px]">
              <h4 className="text-xs font-semibold text-zinc-900 dark:text-white">
                {isTr ? 'AI Copilot — Pro Trader Özelliği' : 'AI Copilot — Pro Trader Feature'}
              </h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {isTr
                  ? `${stock.symbol} hakkında canlı soru-cevap ve derin yapay zeka yorumu için Pro Trader 30 günlük ücretsiz demoyu aktifleştirin.`
                  : `Activate the free 30-day Pro Trader demo to unlock live interactive AI Copilot Q&A for ${stock.symbol}.`}
              </p>
            </div>
            {onRequirePro && (
              <button
                type="button"
                onClick={onRequirePro}
                className="px-3.5 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:opacity-90 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isTr ? 'Pro Trader\'a Geç' : 'Upgrade to Pro Trader'}</span>
              </button>
            )}
          </div>
        )}

        {tab === 'copilot' && isPro && (
          <div className="flex flex-col flex-1 min-h-[260px]">
            {/* Suggested Quick Prompts */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {[t.ai.prompt1, t.ai.prompt2, t.ai.prompt3].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleSendQuestion(p)}
                  disabled={isAsking}
                  className="px-2 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[11px] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Chat History */}
            <div className="flex-1 space-y-2.5 overflow-y-auto pr-1 mb-3 max-h-56">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 mb-0.5 px-1">
                    {m.role === 'user' ? t.ai.you : t.ai.agent}
                  </span>
                  <div
                    className={`max-w-[92%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                        : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}

              {isAsking && (
                <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 px-1">
                  {t.ai.synthesizing}
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendQuestion();
              }}
              className="flex items-center gap-1.5 mt-auto"
            >
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={`${t.ai.askPlaceholder} ${stock.symbol}...`}
                className="flex-1 h-8 px-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
              />
              <button
                type="submit"
                disabled={!question.trim() || isAsking}
                className="h-8 px-2.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
