import { NextRequest, NextResponse } from 'next/server';
import { StockData } from '@/data/stocks';
import { formatAssetPrice, getPriceDecimals } from '@/data/marketCatalog';
import { Language, translateSentiment } from '@/lib/i18n';

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface InsightRequestBody {
  mode: 'analysis' | 'analyze' | 'chat';
  stock: StockData;
  question?: string;
  history?: ChatTurn[];
  headlines?: string[];
  lang?: Language;
}

function computeRsi14(prices: number[]): number | null {
  if (prices.length < 5) return null;
  let gains = 0;
  let losses = 0;
  const start = Math.max(1, prices.length - 14);
  for (let i = start; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff > 0) gains += diff;
    else losses += Math.abs(diff);
  }
  const count = prices.length - start;
  const avgGain = gains / count;
  const avgLoss = losses / count;
  if (avgLoss === 0) return avgGain === 0 ? 50 : 82;
  const rs = avgGain / avgLoss;
  return Math.round(100 - 100 / (1 + rs));
}

function buildQuantitativeAnalysis(stock: StockData, lang: Language) {
  const { price, open, high, low, week52High, week52Low, changePercent, symbol, name } = stock;
  const dec = getPriceDecimals(stock, price);
  const f = (v: number) => formatAssetPrice(v, stock);
  const range52 = Math.max(week52High - week52Low, Math.pow(10, -dec));
  const posIn52W = Math.round(((price - week52Low) / range52) * 100);
  const latestPoints = stock.history['1D'] || [];
  const lastMa20 = latestPoints[latestPoints.length - 1]?.ma20 ?? price;
  const rsi14 = computeRsi14(latestPoints.map((p) => p.price));
  const aboveSma = price >= lastMa20;

  const rsiAdjust = rsi14 !== null ? (rsi14 >= 60 ? 5 : rsi14 <= 40 ? -5 : 0) : 0;
  let score = 55 + Math.round(changePercent * 3.5) + (aboveSma ? 8 : -6) + rsiAdjust;
  score = Math.min(94, Math.max(22, score));
  const sentiment: 'Bullish' | 'Bearish' | 'Neutral' =
    score >= 64 ? 'Bullish' : score <= 42 ? 'Bearish' : 'Neutral';

  const support = Number(Math.min(low, price * 0.965).toFixed(dec));
  const resistance = Number(Math.max(high, price * 1.035).toFixed(dec));
  const targetPrice = Number(
    (price * (sentiment === 'Bullish' ? 1.14 : sentiment === 'Neutral' ? 1.06 : 0.95)).toFixed(dec)
  );

  if (lang === 'tr') {
    return {
      sentiment,
      sentimentScore: score,
      summary: `${name} (${symbol}) şu anda ${f(price)} fiyatından (açılışa göre ${
        changePercent >= 0 ? '+' : ''
      }${changePercent.toFixed(2)}%, açılış ${f(open)}) işlem görüyor. Fiyat, 52 haftalık aralığının (${f(
        week52Low
      )} – ${f(week52High)}) %${posIn52W} diliminde ve 20 periyotluk hareketli ortalamasının (${f(
        lastMa20
      )}) ${aboveSma ? 'üzerinde' : 'altında'} seyrediyor.`,
      catalysts: [
        `SMA-20 (${f(lastMa20)}) seviyesine göre ${
          aboveSma ? 'pozitif trend eğilimi' : 'ortalamaya dönüş potansiyeli'
        }.`,
        `Gün içi işlem hacmi ${stock.volume} seviyesinde; aktif fiyat bandı ${f(low)} – ${f(high)}.`,
        `Teknik direnç bölgesi olan ${f(resistance)} üzeri kapanış momentum teyidi sağlayabilir.`,
      ],
      risks: [
        `Fiyatın ${f(support)} acil destek seviyesinin altına kırılması teknik görünümü zayıflatabilir.`,
        'Geniş piyasa çarpan daralması ve makroekonomik faiz oynaklığı riski.',
      ],
      technicalLevels: {
        support,
        resistance,
        targetPrice,
      },
    };
  }

  return {
    sentiment,
    sentimentScore: score,
    summary: `${name} (${symbol}) is trading at ${f(price)} (${
      changePercent >= 0 ? '+' : ''
    }${changePercent.toFixed(2)}% vs open ${f(open)}). Price sits in the ${posIn52W}th percentile of its 52-week range (${f(
      week52Low
    )} – ${f(week52High)}), trading ${aboveSma ? 'above' : 'below'} its 20-period moving average (${f(lastMa20)}).`,
    catalysts: [
      `${aboveSma ? 'Positive' : 'Mean-reversion'} technical setup relative to SMA-20 (${f(lastMa20)}).`,
      `Intraday trading volume at ${stock.volume} with active spread ${f(low)} – ${f(high)}.`,
      ...(stock.aiInsight?.catalysts?.slice(0, 1) || []),
    ],
    risks: [
      `Key downside invalidation if price breaks immediate support at ${f(support)}.`,
      ...(stock.aiInsight?.risks?.slice(0, 1) || ['Broader market multiple compression and rate volatility.']),
    ],
    technicalLevels: {
      support,
      resistance,
      targetPrice,
    },
  };
}

