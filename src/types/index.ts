export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export type P2POffer = {
  id: string;
  exchangeId: string;
  type: 'BUY' | 'SELL';
  price: number;
  availableAmount: number;
  minAmount?: number;
  maxAmount?: number;
  merchantName?: string;
  merchantRating?: number;     // 0..1 if present
  merchantTrust?: number;      // 0..100% optional
  paymentMethods?: string[];
};

export type AggregatedOrderBook = {
  timestamp: number;
  pair: string;                // 'VND/USDT'
  bids: P2POffer[];
  asks: P2POffer[];
  bestBid?: P2POffer;
  bestAsk?: P2POffer;
  spread: { absolute: number; percentage: number; };
  totalVolume: { bids: number; asks: number; };
};
