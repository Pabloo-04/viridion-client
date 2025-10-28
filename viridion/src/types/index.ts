export interface CurrentData {
    temperature: number;
    humidity: number;
    soilMoisture: number;
    wateringStatus: boolean;
    lastUpdate: string;
  }
  
  export interface HistoricalDataPoint {
    time: string;
    temp: number;
    humidity: number;
    soil: number;
  }
  
  export interface WateringSchedule {
    enabled: boolean;
    duration: number;
    threshold: number;
  }
  
  export interface ChartDataset {
    dataKey: string;
    color: string;
    label: string;
  }
  
  export type MetricStatus = 'good' | 'warning' | 'danger';
  export type MetricType = 'soil' | 'temp' | 'humidity';