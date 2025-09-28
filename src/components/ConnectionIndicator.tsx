'use client';

import { ConnectionStatus } from '@/types';
import { getConnectionStatusColor } from '@/lib/utils';
import { motion } from 'framer-motion';

interface ConnectionIndicatorProps {
  status: ConnectionStatus;
}

export function ConnectionIndicator({ status }: ConnectionIndicatorProps) {
  const getStatusText = (status: ConnectionStatus): string => {
    switch (status) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'disconnected':
        return 'Disconnected';
      case 'error':
        return 'Connection Error';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="flex items-center gap-2">
      <motion.div
        className={`w-2 h-2 rounded-full ${getConnectionStatusColor(status)}`}
        animate={status === 'connecting' ? { scale: [1, 1.2, 1] } : {}}
        transition={{ repeat: Infinity, duration: 1 }}
      />
      <span className="text-sm text-gray-400">
        {getStatusText(status)}
      </span>
    </div>
  );
}