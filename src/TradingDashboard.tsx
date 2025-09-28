'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { PriceTicker } from './PriceTicker';
import { OrderBookTable } from './OrderBookTable';
import { AggregatedOrderBook, ConnectionStatus } from '@/types';

class APIClient {
  private baseURL: string;
  private retryCount: number = 3;
  private retryDelay: number = 1000;

  constructor() {
    this.baseURL = typeof window !== 'undefined'
      ? (process.env.NEXT_PUBLIC_API_URL || window.location.origin)
      : 'http://localhost:3000';
  }

  async fetchWithRetry(url: string, retries: number = this.retryCount): Promise<any> {
    try {
      const response = await fetch(url, { method: 'GET', headers: { 'Accept':'application/json','Content-Type':'application/json' }, cache: 'no-cache' });
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      return await response.json();
    } catch (error) {
      if (retries > 0) {
        await new Promise(r => setTimeout(r, this.retryDelay));
        return this.fetchWithRetry(url, retries - 1);
      }
      throw error;
    }
  }
  async getOrderBook(): Promise<any> { return this.fetchWithRetry(`${this.baseURL}/api/orderbook`); }
  async healthCheck(): Promise<any> { return this.fetchWithRetry(`${this.baseURL}/api/health`); }
}

export default function TradingDashboard() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');
  const [orderBook, setOrderBook] = useState<AggregatedOrderBook | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [apiClient] = useState(() => new APIClient());
  const [isClient, setIsClient] = useState(false);

  useEffect(() => { setIsClient(true); }, []);

  const fetchOrderBookData = useCallback(async () => {
    if (!isClient) return;
    setError(null);
    try {
      const result = await apiClient.getOrderBook();
      if (!(result && result.success && result.data)) throw new Error(result?.error || 'Invalid API response');
      const ob = result.data as AggregatedOrderBook;
      const enrich = (o:any)=>({
        ...o,
        merchantTrust: o.merchantTrust ?? (typeof o.merchantRating==='number'
          ? Math.max(0, Math.min(100, Math.round(o.merchantRating*100)))
          : undefined)
      });
      ob.bids = (ob.bids||[]).map(enrich);
      ob.asks = (ob.asks||[]).map(enrich);
      if (ob.bestBid) ob.bestBid = enrich(ob.bestBid);
      if (ob.bestAsk) ob.bestAsk = enrich(ob.bestAsk);
      setOrderBook(ob);
      setLastUpdate(result.timestamp || Date.now());
      setConnectionStatus('connected');
      setError(null);
    } catch (error:any) {
      setConnectionStatus('error');
      setError(error.message);
    }
  }, [apiClient, isClient]);

  useEffect(() => {
    if (!isClient) return;
    fetchOrderBookData();
    const interval = setInterval(fetchOrderBookData, 30000);
    return () => clearInterval(interval);
  }, [fetchOrderBookData, isClient]);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-400">Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent mb-4">VND/USDT P2P Aggregator</h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-6">Real-time cryptocurrency P2P trading data aggregation platform</p>
          <div className="flex items-center justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' :
                connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
                connectionStatus === 'error' ? 'bg-red-500' : 'bg-gray-500'
              }`}></div>
              <span className="text-sm text-gray-400">
                {connectionStatus === 'connected' ? 'Connected' :
                 connectionStatus === 'connecting' ? 'Connecting...' :
                 connectionStatus === 'error' ? 'Error' : 'Disconnected'}
              </span>
            </div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-blue-500 rounded-full"></div><span className="text-sm text-gray-400">Binance P2P</span></div>
            {lastUpdate > 0 && (<div className="text-xs text-gray-500">Last update: {new Date(lastUpdate).toLocaleTimeString()}</div>)}
          </div>
          {error && (<div className="mt-4 p-3 bg-red-900/30 border border-red-700 rounded-lg max-w-md mx-auto"><p className="text-red-400 text-sm">Error: {error}</p><button onClick={fetchOrderBookData} className="mt-2 px-3 py-1 bg-red-700 hover:bg-red-600 rounded text-white text-xs">Retry</button></div>)}
        </motion.div>

        <div className="space-y-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
            <PriceTicker pair="VND/USDT" orderBook={orderBook} connectionStatus={connectionStatus} lastUpdate={lastUpdate} />
          </motion.div>
          {orderBook && orderBook.bids && orderBook.asks ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
              <OrderBookTable bids={orderBook.bids} asks={orderBook.asks} maxRows={15} />
            </motion.div>
          ) : connectionStatus === 'connected' ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="text-center py-12">
              <div className="text-gray-400"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div><p>Loading order book data...</p></div>
            </motion.div>) : null}
        </div>

        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p>© 2024 VND/USDT P2P Aggregator. Real-time data from Binance P2P API.</p>
          <p className="mt-2 text-xs">Status: {connectionStatus} | {orderBook ? ` ${orderBook.bids?.length || 0} bids, ${orderBook.asks?.length || 0} asks` : ' No data'}</p>
        </footer>
      </div>
    </div>
  );
}
