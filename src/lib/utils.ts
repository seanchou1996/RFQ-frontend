export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export function formatPrice(v: number, c: string='VND'){
  return Number.isFinite(v) ? v.toLocaleString('vi-VN') + (c?` ${c}`:'') : '--';
}
export function formatAmount(v: number){
  return Number.isFinite(v) ? v.toLocaleString('vi-VN') : '--';
}
export function formatPercentage(v: number){
  return Number.isFinite(v) ? (v*100).toFixed(2)+'%' : '--';
}

/** color badge for trust score */
export function trustColor(t?: number){
  if(t==null) return 'bg-gray-700 text-gray-300';
  if(t>=80) return 'bg-green-900/30 text-green-300 border-green-700';
  if(t>=50) return 'bg-yellow-900/30 text-yellow-300 border-yellow-700';
  return 'bg-red-900/30 text-red-300 border-red-700';
}

/** the one ConnectionIndicator.tsx imports */
export function getConnectionStatusColor(status: ConnectionStatus){
  switch(status){
    case 'connected': return 'bg-green-500';
    case 'connecting': return 'bg-yellow-500';
    case 'error': return 'bg-red-500';
    default: return 'bg-gray-500';
  }
}
