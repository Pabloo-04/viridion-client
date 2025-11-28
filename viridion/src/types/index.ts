export interface CurrentData {
    temperature: number;
    humidity: number;
    soilMoisture: number;
    pressure: number;
    wateringStatus: boolean;
    lastUpdate: string;
  }
  
  
  
  export interface WateringSchedule {
    enabled: boolean;
    duration: number;
    threshold: number;
  }
  
  

  export interface HistoricalDataPoint {
    time: string;          
    temp?: number;
    humidity?: number;
    soil: number;
    pressure: number;
  }
  
  export interface ChartDataset {
    label: string;
    dataKey: keyof HistoricalDataPoint;
    color: string;
  }
  
  export type MetricStatus = 'good' | 'warning' | 'danger';
  export type MetricType = 'soil' | 'temp' | 'humidity';