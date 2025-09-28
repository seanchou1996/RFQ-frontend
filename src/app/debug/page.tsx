'use client';

import { useEffect, useState } from 'react';

export default function DebugPage() {
  const [status, setStatus] = useState('starting');
  const [data, setData] = useState(null);

  useEffect(() => {
    console.log('Debug page useEffect running...');
    
    const testAPI = async () => {
      setStatus('fetching');
      const apiUrl = 'http://localhost:7892/api/orderbook/VND-USDT';
      
      try {
        console.log('Fetching from:', apiUrl);
        const response = await fetch(apiUrl);
        console.log('Response status:', response.status);
        
        const result = await response.json();
        console.log('Response data:', result);
        
        if (result.success) {
          setStatus('success');
          setData(result.data);
        } else {
          setStatus('api-error');
        }
      } catch (error) {
        console.error('Fetch error:', error);
        setStatus('fetch-error');
      }
    };

    testAPI();
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>Debug Page</h1>
      <p>Status: {status}</p>
      <p>Bids count: {data?.bids?.length || 0}</p>
      <p>Asks count: {data?.asks?.length || 0}</p>
      
      {status === 'success' && (
        <div>
          <h2>✅ API Working!</h2>
          <p>Best bid: {data.bids?.[0]?.price}</p>
          <p>Best ask: {data.asks?.[0]?.price}</p>
        </div>
      )}
      
      {status === 'fetch-error' && (
        <div>
          <h2>❌ Fetch Error</h2>
          <p>Check browser console for details</p>
        </div>
      )}
    </div>
  );
}