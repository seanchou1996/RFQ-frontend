'use client';

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { AggregatedOrderBook, OrderBookUpdate, BestPriceUpdate, ConnectionStatus } from '@/types';

interface UseWebSocketOptions {
  url: string;
  channels: string[];
}

export function useWebSocket({ url, channels }: UseWebSocketOptions) {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');
  const [orderBook, setOrderBook] = useState<AggregatedOrderBook | null>(null);
  const [bestPrice, setBestPrice] = useState<BestPriceUpdate | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);
  const socketRef = useRef<Socket | null>(null);
  const hasConnectedRef = useRef(false);

  useEffect(() => {
    // Prevent multiple connections
    if (hasConnectedRef.current) {
      console.log('Skipping connection - already connected');
      return;
    }

    console.log('Creating WebSocket connection to:', url);
    hasConnectedRef.current = true;

    const socket = io(url, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      autoConnect: true,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('✅ WebSocket connected successfully');
      setConnectionStatus('connected');
      
      // Subscribe to channels
      console.log('📡 Subscribing to channels:', channels);
      socket.emit('subscribe', { channels });
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ WebSocket disconnected:', reason);
      setConnectionStatus('disconnected');
      // Don't reset hasConnectedRef here to allow reconnection
    });

    socket.on('reconnect', () => {
      console.log('🔄 WebSocket reconnected');
      setConnectionStatus('connected');
      // Re-subscribe to channels after reconnection
      socket.emit('subscribe', { channels });
    });

    socket.on('reconnect_attempt', (attempt) => {
      console.log('🔄 WebSocket reconnection attempt:', attempt);
      setConnectionStatus('connecting');
    });

    socket.on('reconnect_error', (error) => {
      console.error('🚫 WebSocket reconnection error:', error);
    });

    socket.on('connect_error', (error) => {
      console.error('🚫 WebSocket connection error:', error);
      setConnectionStatus('error');
      hasConnectedRef.current = false;
    });

    socket.on('connected', (data) => {
      console.log('🔗 Connected to server:', data);
    });

    socket.on('subscription_confirmed', (data) => {
      console.log('✅ Subscriptions confirmed:', data.channels);
    });

    socket.on('orderbook:snapshot', (data: OrderBookUpdate) => {
      console.log('📊 Received orderbook snapshot:', data);
      setOrderBook(data.data);
      setLastUpdate(data.timestamp ?? Date.now());
    });

    socket.on('orderbook:update', (data: OrderBookUpdate) => {
      console.log('🔄 Received orderbook update:', data);
      setOrderBook(data.data);
      setLastUpdate(data.timestamp ?? Date.now());
    });

    socket.on('bestprice:snapshot', (data: BestPriceUpdate) => {
      console.log('💰 Received best price snapshot:', data);
      setBestPrice(data);
    });

    socket.on('bestprice:update', (data: BestPriceUpdate) => {
      console.log('💱 Received best price update:', data);
      setBestPrice(data);
    });

    socket.on('error', (error) => {
      console.error('⚠️ WebSocket error:', error);
    });

    return () => {
      console.log('🧹 Cleaning up WebSocket connection');
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      hasConnectedRef.current = false;
    };
  }, [url]); // Depend on URL but handle channels differently

  // Subscribe to channels when they change
  useEffect(() => {
    if (socketRef.current?.connected) {
      console.log('📡 Re-subscribing to channels:', channels);
      socketRef.current.emit('subscribe', { channels });
    }
  }, [channels]);

  const subscribe = (newChannels: string[]) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('subscribe', { channels: newChannels });
    }
  };

  const unsubscribe = (channelsToRemove: string[]) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('unsubscribe', { channels: channelsToRemove });
    }
  };

  return {
    connectionStatus,
    orderBook,
    bestPrice,
    lastUpdate,
    subscribe,
    unsubscribe,
  };
}