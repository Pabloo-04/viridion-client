import type { HistoricalDataPoint } from "../types";
import { API_BASE } from "../config";

// Shared interface for raw API data
export interface SensorDataPoint {
  timestamp: string;
  temperature?: number;
  humidity?: number;
  soil_moisture?: number;
}

/**
 * Utility to format timestamps as "HH:MM"
 */
function formatTimeLabel(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { 
      hour: "2-digit", 
      minute: "2-digit",
      second: "2-digit" // 👈 Add seconds for uniqueness
    });
}

/**
 * Fetch temperature history
 */
export async function getTemperatureHistory(
  plantId?: string,
  limit: number = 50
): Promise<HistoricalDataPoint[]> {
  const params = new URLSearchParams();
  if (plantId) params.append("plant_id", plantId);
  params.append("limit", limit.toString());

  const res = await fetch(`${API_BASE}/sensors/temperature?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch temperature data");
  const json: SensorDataPoint[] = await res.json();

  return json.map((d) => ({
    time: formatTimeLabel(d.timestamp),
    temp: d.temperature?? 0,
    humidity: 0,
    soil: 0,
  }));
}

/**
 * Fetch humidity history
 */
export async function getHumidityHistory(
  plantId?: string,
  limit: number = 50
): Promise<HistoricalDataPoint[]> {
  const params = new URLSearchParams();
  if (plantId) params.append("plant_id", plantId);
  params.append("limit", limit.toString());

  const res = await fetch(`${API_BASE}/sensors/humidity?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch humidity data");
  const json: SensorDataPoint[] = await res.json();

  return json.map((d) => ({
    time: formatTimeLabel(d.timestamp),
    temp: 0,
    humidity: d.humidity ?? 0,
    soil: 0,
  }));
}

/**
 * Fetch soil moisture history
 */
export async function getSoilMoistureHistory(
  plantId?: string,
  limit: number = 50
): Promise<HistoricalDataPoint[]> {
  const params = new URLSearchParams();
  if (plantId) params.append("plant_id", plantId);
  params.append("limit", limit.toString());

  const res = await fetch(`${API_BASE}/sensors/soil?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch soil moisture data");
  const json: SensorDataPoint[] = await res.json();

  return json.map((d) => ({
    time: formatTimeLabel(d.timestamp),
    temp: 0,
    humidity: 0,
    soil: d.soil_moisture ?? 0,
  }));
}
