import { useEffect, useState } from "react";

import type{
    SensorDataPoint
}from "../services/sensorService";
import {
  getTemperatureHistory,
  getHumidityHistory,
} from "../services/sensorService";

interface UseSensorDataResult {
  temperatureData: SensorDataPoint[];
  humidityData: SensorDataPoint[];
  loading: boolean;
  error: string | null;
}

export function useAirSensorData(
  plantId?: string,
  limit: number = 50
): UseSensorDataResult {
  const [temperatureData, setTemperatureData] = useState<SensorDataPoint[]>([]);
  const [humidityData, setHumidityData] = useState<SensorDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [temp, hum] = await Promise.all([
          getTemperatureHistory(plantId, limit),
          getHumidityHistory(plantId, limit),
        ]);
        setTemperatureData(temp.reverse()); // oldest → newest
        setHumidityData(hum.reverse());
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [plantId, limit]);

  return { temperatureData, humidityData, loading, error };
}
