'use client';

import { P2POffer } from '@/types';
import { formatPrice, formatAmount } from '@/lib/utils';
import { motion } from 'framer-motion';

interface OrderBookTableProps {
  bids: P2POffer[];
  asks: P2POffer[];
  maxRows?: number;
}

export function OrderBookTable({ bids, asks, maxRows = 10 }: OrderBookTableProps) {
  const displayBids = bids.slice(0, maxRows);
  const displayAsks = asks.slice(0, maxRows);

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
      <h3 className="text-xl font-bold text-white mb-6">Order Book</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bids */}
        <div>
          <h4 className="text-green-400 font-semibold mb-3 text-center">
            Bids (Buy Orders)
          </h4>
          <div className="space-y-1">
            <div className="grid grid-cols-4 gap-2 text-xs text-gray-400 pb-2 border-b border-gray-700">
              <div>Price</div>
              <div>Amount</div>
              <div>Exchange</div>
              <div>Merchant</div>
            </div>
            {displayBids.map((bid, index) => (
              <motion.div
                key={bid.id}
                className="grid grid-cols-4 gap-2 text-xs py-1 hover:bg-gray-800/50 rounded"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="text-green-400 font-mono">
                  {formatPrice(bid.price)}
                </div>
                <div className="text-gray-300">
                  {formatAmount(bid.availableAmount)}
                </div>
                <div className="text-gray-400 capitalize">
                  {bid.exchangeId}
                </div>
                <div className="text-gray-400 truncate">
                  {bid.merchantName}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Asks */}
        <div>
          <h4 className="text-red-400 font-semibold mb-3 text-center">
            Asks (Sell Orders)
          </h4>
          <div className="space-y-1">
            <div className="grid grid-cols-4 gap-2 text-xs text-gray-400 pb-2 border-b border-gray-700">
              <div>Price</div>
              <div>Amount</div>
              <div>Exchange</div>
              <div>Merchant</div>
            </div>
            {displayAsks.map((ask, index) => (
              <motion.div
                key={ask.id}
                className="grid grid-cols-4 gap-2 text-xs py-1 hover:bg-gray-800/50 rounded"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="text-red-400 font-mono">
                  {formatPrice(ask.price)}
                </div>
                <div className="text-gray-300">
                  {formatAmount(ask.availableAmount)}
                </div>
                <div className="text-gray-400 capitalize">
                  {ask.exchangeId}
                </div>
                <div className="text-gray-400 truncate">
                  {ask.merchantName}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}