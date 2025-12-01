import { useState, useEffect, useRef } from 'react';

export interface SensorData {
  temperature?: number;
  humidity?: number;
  soil_moisture?: number;
  pressure?: number;
  light?: number;
  watering_status?: boolean;
  water_tank_status?: boolean;
  timestamp?: string;
}

interface WebSocketMessage {
  type: 'sensor_update' | 'watering_status' | 'connection' | 'error';
  data: SensorData;
  plant_id?: string;
}

export function useSensorData(plantId: string) {
  const [data, setData] = useState<SensorData | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const connectWebSocket = () => {
      try {
        const ws = new WebSocket(`ws://localhost:8000/api/sensors/ws/${plantId}`);
        wsRef.current = ws;

        ws.onopen = () => {
          console.log(`WebSocket connected for ${plantId}`);
          setIsConnected(true);
          setError(null);
        };

        ws.onmessage = (event) => {
          try {
            const msg: WebSocketMessage = JSON.parse(event.data);

            if (msg.type === 'sensor_update') {
              setData(msg.data);
            } else if (msg.type === 'watering_status') {
              setData(prev => prev ? { ...prev, watering_status: msg.data.watering_status } : msg.data);
            }
          } catch (err) {
            console.error('Failed to parse WebSocket message:', err);
          }
        };

        ws.onerror = (event) => {
          console.error('WebSocket error:', event);
          setError('WebSocket connection error');
        };

        ws.onclose = () => {
          console.log(`WebSocket disconnected for ${plantId}`);
          setIsConnected(false);

          // Attempt to reconnect after 3 seconds
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('Attempting to reconnect...');
            connectWebSocket();
          }, 3000);
        };
      } catch (err) {
        console.error('Failed to create WebSocket:', err);
        setError('Failed to establish WebSocket connection');
      }
    };

    connectWebSocket();

    // Cleanup function
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [plantId]);

  return { data, isConnected, error };
}
