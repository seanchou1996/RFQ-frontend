'use client';

import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export default function TestPage() {
  const [status, setStatus] = useState('connecting');
  const [data, setData] = useState(null);

  useEffect(() => {
    console.log('🔧 Starting WebSocket test...');
    
    const socket = io('http://localhost:7892', {
      transports: ['websocket', 'polling'],
      timeout: 20000,
    });

    socket.on('connect', () => {
      console.log('✅ Test WebSocket connected');
      setStatus('connected');
      
      // Subscribe to channels
      socket.emit('subscribe', { channels: ['orderbook:VND/USDT'] });
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ Test WebSocket disconnected:', reason);
      setStatus('disconnected');
    });

    socket.on('orderbook:snapshot', (data) => {
      console.log('📊 Test received snapshot:', data);
      setData(data);
    });

    socket.on('subscription_confirmed', (data) => {
      console.log('✅ Test subscriptions confirmed:', data);
    });

    return () => {
      console.log('🧹 Test cleanup');
      socket.disconnect();
    };
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">WebSocket Connection Test</h1>
      <p className="mb-4">Status: <span className="font-mono">{status}</span></p>
      {data && (
        <div className="bg-gray-800 p-4 rounded">
          <pre className="text-sm overflow-auto">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}