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
import PageHeader from '../components/PageHeader';
import MetricCard from '../components/MetricCard';
import ChartCard from '../components/ChartCard';
import WateringControl from '../components/WateringControl';
import SystemStatus from '../components/SystemStatus';
import type { 
  CurrentData, 
  HistoricalDataPoint, 
  WateringSchedule, 
  MetricStatus, 
  MetricType 
} from '../types';
import {
  getTemperatureHistory,
  getHumidityHistory,
  getSoilMoistureHistory,
  getPressureHistory,
  toggleWatering as toggleWateringService,
  getWateringStatus
} from '../services/sensorService';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const [currentData, setCurrentData] = useState<CurrentData>({
    temperature: 0,
    humidity: 0,
    soilMoisture: 0,
    pressure: 0,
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
        const [tempData, humData, soilData, preData, wateringStatusData] = await Promise.all([
          getTemperatureHistory("plant1"),
          getHumidityHistory("plant1"),
          getSoilMoistureHistory("plant1"),
          getPressureHistory("plant1"),
          getWateringStatus()
        ]);

        console.log("Temperature data:", tempData);
        console.log("Humidity data:", humData);
        console.log("Soil data:", soilData);
        console.log("Pressure data:", preData);
        console.log("Watering status:", wateringStatusData);

        // Merge datasets by timestamp
        const merged: HistoricalDataPoint[] = tempData.map((t, i) => ({
          time: t.time,
          temp: t.temp ?? 0,
          humidity: humData[i]?.humidity ?? 0,
          soil: soilData[i]?.soil ?? soilData[i]?.soil ?? 0,
          pressure: preData[i]?.pressure ?? 0
        }));

        console.log("Merged data:", merged);
        setHistoricalData(merged);

        // Update current data (last record)
        const last = merged.at(-1);
        if (last) {
          setCurrentData(prev => ({
            temperature: last.temp ?? 0,
            humidity: last.humidity ?? 0,
            soilMoisture: last.soil ?? 0,
            pressure: last.pressure ?? 0,
            wateringStatus: wateringStatusData.wateringStatus,
            lastUpdate: new Date().toLocaleTimeString(),
          }));
        }
      } catch (err) {
        console.error("Failed to load data:", err);
      }
    }

    fetchData();
    const interval = setInterval(fetchData, 60_000);
    return () => clearInterval(interval);
  }, []);

  const toggleWatering = async (): Promise<void> => {
    const newStatus = !currentData.wateringStatus;
  
    console.log('🔍 Current wateringSchedule:', wateringSchedule);
    console.log('🔍 Sending duration:', wateringSchedule.duration);
  
    try {
      const result = await toggleWateringService(newStatus, 'plant1', wateringSchedule.duration);
      console.log('✅ Watering toggled:', result);
  
      setCurrentData(prev => ({
        ...prev,
        wateringStatus: newStatus
      }));
  
      if (result.mqtt_sent) {
        console.log('📤 Command sent to ESP32 successfully');
      }
  
      
      if (newStatus === true && wateringSchedule.duration) {
        const durationInMs = (wateringSchedule.duration +10)* 1000; 
        console.log(`⏱️ Scheduled status refresh in ${wateringSchedule.duration+5} seconds`);
  
        setTimeout(async () => {
          try {
            const statusData = await getWateringStatus();
            console.log('🔄 Auto-refreshed watering status after duration:', statusData);
            setCurrentData(prev => ({
              ...prev,
              wateringStatus: statusData.wateringStatus
            }));
          } catch (error) {
            console.error('❌ Failed to refresh watering status:', error);
          }
        }, durationInMs);
      }
    } catch (error) {
      console.error('❌ Failed to toggle watering:', error);
      alert('Failed to control watering system. Please try again.');
    }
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
    <>
      <PageHeader 
        title="Garden Overview" 
        subtitle="Real-time monitoring and control" 
      />
      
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
                { dataKey: 'soil', color: '#06b6d4', label: 'Soil Moisture (%)' }
              ]}
            />

            <ChartCard
              title="Air Pressure History"
              data={historicalData}
              datasets={[
                { dataKey: 'pressure', color: '#3b82f6', label: 'Air Pressure kPa' }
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
    </>
  );
};

export default Dashboard;