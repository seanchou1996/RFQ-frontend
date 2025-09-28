'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { PriceTicker } from './PriceTicker';
import { OrderBookTable } from './OrderBookTable';
import { AggregatedOrderBook, ConnectionStatus } from '@/types';

// Robust API client with proper error handling
class APIClient {
  private baseURL: string;
  private retryCount: number = 3;
  private retryDelay: number = 1000;

  constructor() {
    // Multiple fallback URLs for reliability
    this.baseURL = typeof window !== 'undefined' 
      ? window.location.origin.replace('7891', '7892')
      : 'http://localhost:7892';
  }

  async fetchWithRetry(url: string, retries: number = this.retryCount): Promise<any> {
    try {
      console.log(`🌐 API Request: ${url}`);
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        cache: 'no-cache',
      });

      console.log(`📡 Response Status: ${response.status}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📊 API Response:', data);
      return data;
    } catch (error) {
      console.error(`❌ API Error (${this.retryCount - retries + 1}/${this.retryCount}):`, error);
      
      if (retries > 0) {
        console.log(`🔄 Retrying in ${this.retryDelay}ms...`);
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        return this.fetchWithRetry(url, retries - 1);
      }
      
      throw error;
    }
  }

  async getOrderBook(): Promise<any> {
    return this.fetchWithRetry(`${this.baseURL}/api/orderbook/VND-USDT`);
  }

  async healthCheck(): Promise<any> {
    return this.fetchWithRetry(`${this.baseURL}/api/health`);
  }
}

export default function TradingDashboard() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');
  const [orderBook, setOrderBook] = useState<AggregatedOrderBook | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [apiClient] = useState(() => new APIClient());
  const [isClient, setIsClient] = useState(false);

  // Ensure we're running on client side
  useEffect(() => {
    setIsClient(true);
    console.log('🚀 Trading Dashboard mounted on client');
  }, []);

  // Robust data fetching function
  const fetchOrderBookData = useCallback(async () => {
    if (!isClient) return;
    
    console.log('🔄 Fetching orderbook data...');
    setError(null);
    
    try {
      const result = await apiClient.getOrderBook();
      
      if (result && result.success && result.data) {
        console.log('✅ Successfully fetched orderbook data');
        setOrderBook(result.data);
        setLastUpdate(result.timestamp || Date.now());
        setConnectionStatus('connected');
        setError(null);
      } else {
        throw new Error(result?.error || 'Invalid API response');
      }
    } catch (error: any) {
      console.error('🚫 Failed to fetch orderbook data:', error);
      setConnectionStatus('error');
      setError(error.message);
    }
  }, [apiClient, isClient]);

  // Initialize data fetching and polling
  useEffect(() => {
    if (!isClient) return;

    console.log('🔧 Initializing data fetching...');
    
    // Fetch immediately
    fetchOrderBookData();
    
    // Set up polling every 30 seconds
    const interval = setInterval(() => {
      console.log('⏰ Polling for new data...');
      fetchOrderBookData();
    }, 30000);
    
    return () => {
      console.log('🧹 Cleaning up polling interval');
      clearInterval(interval);
    };
  }, [fetchOrderBookData, isClient]);

  // Show loading state until client-side hydration is complete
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
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent mb-4">
            VND/USDT P2P Aggregator
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-6">
            Real-time cryptocurrency P2P trading data aggregation platform
          </p>
          
          {/* Connection Status */}
          <div className="flex items-center justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' :
                connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
                connectionStatus === 'error' ? 'bg-red-500' :
                'bg-gray-500'
              }`}></div>
              <span className="text-sm text-gray-400">
                {connectionStatus === 'connected' ? 'Connected' :
                 connectionStatus === 'connecting' ? 'Connecting...' :
                 connectionStatus === 'error' ? 'Error' :
                 'Disconnected'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-400">Binance P2P</span>
            </div>
            {lastUpdate > 0 && (
              <div className="text-xs text-gray-500">
                Last update: {new Date(lastUpdate).toLocaleTimeString()}
              </div>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-3 bg-red-900/30 border border-red-700 rounded-lg max-w-md mx-auto">
              <p className="text-red-400 text-sm">Error: {error}</p>
              <button 
                onClick={fetchOrderBookData}
                className="mt-2 px-3 py-1 bg-red-700 hover:bg-red-600 rounded text-white text-xs"
              >
                Retry
              </button>
            </div>
          )}
        </motion.div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Price Ticker */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <PriceTicker 
              pair="VND/USDT" 
              orderBook={orderBook}
              connectionStatus={connectionStatus}
              lastUpdate={lastUpdate}
            />
          </motion.div>

          {/* Order Book */}
          {orderBook && orderBook.bids && orderBook.asks ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <OrderBookTable
                bids={orderBook.bids}
                asks={orderBook.asks}
                maxRows={15}
              />
            </motion.div>
          ) : connectionStatus === 'connected' ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-center py-12"
            >
              <div className="text-gray-400">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
                <p>Loading order book data...</p>
              </div>
            </motion.div>
          ) : null}
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p>
            © 2024 VND/USDT P2P Aggregator. Real-time data from Binance P2P API.
          </p>
          <p className="mt-2 text-xs">
            Status: {connectionStatus} | 
            {orderBook ? ` ${orderBook.bids?.length || 0} bids, ${orderBook.asks?.length || 0} asks` : ' No data'}
          </p>
        </footer>
      </div>
    </div>
  );
}