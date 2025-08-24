import { useEffect, useRef, useState } from 'react';

interface WebSocketMessage {
  type: string;
  message?: string;
  order?: any;
  notification?: any;
}

interface UseWebSocketOptions {
  hotelId?: number;
  onMessage?: (message: WebSocketMessage) => void;
  onNewOrder?: (order: any) => void;
  onStaffCall?: (notification: any) => void;
}

export function useWebSocket(options: UseWebSocketOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  // Audio context for playing notification sounds
  const audioContextRef = useRef<AudioContext | null>(null);

  const playBeepSound = async () => {
    try {
      if (!audioContextRef.current) {
        // @ts-ignore - AudioContext is available in browser
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }

      const audioContext = audioContextRef.current;
      
      // Create two beep sounds
      for (let i = 0; i < 2; i++) {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime + (i * 0.3));
        oscillator.stop(audioContext.currentTime + 0.2 + (i * 0.3));
      }
    } catch (error) {
      console.error('Error playing beep sound:', error);
    }
  };

  const connect = () => {
    if (!options.hotelId) return;

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      wsRef.current = new WebSocket(wsUrl);
      
      wsRef.current.onopen = () => {
        console.log('🔌 WebSocket connected');
        setIsConnected(true);
        setError(null);
        reconnectAttempts.current = 0;
        
        // Join hotel room
        if (wsRef.current && options.hotelId) {
          wsRef.current.send(JSON.stringify({
            type: 'join_hotel',
            hotelId: options.hotelId
          }));
        }
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          
          // Play sound for new orders and staff calls
          if (message.type === 'new_order' || message.type === 'staff_call') {
            playBeepSound();
          }
          
          // Handle specific message types
          if (message.type === 'new_order' && options.onNewOrder && message.order) {
            options.onNewOrder(message.order);
          }
          
          if (message.type === 'staff_call' && options.onStaffCall && message.notification) {
            options.onStaffCall(message.notification);
          }
          
          // Call general message handler
          if (options.onMessage) {
            options.onMessage(message);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onclose = () => {
        console.log('🔌 WebSocket disconnected');
        setIsConnected(false);
        
        // Attempt to reconnect
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++;
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log(`🔄 Reconnecting WebSocket (attempt ${reconnectAttempts.current})`);
            connect();
          }, delay);
        } else {
          setError('Failed to connect after multiple attempts');
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('WebSocket connection error');
      };
    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      setError('Failed to create WebSocket connection');
    }
  };

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    setIsConnected(false);
  };

  useEffect(() => {
    if (options.hotelId) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [options.hotelId]);

  return {
    isConnected,
    error,
    connect,
    disconnect
  };
}