'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import PriceTicker from './PriceTicker';
import { OrderBookTable } from './OrderBookTable';
import { AggregatedOrderBook, ConnectionStatus } from '@/types';

class APIClient {
  private baseURL: string;
  private retryCount = 3;
  private retryDelay = 1000;
  constructor() {
    this.baseURL = typeof window !== 'undefined'
      ? (process.env.NEXT_PUBLIC_API_URL || window.location.origin)
      : 'http://localhost:3000';
  }
  private async fetchWithRetry(url: string, retries = this.retryCount): Promise<any> {
    try {
      const r = await fetch(url, { headers: { 'Accept':'application/json' }, cache: 'no-cache' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (retries > 0) {
        await new Promise(res => setTimeout(res, this.retryDelay));
        return this.fetchWithRetry(url, retries - 1);
      }
      throw e;
    }
  }
  getOrderBook(){ return this.fetchWithRetry(`${this.baseURL}/api/orderbook`); }
}

export default function TradingDashboard() {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [ob, setOb] = useState<AggregatedOrderBook|null>(null);
  const [ts, setTs] = useState<number>(0);
  const [error, setError] = useState<string|null>(null);
  const [api] = useState(() => new APIClient());
  const [isClient, setIsClient] = useState(false);
  useEffect(()=>{ setIsClient(true); },[]);

  const load = useCallback(async ()=>{
    if(!isClient) return;
    setError(null);
    try{
      const res = await api.getOrderBook();
      if(!(res && res.success && res.data)) throw new Error(res?.error || 'Invalid API response');
      const data = res.data as AggregatedOrderBook;
      const enrich = (o:any)=>({
        ...o,
        merchantTrust: o.merchantTrust ?? (typeof o.merchantRating==='number'
          ? Math.max(0, Math.min(100, Math.round(o.merchantRating*100))) : undefined)
      });
      data.bids = (data.bids||[]).map(enrich);
      data.asks = (data.asks||[]).map(enrich);
      if(data.bestBid) data.bestBid = enrich(data.bestBid);
      if(data.bestAsk) data.bestAsk = enrich(data.bestAsk);
      setOb(data);
      setTs(res.timestamp || Date.now());
      setStatus('connected');
    }catch(e:any){
      setStatus('error'); setError(e.message);
    }
  },[api,isClient]);

  useEffect(()=>{
    if(!isClient) return;
    load();
    const t = setInterval(load, 30000);
    return ()=>clearInterval(t);
  },[load,isClient]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <motion.div initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} transition={{duration:0.6}} className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent mb-4">
            VND/USDT P2P Aggregator
          </h1>
          {error && <div className="mt-4 p-3 bg-red-900/30 border border-red-700 rounded-lg max-w-md mx-auto text-red-400 text-sm">Error: {error}</div>}
          <div className="text-gray-400 text-sm">Last update: {ts? new Date(ts).toLocaleTimeString(): '—'}</div>
        </motion.div>

        <div className="space-y-8">
          <PriceTicker pair="VND/USDT" orderBook={ob} connectionStatus={status} lastUpdate={ts} />
          {ob && <OrderBookTable bids={ob.bids} asks={ob.asks} maxRows={15} />}
        </div>
      </div>
    </div>
  );
}
