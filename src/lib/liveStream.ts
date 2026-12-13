export interface LiveTick {
  symbol: string;
  price: number;
  timestamp: number;
}

const BITSTAMP_CHANNEL_TO_SYMBOL: Record<string, string> = {
  live_trades_btcusd: 'BTC',
  live_trades_ethusd: 'ETH',
  live_trades_solusd: 'SOL',
  live_trades_xrpusd: 'XRP',
  live_trades_adausd: 'ADA',
  live_trades_dogeusd: 'DOGE',
  live_trades_avaxusd: 'AVAX',
  live_trades_linkusd: 'LINK',
  live_trades_dotusd: 'DOT',
  live_trades_ltcusd: 'LTC',
  live_trades_eurusd: 'EURUSD',
  live_trades_gbpusd: 'GBPUSD',
};

const CHANNELS = Object.keys(BITSTAMP_CHANNEL_TO_SYMBOL);

/**
 * Connects directly from the browser to Bitstamp's public v2 WebSocket (no API key required)
 * and batches incoming real-time trade ticks every 350ms for smooth 60fps UI updates.
 */
export function connectLiveMarketStream(
  onTicks: (ticks: LiveTick[]) => void,
  onStatusChange?: (connected: boolean) => void
): () => void {
  if (typeof window === 'undefined' || typeof WebSocket === 'undefined') {
    return () => {};
  }

  let ws: WebSocket | null = null;
  let closedByCaller = false;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let flushTimer: ReturnType<typeof setInterval> | null = null;
  let retryDelayMs = 1500;

  const pendingTicks = new Map<string, LiveTick>();

  const flush = () => {
    if (pendingTicks.size === 0) return;
    const batch = Array.from(pendingTicks.values());
    pendingTicks.clear();
    onTicks(batch);
  };

  flushTimer = setInterval(flush, 350);

  const connect = () => {
    if (closedByCaller) return;
    try {
      ws = new WebSocket('wss://ws.bitstamp.net');

      ws.onopen = () => {
        retryDelayMs = 1500;
        onStatusChange?.(true);
        for (const channel of CHANNELS) {
          ws?.send(
            JSON.stringify({
              event: 'bts:subscribe',
              data: { channel },
            })
          );
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data));
          if (msg?.event !== 'trade' || !msg?.channel || !msg?.data) return;
          const symbol = BITSTAMP_CHANNEL_TO_SYMBOL[msg.channel];
          const price = Number(msg.data.price ?? msg.data.price_str);
          if (!symbol || !Number.isFinite(price) || price <= 0) return;

          pendingTicks.set(symbol, {
            symbol,
            price,
            timestamp: Date.now(),
          });
        } catch {
          // Ignore non-trade protocol frames
        }
      };

      ws.onerror = () => {
        onStatusChange?.(false);
      };

      ws.onclose = () => {
        onStatusChange?.(false);
        if (!closedByCaller) {
          reconnectTimer = setTimeout(() => {
            retryDelayMs = Math.min(15000, retryDelayMs * 1.5);
            connect();
          }, retryDelayMs);
        }
      };
    } catch {
      onStatusChange?.(false);
    }
  };

  connect();

  return () => {
    closedByCaller = true;
    onStatusChange?.(false);
    if (flushTimer) clearInterval(flushTimer);
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      ws.close();
    }
  };
}
