'use client';

import { motion } from 'framer-motion';
import { formatPrice } from '@/lib/utils';

interface PriceCardProps {
  label: string;
  price: number;
  currency?: string;
  type: 'buy' | 'sell';
  change?: number;
}

export function PriceCard({ label, price, currency = 'VND', type, change }: PriceCardProps) {
  const getBgColor = (type: 'buy' | 'sell') => {
    return type === 'buy' 
      ? 'bg-gradient-to-br from-green-900/20 to-green-800/10 border-green-800/30' 
      : 'bg-gradient-to-br from-red-900/20 to-red-800/10 border-red-800/30';
  };

  const getTextColor = (type: 'buy' | 'sell') => {
    return type === 'buy' ? 'text-green-400' : 'text-red-400';
  };

  return (
    <motion.div
      className={`p-4 rounded-lg border ${getBgColor(type)}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex flex-col">
        <span className="text-sm text-gray-400 mb-1">{label}</span>
        <motion.div
          className={`text-2xl font-bold ${getTextColor(type)}`}
          key={price}
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          {formatPrice(price, currency)}
        </motion.div>
        {change !== undefined && (
          <span className={`text-xs mt-1 ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {change >= 0 ? '+' : ''}{change.toFixed(2)}%
          </span>
        )}
      </div>
    </motion.div>
  );
}