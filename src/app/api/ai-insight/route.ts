import { NextRequest, NextResponse } from 'next/server';
import { StockData } from '@/data/stocks';

interface InsightRequestBody {
  mode: 'analysis' | 'chat';
  stock: StockData;
  question?: string;
  headlines?: string[];
}

function buildQuantitativeAnalysis(stock: StockData) {
  const { price, open, high, low, week52High, week52Low, changePercent, symbol, name } = stock;
  const range52 = Math.max(week52High - week52Low, 0.01);
  const posIn52W = Math.round(((price - week52Low) / range52) * 100);
  const latestPoints = stock.history['1D'] || [];
  const lastMa20 = latestPoints[latestPoints.length - 1]?.ma20 ?? price;
  const aboveSma = price >= lastMa20;

  let score = 55 + Math.round(changePercent * 3.5) + (aboveSma ? 8 : -6);
  score = Math.min(94, Math.max(22, score));
  const sentiment: 'Bullish' | 'Bearish' | 'Neutral' =
    score >= 64 ? 'Bullish' : score <= 42 ? 'Bearish' : 'Neutral';

  const support = Number(Math.min(low, price * 0.965).toFixed(2));
  const resistance = Number(Math.max(high, price * 1.035).toFixed(2));
  const targetPrice = Number((price * (sentiment === 'Bullish' ? 1.14 : sentiment === 'Neutral' ? 1.06 : 0.95)).toFixed(2));

  return {
    sentiment,
    sentimentScore: score,
    summary: `${name} (${symbol}) is trading at $${price.toFixed(2)} (${
      changePercent >= 0 ? '+' : ''
    }${changePercent.toFixed(2)}% vs open $${open.toFixed(2)}). Price sits in the ${posIn52W}th percentile of its 52-week range ($${week52Low.toFixed(
      2
    )} – $${week52High.toFixed(2)}), trading ${aboveSma ? 'above' : 'below'} its 20-period moving average ($${lastMa20.toFixed(2)}).`,
    catalysts: [
      `${aboveSma ? 'Positive' : 'Mean-reversion'} technical setup relative to SMA-20 ($${lastMa20.toFixed(2)}).`,
      `Intraday trading volume at ${stock.volume} with active spread $${low.toFixed(2)} – $${high.toFixed(2)}.`,
      ...(stock.aiInsight?.catalysts?.slice(0, 1) || []),
    ],
    risks: [
      `Key downside invalidation if price breaks immediate support at $${support.toFixed(2)}.`,
      ...(stock.aiInsight?.risks?.slice(0, 1) || ['Broader market multiple compression and rate volatility.']),
    ],
    technicalLevels: {
      support,
      resistance,
      targetPrice,
    },
  };
}

function buildQuantitativeChatReply(stock: StockData, question: string): string {
  const q = question.toLowerCase();
  const analysis = buildQuantitativeAnalysis(stock);
  const upside = (((analysis.technicalLevels.targetPrice - stock.price) / stock.price) * 100).toFixed(1);

  if (q.includes('risk') || q.includes('downside') || q.includes('danger')) {
    return `For ${stock.symbol} at $${stock.price.toFixed(2)}, primary technical risk is a break below immediate support at $${analysis.technicalLevels.support.toFixed(
      2
    )}. Fundamentals note: ${analysis.risks.join(' ')}`;
  }

  if (q.includes('target') || q.includes('price') || q.includes('buy') || q.includes('upside')) {
    return `Live quantitative target for ${stock.symbol} is $${analysis.technicalLevels.targetPrice.toFixed(
      2
    )} (${Number(upside) >= 0 ? '+' : ''}${upside}% vs current $${stock.price.toFixed(
      2
    )}), with immediate breakout resistance at $${analysis.technicalLevels.resistance.toFixed(2)}.`;
  }

  if (q.includes('valuation') || q.includes('pe') || q.includes('expensive') || q.includes('cheap')) {
    const pctFromHigh = stock.week52High > 0 ? (((stock.week52High - stock.price) / stock.week52High) * 100).toFixed(1) : '0.0';
    return `${stock.symbol} trades ${pctFromHigh}% off its 52-week high ($${stock.week52High.toFixed(
      2
    )}) with a P/E of ${stock.peRatio || 'N/A'} and market cap ${stock.marketCap}. Sentiment posture is ${analysis.sentiment} (${analysis.sentimentScore}/100).`;
  }

  return `${stock.symbol} (${stock.name}) is currently $${stock.price.toFixed(2)} (${
    stock.changePercent >= 0 ? '+' : ''
  }${stock.changePercent.toFixed(2)}%). Quantitative posture: ${analysis.sentiment} (${analysis.sentimentScore}% confidence). ${analysis.summary}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as InsightRequestBody;
    const { mode, stock, question = '', headlines = [] } = body;

    if (!stock || !stock.symbol) {
      return NextResponse.json({ error: 'Missing stock payload' }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey) {
      const contextLines = [
        `Asset: ${stock.name} (${stock.symbol}), Sector: ${stock.sector}`,
        `Live Price: $${stock.price}, Session Change: ${stock.changePercent}%, Open: $${stock.open}, Day Range: $${stock.low}-$${stock.high}`,
        `52-Week Range: $${stock.week52Low}-$${stock.week52High}, Volume: ${stock.volume}, P/E: ${stock.peRatio || 'N/A'}`,
        headlines.length > 0 ? `Recent Headlines: ${headlines.slice(0, 4).join(' | ')}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const prompt =
        mode === 'analysis'
          ? `You are an institutional equity research analyst. Given the live market data below, return ONLY valid JSON (no markdown fences) matching this exact schema:
{"sentiment":"Bullish"|"Bearish"|"Neutral","sentimentScore":number(0-100),"summary":string(max 45 words),"catalysts":[string,string,string],"risks":[string,string],"technicalLevels":{"support":number,"resistance":number,"targetPrice":number}}

Live Market Data:
${contextLines}`
          : `You are an institutional financial research copilot. Answer the user's question concisely (max 70 words) using the live numbers provided. Do not give personalized financial advice disclaimers, just objective market synthesis.

Live Market Data:
${contextLines}

User Question: ${question}`;

      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 500,
              },
            }),
          }
        );

        if (geminiRes.ok) {
          const geminiJson = await geminiRes.json();
          const rawText: string =
            geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';

          if (mode === 'chat' && rawText) {
            return NextResponse.json({
              reply: rawText,
              provider: 'gemini-2.5-flash',
            });
          }

          if (mode === 'analysis' && rawText) {
            const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
            const parsed = JSON.parse(cleaned);
            return NextResponse.json({
              insight: parsed,
              provider: 'gemini-2.5-flash',
            });
          }
        }
      } catch (err) {
        console.error('Gemini API error, falling back to quantitative engine:', err);
      }
    }

    // Fallback quantitative engine driven by live Yahoo/Finnhub numbers
    if (mode === 'chat') {
      return NextResponse.json({
        reply: buildQuantitativeChatReply(stock, question),
        provider: 'live-quant-engine',
      });
    }

    return NextResponse.json({
      insight: buildQuantitativeAnalysis(stock),
      provider: 'live-quant-engine',
    });
  } catch (error) {
    console.error('AI insight route error:', error);
    return NextResponse.json({ error: 'Failed to generate insight' }, { status: 500 });
  }
}

