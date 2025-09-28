'use client';

import dynamic from 'next/dynamic';

// Dynamically import the main component with no SSR to avoid hydration issues
const TradingDashboard = dynamic(() => import('@/components/TradingDashboard'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
        <p className="text-gray-400">Loading P2P Aggregator...</p>
      </div>
    </div>
  ),
});

export default function HomePage() {
  return <TradingDashboard />;
}