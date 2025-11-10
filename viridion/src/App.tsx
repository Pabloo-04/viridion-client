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
import MetricCard from './components/MetricCard';
import ChartCard from './components/ChartCard';
import WateringControl from './components/WateringControl';
import SystemStatus from './components/SystemStatus';
import DashboardHeader from './components/DashboardHeader';
import type { CurrentData, HistoricalDataPoint, WateringSchedule, MetricStatus, MetricType } from './types';
import { getTemperatureHistory, getHumidityHistory, getSoilMoistureHistory } from './services/sensorService';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

function App() {
  const [currentData, setCurrentData] = useState<CurrentData>({
    temperature: 0,
    humidity: 0,
    soilMoisture: 0,
    wateringStatus: false,
    lastUpdate: new Date().toLocaleTimeString()
  });

  const [historicalData, setHistoricalData] = useState<HistoricalDataPoint[]>([]);
  const [wateringSchedule, setWateringSchedule] = useState<WateringSchedule>({
    enabled: true,
    duration: 10,
    threshold: 30
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const [tempData, humData, soilData] = await Promise.all([
          getTemperatureHistory("plant1"),
          getHumidityHistory("plant1"),
          getSoilMoistureHistory("plant1"),
        ]);

        // Merge datasets by timestamp
        const merged: HistoricalDataPoint[] = tempData.map((t, i) => ({
          time: t.time,
          temp: t.temp,
          humidity: humData[i]?.humidity ?? 0,
          soil: soilData[i]?.soil_moisture ?? 0,
        }));
        console.log(tempData)
        console.log(humData)
        setHistoricalData(merged);

        // Update current data (last record)
        const last = merged.at(-1);
        if (last) {
          setCurrentData({
            temperature: last.temp ?? 0,
            humidity: last.humidity ?? 0,
            soilMoisture: last.soil_moisture ?? 0,
            wateringStatus: false,
            lastUpdate: new Date().toLocaleTimeString(),
          });
        }
      } catch (err) {
        console.error("Failed to load data:", err);
      }
    }

    fetchData();
    const interval = setInterval(fetchData, 60_000); // refresh every minute
    return () => clearInterval(interval);
  }, []);

  const toggleWatering = (): void => {
    setCurrentData(prev => ({ ...prev, wateringStatus: !prev.wateringStatus }));
  };

  const getMetricStatus = (value: number, type: MetricType): MetricStatus => {
    switch (type) {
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
      <DashboardHeader lastUpdate={currentData.lastUpdate} />

      <div className="px-6 pb-6">
        <div className="max-w-7xl mx-auto">
          {/* Metric cards */}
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
                { dataKey: 'soil_moisture', color: '#06b6d4', label: 'Soil Moisture (%)' }
              ]}
            />
          </div>

          {/* Controls */}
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
