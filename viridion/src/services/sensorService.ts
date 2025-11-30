import type { HistoricalDataPoint, WateringSchedule } from "../types";
import { API_BASE } from "../config";

// ============================
// Interfaces
// ============================

// Shared interface for raw API data
export interface SensorDataPoint {
  timestamp: string;
  temperature?: number;
  humidity?: number;
  soil_moisture?: number;
  pressure?: number;
  light?: number;
}

// Watering API responses
export interface WateringToggleResponse {
  success: boolean;
  status: boolean;
  mqtt_sent: boolean;
  plant_id: string;
  duration: number;
  message: string;
}

export interface WateringStatusResponse {
  wateringStatus: boolean;
  schedule: {
    enabled: boolean;
    duration: number;
    threshold: number;
  };
}

export interface WateringHistoryItem {
  id: number;
  timestamp: string;
  duration: number;
  triggered_by: string;
}

export interface WaterTankStatusResponse {
  has_water: boolean;
  status: string;
  plant_id: string;
  last_update: string;
}

// ============================
// Utility Functions
// ============================

/**
 * Utility to format timestamps as "HH:MM:SS"
 */
function formatTimeLabel(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { 
    hour: "2-digit", 
    minute: "2-digit",
    second: "2-digit"
  });
}

// ============================
// Sensor History Functions
// ============================

/**
 * Fetch temperature history
 */
export async function getTemperatureHistory(
  plantId?: string,
  limit: number = 50,
  startDate?: string,
  endDate?: string
): Promise<HistoricalDataPoint[]> {
  const params = new URLSearchParams();
  if (plantId) params.append("plant_id", plantId);
  params.append("limit", limit.toString());
  if (startDate) params.append("start_date", startDate);
  if (endDate) params.append("end_date", endDate);

  const res = await fetch(`${API_BASE}/sensors/temperature?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch temperature data");
  const json: SensorDataPoint[] = await res.json();

  return json.map((d) => ({
    time: formatTimeLabel(d.timestamp),
    temp: d.temperature ?? 0,
    humidity: 0,
    soil: 0,
    pressure: 0,
  }));
}

/**
 * Fetch humidity history
 */
export async function getHumidityHistory(
  plantId?: string,
  limit: number = 50,
  startDate?: string,
  endDate?: string
): Promise<HistoricalDataPoint[]> {
  const params = new URLSearchParams();
  if (plantId) params.append("plant_id", plantId);
  params.append("limit", limit.toString());
  if (startDate) params.append("start_date", startDate);
  if (endDate) params.append("end_date", endDate);

  const res = await fetch(`${API_BASE}/sensors/humidity?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch humidity data");
  const json: SensorDataPoint[] = await res.json();

  return json.map((d) => ({
    time: formatTimeLabel(d.timestamp),
    temp: 0,
    humidity: d.humidity ?? 0,
    soil: 0,
    pressure: 0
  }));
}


/**
 * Fetch pressure history
 */
export async function getPressureHistory(
  plantId?: string,
  limit: number = 50,
  startDate?: string,
  endDate?: string
): Promise<HistoricalDataPoint[]> {
  const params = new URLSearchParams();
  if (plantId) params.append("plant_id", plantId);
  params.append("limit", limit.toString());
  if (startDate) params.append("start_date", startDate);
  if (endDate) params.append("end_date", endDate);

  const res = await fetch(`${API_BASE}/sensors/pressure?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch pressure data");
  const json: SensorDataPoint[] = await res.json();

  return json.map((d) => ({
    time: formatTimeLabel(d.timestamp),
    temp: 0,
    humidity: 0,
    soil: 0,
    pressure: d.pressure ?? 0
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
    pressure: 0,
    soil: d.soil_moisture ?? 0,
  }));
}

/**
 * Fetch light history
 */
export async function getLightHistory(
  plantId?: string,
  limit: number = 50,
  startDate?: string,
  endDate?: string
): Promise<HistoricalDataPoint[]> {
  const params = new URLSearchParams();
  if (plantId) params.append("plant_id", plantId);
  params.append("limit", limit.toString());
  if (startDate) params.append("start_date", startDate);
  if (endDate) params.append("end_date", endDate);

  const res = await fetch(`${API_BASE}/sensors/light?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch light data");
  const json: SensorDataPoint[] = await res.json();

  return json.map((d) => ({
    time: formatTimeLabel(d.timestamp),
    temp: 0,
    humidity: 0,
    pressure: 0,
    soil: 0,
    light: d.light ?? 0,
  }));
}

// ============================
// Watering Control Functions
// ============================

/**
 * Toggle watering on/off
 */
export async function toggleWatering(
  status: boolean,
  plantId: string = "plant1",
  duration?: number
): Promise<WateringToggleResponse> {
  const payload = {
    status,
    plant_id: plantId,
    ...(duration !== undefined && { duration })
  };

  console.log('📤 Sending payload to /watering/toggle:', payload);


  const res = await fetch(`${API_BASE}/watering/toggle`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error("Failed to toggle watering");
  }

  return res.json();
}

/**
 * Get current watering status
 */
export async function getWateringStatus(plantId?: string): Promise<WateringStatusResponse> {
  const params = new URLSearchParams();
  if (plantId) params.append("plant_id", plantId);

  const url = plantId ? `${API_BASE}/watering/status?${params.toString()}` : `${API_BASE}/watering/status`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("Failed to fetch watering status");
  }

  return res.json();
}

/**
 * Get watering event history
 */
export async function getWateringHistory(
  limit: number = 50
): Promise<WateringHistoryItem[]> {
  const params = new URLSearchParams();
  params.append("limit", limit.toString());

  const res = await fetch(`${API_BASE}/watering/history?${params.toString()}`);
  
  if (!res.ok) {
    throw new Error("Failed to fetch watering history");
  }

  return res.json();
}

/**
 * Update watering schedule settings
 */
export async function updateWateringSchedule(
  schedule: WateringSchedule
): Promise<{ success: boolean; schedule: WateringSchedule; message: string }> {
  const res = await fetch(`${API_BASE}/watering/schedule`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(schedule),
  });

  if (!res.ok) {
    throw new Error("Failed to update watering schedule");
  }

  return res.json();
}

// ============================
// Water Tank Status Function
// ============================

/**
 * Get water tank status
 */
export async function getWaterTankStatus(
  plantId: string = "plant1"
): Promise<WaterTankStatusResponse> {
  const params = new URLSearchParams();
  params.append("plant_id", plantId);

  const res = await fetch(`${API_BASE}/sensors/tank/status?${params.toString()}`);

  if (!res.ok) {
    throw new Error("Failed to fetch water tank status");
  }

  return res.json();
}

// ============================
// AI Predictions
// ============================

export interface WateringPredictionResponse {
  should_water: boolean;
  confidence: number;
  method: string;
}

/**
 * Get AI watering recommendation
 */
export async function getWateringPrediction(
  plantId: string = "plant1"
): Promise<WateringPredictionResponse> {
  const res = await fetch(`${API_BASE}/predictions/watering`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ plant_id: plantId }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch watering prediction");
  }

  return res.json();
}