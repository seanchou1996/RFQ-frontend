'use client';

import { ConnectionIndicator } from './ConnectionIndicator';
import { PriceCard } from './PriceCard';
import { SpreadIndicator } from './SpreadIndicator';
import { motion } from 'framer-motion';
import { AggregatedOrderBook, ConnectionStatus } from '@/types';

interface PriceTickerProps {
  pair: string;
  orderBook?: AggregatedOrderBook | null;
  connectionStatus: ConnectionStatus;
  lastUpdate: number;
}

export function PriceTicker({ pair, orderBook, connectionStatus, lastUpdate }: PriceTickerProps) {

  if (!orderBook) {
    return (
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">{pair}</h2>
            <ConnectionIndicator status={connectionStatus} />
          </div>
        </div>
        <div className="animate-pulse">
          <div className="grid grid-cols-2 gap-6 mb-4">
            <div className="h-24 bg-gray-800 rounded-lg"></div>
            <div className="h-24 bg-gray-800 rounded-lg"></div>
          </div>
          <div className="h-16 bg-gray-800 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="bg-gray-900 rounded-xl p-6 border border-gray-800"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-white">{pair}</h2>
          <ConnectionIndicator status={connectionStatus} />
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500">Last Update</div>
          <div className="text-sm text-gray-400">
            {new Date(lastUpdate).toLocaleTimeString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <PriceCard
          label="Best Bid"
          price={orderBook.bestBid?.price || 0}
          currency="VND"
          type="buy"
        />
        <PriceCard
          label="Best Ask"
          price={orderBook.bestAsk?.price || 0}
          currency="VND"
          type="sell"
        />
      </div>

      <SpreadIndicator spread={orderBook.spread} />

      <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
        <div className="text-center">
          <div className="text-gray-400">Total Bid Volume</div>
          <div className="text-green-400 font-semibold">
            {orderBook.totalVolume.bids.toFixed(2)} USDT
          </div>
        </div>
        <div className="text-center">
          <div className="text-gray-400">Total Ask Volume</div>
          <div className="text-red-400 font-semibold">
            {orderBook.totalVolume.asks.toFixed(2)} USDT
          </div>
        </div>
      </div>
    </motion.div>
  );
}