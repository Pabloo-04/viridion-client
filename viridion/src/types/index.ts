export interface CurrentData {
    temperature: number;
    humidity: number;
    soilMoisture: number;
    wateringStatus: boolean;
    lastUpdate: string;
  }
  
  
  
  export interface WateringSchedule {
    enabled: boolean;
    duration: number;
    threshold: number;
  }
  
  

  export interface HistoricalDataPoint {
    time: string;          // formatted timestamp (e.g. "12:00")
    temp?: number;
    humidity?: number;
    soil_moisture?: number;
  }
  
  export interface ChartDataset {
    label: string;
    dataKey: keyof HistoricalDataPoint;
    color: string;
  }
  
  export type MetricStatus = 'good' | 'warning' | 'danger';
  export type MetricType = 'soil' | 'temp' | 'humidity';