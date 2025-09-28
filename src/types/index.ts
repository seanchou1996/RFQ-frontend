/** Connection status used across UI */
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

/** Single P2P offer (normalized) */
export type P2POffer = {
  id: string;
  exchangeId: string;              // 'binance' | 'okx' | ...
  type: 'BUY' | 'SELL';
  price: number;
  availableAmount: number;
  minAmount?: number;
  maxAmount?: number;
  merchantName?: string;
  /** 0..1 (as some sources return finish rate) */
  merchantRating?: number;
  /** 0..100 (UI trust badge); 若後端未提供，前端會由 merchantRating*100 推估 */
  merchantTrust?: number;
  paymentMethods?: string[];
};

/** Aggregated order book snapshot for a pair */
export type AggregatedOrderBook = {
  timestamp: number;
  pair: string;                    // e.g. 'VND/USDT'
  bids: P2POffer[];
  asks: P2POffer[];
  bestBid?: P2POffer;
  bestAsk?: P2POffer;
  spread: { absolute: number; percentage: number };
  totalVolume: { bids: number; asks: number };
};

/** Generic API envelope used by /api/orderbook 等 */
export type ApiSuccess<T> = { success: true; data: T; timestamp?: number };
export type ApiError   = { success: false; error: string };
export type ApiResponse<T> = ApiSuccess<T> | ApiError;

/** WS: orderbook update frame（保持與前端 useWebSocket 相容） */
export type OrderBookUpdate = {
  type: 'orderbook';
  data: AggregatedOrderBook;
  timestamp?: number;
};

/** WS: best price quick update（輕量訊息，用於 Cockpit 小卡） */
export type BestPriceUpdate = {
  type: 'bestprice';
  bid: number;
  ask: number;
  spread: number;                  // ask - bid
  timestamp?: number;
};

/** 其他常見 WS 事件（可擴充，不影響既有邏輯） */
export type SubscriptionConfirmed = {
  type: 'subscription_confirmed';
  channels: string[];
};
export type WsError = { type: 'error'; message: string };

/** 統一的 WS inbound 事件聯集（前端 switch-case 可完整覆蓋） */
export type WSInboundEvent =
  | OrderBookUpdate
  | BestPriceUpdate
  | SubscriptionConfirmed
  | WsError;