function buildQuantitativeChatReply(stock: StockData, question: string, lang: Language): string {
  const q = question.toLowerCase();
  const analysis = buildQuantitativeAnalysis(stock, lang);
  const upside = (((analysis.technicalLevels.targetPrice - stock.price) / stock.price) * 100).toFixed(1);

  const asksRisk =
    q.includes('risk') ||
    q.includes('downside') ||
    q.includes('danger') ||
    q.includes('düşüş') ||
    q.includes('destek') ||
    q.includes('tehlike');

  const asksTarget =
    q.includes('target') ||
    q.includes('price') ||
    q.includes('buy') ||
    q.includes('upside') ||
    q.includes('hedef') ||
    q.includes('fiyat') ||
    q.includes('direnç') ||
    q.includes('al');

  const asksValuation =
    q.includes('valuation') ||
    q.includes('pe') ||
    q.includes('expensive') ||
    q.includes('cheap') ||
    q.includes('değerleme') ||
    q.includes('f/k') ||
    q.includes('pahalı') ||
    q.includes('ucuz');

  const f = (v: number) => formatAssetPrice(v, stock);

  if (lang === 'tr') {
    const trSentiment = translateSentiment(analysis.sentiment, 'tr');
    if (asksRisk) {
      return `${f(stock.price)} seviyesindeki ${stock.symbol} için temel teknik risk, ${f(
        analysis.technicalLevels.support
      )} desteğinin altına sarkmadır. Öne çıkan risk notu: ${analysis.risks.join(' ')}`;
    }
    if (asksTarget) {
      return `${stock.symbol} için canlı kantitatif 12 aylık hedef fiyat ${f(
        analysis.technicalLevels.targetPrice
      )} (güncel ${f(stock.price)} fiyatına göre ${Number(upside) >= 0 ? '+' : ''}%${upside}) olup, ilk kırılım direnci ${f(
        analysis.technicalLevels.resistance
      )} seviyesindedir.`;
    }
    if (asksValuation) {
      const pctFromHigh =
        stock.week52High > 0 ? (((stock.week52High - stock.price) / stock.week52High) * 100).toFixed(1) : '0.0';
      return `${stock.symbol}, 52 haftalık zirvesinin (${f(stock.week52High)}) %${pctFromHigh} altında, ${
        stock.peRatio || 'N/A'
      } F/K oranı ve ${stock.marketCap} piyasa değeriyle işlem görüyor. Duygu durumu: ${trSentiment} (${analysis.sentimentScore}/100).`;
    }
    return `${stock.symbol} (${stock.name}) güncel fiyatı ${f(stock.price)} (${
      stock.changePercent >= 0 ? '+' : ''
    }%${stock.changePercent.toFixed(2)}). Kantitatif görünüm: ${trSentiment} (%${analysis.sentimentScore} güven). ${analysis.summary}`;
  }

  if (asksRisk) {
    return `For ${stock.symbol} at ${f(stock.price)}, primary technical risk is a break below immediate support at ${f(
      analysis.technicalLevels.support
    )}. Fundamentals note: ${analysis.risks.join(' ')}`;
  }

  if (asksTarget) {
    return `Live quantitative target for ${stock.symbol} is ${f(
      analysis.technicalLevels.targetPrice
    )} (${Number(upside) >= 0 ? '+' : ''}${upside}% vs current ${f(
      stock.price
    )}), with immediate breakout resistance at ${f(analysis.technicalLevels.resistance)}.`;
  }

  if (asksValuation) {
    const pctFromHigh = stock.week52High > 0 ? (((stock.week52High - stock.price) / stock.week52High) * 100).toFixed(1) : '0.0';
    return `${stock.symbol} trades ${pctFromHigh}% off its 52-week high (${f(
      stock.week52High
    )}) with a P/E of ${stock.peRatio || 'N/A'} and market cap ${stock.marketCap}. Sentiment posture is ${analysis.sentiment} (${analysis.sentimentScore}/100).`;
  }

  return `${stock.symbol} (${stock.name}) is currently ${f(stock.price)} (${
    stock.changePercent >= 0 ? '+' : ''
  }${stock.changePercent.toFixed(2)}%). Quantitative posture: ${analysis.sentiment} (${analysis.sentimentScore}% confidence). ${analysis.summary}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as InsightRequestBody;
    const { mode, stock, question = '', history = [], headlines = [], lang = 'en' } = body;
    const resolvedLang: Language = lang === 'tr' ? 'tr' : 'en';

    if (!stock || !stock.symbol) {
      return NextResponse.json({ error: 'Missing stock payload' }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const isAnalysisMode = mode === 'analysis' || mode === 'analyze';

    if (geminiKey) {
      const latestPoints = stock.history?.['1D'] || [];
      const rsi14 = computeRsi14(latestPoints.map((p) => p.price));
      const lastMa20 = latestPoints[latestPoints.length - 1]?.ma20;
      const contextLines = [
        `Asset: ${stock.name} (${stock.symbol}), Sector: ${stock.sector}, Exchange: ${stock.exchange || 'Global'}`,
        `Live Price: ${formatAssetPrice(stock.price, stock)}, Session Change: ${stock.changePercent}%, Open: ${formatAssetPrice(stock.open, stock)}, Day Range: ${formatAssetPrice(stock.low, stock)} - ${formatAssetPrice(stock.high, stock)}`,
        `52-Week Range: ${formatAssetPrice(stock.week52Low, stock)} - ${formatAssetPrice(stock.week52High, stock)}, Volume: ${stock.volume}, P/E: ${stock.peRatio || 'N/A'}`,
        lastMa20 ? `SMA-20: ${formatAssetPrice(lastMa20, stock)}${rsi14 !== null ? `, RSI-14: ${rsi14}` : ''}` : '',
        headlines.length > 0 ? `Recent Headlines: ${headlines.slice(0, 4).join(' | ')}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const languageInstruction =
        resolvedLang === 'tr'
          ? 'Her zaman doğal, akıcı, samimi ama profesyonel bir Türkçe ile konuş. Robotik kalıplardan ve her mesajda aynı cümleyi tekrarlamaktan kesinlikle kaçın.'
          : 'Always respond in natural, conversational, sharp financial English. Never sound robotic or repeat canned templates.';

      const systemInstructionText = isAnalysisMode
        ? `You are a senior institutional financial analyst for PulseTrade. ${languageInstruction} Keep the JSON "sentiment" field strictly one of "Bullish" | "Bearish" | "Neutral".`
        : `Sen PulseTrade AI Copilot asistanısın — deneyimli, samimi ve anlaşılır konuşan bir piyasa analisti gibi sohbet edersin. ${languageInstruction}
Kurallar:
- Kullanıcının selamlaşma, takip sorusu veya genel sohbet mesajlarına doğal bir insan gibi karşılık ver; her seferinde robot gibi fiyat özeti yapıştırma.
- Kullanıcı analiz, risk, hedef fiyat, strateji veya teknik görünüm sorduğunda aşağıdaki canlı piyasa verilerini (fiyat, değişim, RSI, SMA-20, 52H aralık) doğal cümlelerin içine yedirerek net ve faydalı cevaplar ver.
- Yanıtların okunaklı, öz ve doğrudan soruya yönelik olsun (genelde 2-5 cümle veya kısa maddeler; kullanıcı detay isterse genişlet).
- Asla bir önceki mesajını kelimesi kelimesine tekrarlama.

Güncel Seçili Varlık Verileri (Canlı):
${contextLines}`;

      const analysisPrompt = `Given the live market data below, return ONLY valid JSON matching this exact schema:
{"sentiment":"Bullish"|"Bearish"|"Neutral","sentimentScore":number(0-100),"summary":string(max 50 words),"catalysts":[string,string,string],"risks":[string,string],"technicalLevels":{"support":number,"resistance":number,"targetPrice":number}}

Live Market Data:
${contextLines}`;

      const recentHistory = Array.isArray(history)
        ? history
            .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0)
            .slice(-10)
            .map((m) => ({
              role: m.role === 'user' ? 'user' : 'model',
              parts: [{ text: m.text.trim() }],
            }))
        : [];

      const chatContents = [
        ...recentHistory,
        { role: 'user', parts: [{ text: question.trim() || (resolvedLang === 'tr' ? 'Merhaba' : 'Hello') }] },
      ];

      const geminiModels = [
        'gemini-3-flash-preview',
        'gemini-3.1-flash-lite-preview',
        'gemini-flash-latest',
      ];

      for (const modelName of geminiModels) {
        try {
          const geminiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': geminiKey,
              },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemInstructionText }] },
                contents: isAnalysisMode
                  ? [{ role: 'user', parts: [{ text: analysisPrompt }] }]
                  : chatContents,
                generationConfig: {
                  temperature: isAnalysisMode ? 0.35 : 0.72,
                  maxOutputTokens: isAnalysisMode ? 700 : 1024,
                  thinkingConfig: { thinkingBudget: 0 },
                  ...(isAnalysisMode ? { responseMimeType: 'application/json' } : {}),
                },
              }),
            }
          );

          if (!geminiRes.ok) continue;

          const geminiJson = await geminiRes.json();
          const rawText: string =
            geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';

          if (mode === 'chat' && rawText) {
            return NextResponse.json({
              reply: rawText,
              provider: `gemini:${modelName}`,
            });
          }

          if (isAnalysisMode && rawText) {
            const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
            const parsed = JSON.parse(cleaned);
            return NextResponse.json({
              insight: parsed,
              provider: `gemini:${modelName}`,
            });
          }
        } catch (err) {
          console.error(`Gemini API error (${modelName}), trying next model:`, err);
        }
      }
    }

    // Fallback quantitative engine driven by live Yahoo/Finnhub numbers
    if (mode === 'chat') {
      return NextResponse.json({
        reply: buildQuantitativeChatReply(stock, question, resolvedLang),
        provider: 'live-quant-engine',
      });
    }

    return NextResponse.json({
      insight: buildQuantitativeAnalysis(stock, resolvedLang),
      provider: 'live-quant-engine',
    });
  } catch (error) {
    console.error('AI insight route error:', error);
    return NextResponse.json({ error: 'Failed to generate insight' }, { status: 500 });
  }
}
