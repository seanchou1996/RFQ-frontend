'use client';

import { motion } from 'framer-motion';
import { formatPrice, formatPercentage } from '@/lib/utils';

interface SpreadIndicatorProps {
  spread: {
    absolute: number;
    percentage: number;
  };
}

export function SpreadIndicator({ spread }: SpreadIndicatorProps) {
  return (
    <motion.div
      className="mt-4 p-3 bg-gray-800/50 rounded-lg border border-gray-700"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-400">Spread</span>
        <div className="text-right">
          <div className="text-sm font-medium text-white">
            {formatPrice(spread.absolute)}
          </div>
          <div className="text-xs text-gray-400">
            ({formatPercentage(spread.percentage)})
          </div>
        </div>
      </div>
    </motion.div>
  );
}