import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Droplets, Thermometer, Wind } from 'lucide-react';

// Import types
import type { CurrentData, HistoricalDataPoint, WateringSchedule, MetricStatus, MetricType } from './types';

// Import components
import MetricCard from './components/MetricCard';
import ChartCard from './components/ChartCard';
import WateringControl from './components/WateringControl';
import SystemStatus from './components/SystemStatus';
import DashboardHeader from './components/DashboardHeader';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function App() {
  const [currentData, setCurrentData] = useState<CurrentData>({
    temperature: 24.5,
    humidity: 65,
    soilMoisture: 45,
    wateringStatus: false,
    lastUpdate: new Date().toLocaleTimeString()
  });

  const [historicalData, setHistoricalData] = useState<HistoricalDataPoint[]>([
    { time: '00:00', temp: 22, humidity: 70, soil: 50 },
    { time: '04:00', temp: 20, humidity: 75, soil: 48 },
    { time: '08:00', temp: 24, humidity: 65, soil: 42 },
    { time: '12:00', temp: 28, humidity: 55, soil: 35 },
    { time: '16:00', temp: 26, humidity: 60, soil: 38 },
    { time: '20:00', temp: 23, humidity: 68, soil: 45 }
  ]);

  const [wateringSchedule, setWateringSchedule] = useState<WateringSchedule>({
    enabled: true,
    duration: 10,
    threshold: 30
  });

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentData(prev => ({
        ...prev,
        temperature: parseFloat((22 + Math.random() * 8).toFixed(1)),
        humidity: parseInt((55 + Math.random() * 20).toFixed(0)),
        soilMoisture: parseInt((30 + Math.random() * 30).toFixed(0)),
        lastUpdate: new Date().toLocaleTimeString()
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const toggleWatering = (): void => {
    setCurrentData(prev => ({
      ...prev,
      wateringStatus: !prev.wateringStatus
    }));
    // API call: fetch('http://your-api/watering/toggle', { method: 'POST' })
  };

  const getMetricStatus = (value: number, type: MetricType): MetricStatus => {
    switch(type) {
      case 'soil':
        return value < 30 ? 'danger' : value < 50 ? 'warning' : 'good';
      case 'temp':
        return value < 18 || value > 30 ? 'warning' : 'good';
      case 'humidity':
        return value < 40 || value > 80 ? 'warning' : 'good';
      default:
        return 'good';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header with full width */}
      <DashboardHeader lastUpdate={currentData.lastUpdate} />
      
      {/* Main Content */}
      <div className="px-6 pb-6">
        <div className="max-w-7xl mx-auto">
          {/* Current Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <MetricCard
              icon={Thermometer}
              iconColor="#ef4444"
              title="Temperature"
              value={currentData.temperature}
              unit="°C"
              status={getMetricStatus(currentData.temperature, 'temp')}
              optimal="18-28°C"
            />
            
            <MetricCard
              icon={Wind}
              iconColor="#3b82f6"
              title="Air Humidity"
              value={currentData.humidity}
              unit="%"
              status={getMetricStatus(currentData.humidity, 'humidity')}
              optimal="40-70%"
            />
            
            <MetricCard
              icon={Droplets}
              iconColor="#06b6d4"
              title="Soil Moisture"
              value={currentData.soilMoisture}
              unit="%"
              status={getMetricStatus(currentData.soilMoisture, 'soil')}
              optimal="40-60%"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <ChartCard
              title="Temperature & Humidity"
              data={historicalData}
              datasets={[
                { dataKey: 'temp', color: '#ef4444', label: 'Temperature (°C)' },
                { dataKey: 'humidity', color: '#3b82f6', label: 'Humidity (%)' }
              ]}
            />
            
            <ChartCard
              title="Soil Moisture History"
              data={historicalData}
              datasets={[
                { dataKey: 'soil', color: '#06b6d4', label: 'Soil Moisture (%)' }
              ]}
            />
          </div>

          {/* Control Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WateringControl
              wateringStatus={currentData.wateringStatus}
              onToggleWatering={toggleWatering}
              wateringSchedule={wateringSchedule}
              onScheduleChange={setWateringSchedule}
            />
            
            <SystemStatus
              wateringStatus={currentData.wateringStatus}
              autoWateringEnabled={wateringSchedule.enabled}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;