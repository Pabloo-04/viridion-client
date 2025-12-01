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
import { Droplets, Thermometer, Wind, Gauge, Activity, Sun } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import MetricCard from '../components/MetricCard';
import StatusCard from '../components/StatusCard';
import PlantMetricCard from '../components/PlantMetricCard';
import ChartCard from '../components/ChartCard';
import WateringControl from '../components/WateringControl';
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
  getLightHistory,
  toggleWatering as toggleWateringService,
  getWateringStatus,
  getWaterTankStatus
} from '../services/sensorService';
import { useSensorData } from '../hooks/useSensorData';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const [selectedPlantId, setSelectedPlantId] = useState<string>('plant1');

  const [currentData, setCurrentData] = useState<CurrentData>({
    temperature: 0,
    humidity: 0,
    soilMoisture: 0,
    pressure: 0,
    light: 0,
    wateringStatus: false,
    waterTankStatus: true,
    lastUpdate: new Date().toLocaleTimeString()
  });

  const [historicalData, setHistoricalData] = useState<HistoricalDataPoint[]>([]);
  const [plantSoilData, setPlantSoilData] = useState<HistoricalDataPoint[]>([]);

  const [wateringSchedule, setWateringSchedule] = useState<WateringSchedule>({
    enabled: true,
    duration: 10,
    threshold: 30
  });

  // WebSocket real-time data for selected plant
  const { data: wsData, isConnected } = useSensorData(selectedPlantId);

  // Update current data when WebSocket receives new data
  useEffect(() => {
    if (wsData) {
      console.log(' WebSocket data received:', wsData);

      setCurrentData(prev => ({
        ...prev,
        ...(wsData.temperature !== undefined && { temperature: wsData.temperature }),
        ...(wsData.humidity !== undefined && { humidity: wsData.humidity }),
        ...(wsData.soil_moisture !== undefined && { soilMoisture: wsData.soil_moisture }),
        ...(wsData.pressure !== undefined && { pressure: wsData.pressure }),
        ...(wsData.light !== undefined && { light: wsData.light }),
        ...(wsData.watering_status !== undefined && { wateringStatus: wsData.watering_status }),
        ...(wsData.water_tank_status !== undefined && { waterTankStatus: wsData.water_tank_status }),
        lastUpdate: new Date().toLocaleTimeString()
      }));

      // Update historical data with new data point for real-time graph updates
      if (wsData.timestamp) {
        const newDataPoint: HistoricalDataPoint = {
          time: new Date(wsData.timestamp).toLocaleTimeString(),
          temp: wsData.temperature,
          humidity: wsData.humidity,
          soil: wsData.soil_moisture ?? 0,
          pressure: wsData.pressure ?? 0,
          light: wsData.light
        };

        // Add to general historical data
        setHistoricalData(prev => {
          const updated = [...prev, newDataPoint];
          // Keep last 50 points for performance
          return updated.slice(-50);
        });

        // Add to plant-specific soil data
        if (wsData.soil_moisture !== undefined) {
          setPlantSoilData(prev => {
            const updated = [...prev, newDataPoint];
            return updated.slice(-50);
          });
        }
      }
    }
  }, [wsData]);

  // Fetch general garden metrics (independent of plant selection)
  useEffect(() => {
    async function fetchGeneralData() {
      try {
        const [tempData, humData, preData, lightData, tankStatusData] = await Promise.all([
          getTemperatureHistory("plant1"),
          getHumidityHistory("plant1"),
          getPressureHistory("plant1"),
          getLightHistory("plant1"),
          getWaterTankStatus("plant1")
        ]);

        console.log("Temperature data:", tempData);
        console.log("Humidity data:", humData);
        console.log("Pressure data:", preData);
        console.log("Light data:", lightData);
        console.log("Water tank status:", tankStatusData);

        // Merge general datasets by timestamp
        const merged: HistoricalDataPoint[] = tempData.map((t, i) => ({
          time: t.time,
          temp: t.temp ?? 0,
          humidity: humData[i]?.humidity ?? 0,
          soil: 0,
          pressure: preData[i]?.pressure ?? 0,
          light: lightData[i]?.light ?? 0
        }));

        console.log("Merged general data:", merged);
        setHistoricalData(merged);

        // Update current general data (last record)
        const last = merged.at(-1);
        if (last) {
          setCurrentData(prev => ({
            ...prev,
            temperature: last.temp ?? 0,
            humidity: last.humidity ?? 0,
            pressure: last.pressure ?? 0,
            light: last.light ?? 0,
            waterTankStatus: tankStatusData.has_water,
            lastUpdate: new Date().toLocaleTimeString(),
          }));
        }
      } catch (err) {
        console.error("Failed to load general data:", err);
      }
    }

    fetchGeneralData();
    const interval = setInterval(fetchGeneralData, 60_000);
    return () => clearInterval(interval);
  }, []);

  // Fetch plant-specific data when selectedPlantId changes
  useEffect(() => {
    async function fetchPlantData() {
      try {
        const [soilData, wateringStatusData] = await Promise.all([
          getSoilMoistureHistory(selectedPlantId),
          getWateringStatus(selectedPlantId)
        ]);

        console.log(`Soil data for ${selectedPlantId}:`, soilData);
        console.log("Watering status:", wateringStatusData);

        setPlantSoilData(soilData);

        // Update current soil moisture and watering status
        const last = soilData.at(-1);
        if (last) {
          setCurrentData(prev => ({
            ...prev,
            soilMoisture: last.soil ?? 0,
            wateringStatus: wateringStatusData.wateringStatus,
          }));
        }
      } catch (err) {
        console.error("Failed to load plant data:", err);
      }
    }

    fetchPlantData();
    const interval = setInterval(fetchPlantData, 60_000);
    return () => clearInterval(interval);
  }, [selectedPlantId]);

  const toggleWatering = async (): Promise<void> => {
    const newStatus = !currentData.wateringStatus;

    console.log('🔍 Current wateringSchedule:', wateringSchedule);
    console.log('🔍 Sending duration:', wateringSchedule.duration);
    console.log('🔍 Selected plant:', selectedPlantId);

    try {
      const result = await toggleWateringService(newStatus, selectedPlantId, wateringSchedule.duration);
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
            const statusData = await getWateringStatus(selectedPlantId);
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
        <div className="max-w-7xl mx-auto space-y-8">

          {/* WebSocket Connection Status */}
          <div className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg ${
            isConnected ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'
          }`}>
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'animate-pulse' : 'bg-yellow-500'}`}></div>
            <span className="text-sm font-medium">
              {isConnected ? 'Live Data - Connected' : 'Connecting to live data...'}
            </span>
          </div>

          {/* General Garden Metrics Section */}
          <div>
            <h2 className="text-3xl font-light text-emerald-900 tracking-wide mb-1">General Garden Metrics</h2>

            {/* General Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-6">
              <MetricCard
                icon={Thermometer}
                title="Temperature"
                value={currentData.temperature}
                unit="°C"
                status={getMetricStatus(currentData.temperature, 'temp')}
                optimal="18-28°C"
              />

              <MetricCard
                icon={Wind}
                title="Air Humidity"
                value={currentData.humidity}
                unit="%"
                status={getMetricStatus(currentData.humidity, 'humidity')}
                optimal="40-70%"
              />

              <MetricCard
                icon={Activity}
                title="Air Pressure"
                value={currentData.pressure.toFixed(1)}
                unit=" kPa"
                status="good"
                optimal="101.3 kPa"
              />

              <MetricCard
                icon={Sun}
                title="Light"
                value={currentData.light.toFixed(0)}
                unit=" lux"
                status="good"
                optimal="10000+ lux"
              />

              <StatusCard
                icon={Gauge}
                title="Water Tank"
                status={currentData.waterTankStatus}
                activeText="Full"
                inactiveText="Empty"
              />
            </div>

            {/* General Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartCard
                title="Temperature & Humidity"
                data={historicalData}
                datasets={[
                  { dataKey: 'temp', color: '#ef4444', label: 'Temperature (°C)' },
                  { dataKey: 'humidity', color: '#3b82f6', label: 'Humidity (%)' }
                ]}
              />

              <ChartCard
                title="Air Pressure History"
                data={historicalData}
                datasets={[
                  { dataKey: 'pressure', color: '#3b82f6', label: 'Air Pressure kPa' }
                ]}
              />

              <ChartCard
                title="Light History"
                data={historicalData}
                datasets={[
                  { dataKey: 'light', color: '#fbbf24', label: 'Light (lux)' }
                ]}
              />
            </div>
          </div>

          {/* Plant-Specific Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-800">Plant Control & Monitoring</h2>

              {/* Plant Selector */}
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-gray-700">Select Plant:</label>
                <select
                  value={selectedPlantId}
                  onChange={(e) => setSelectedPlantId(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 font-medium hover:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="plant1">Plant 1</option>
                  <option value="plant2">Plant 2</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Plant Watering Control */}
              <WateringControl
                wateringStatus={currentData.wateringStatus}
                onToggleWatering={toggleWatering}
                wateringSchedule={wateringSchedule}
                onScheduleChange={setWateringSchedule}
              />

              {/* Plant Soil Moisture Card */}
              <PlantMetricCard
                icon={Droplets}
                title="Soil Moisture"
                value={currentData.soilMoisture}
                unit="%"
                status={getMetricStatus(currentData.soilMoisture, 'soil')}
                optimal="40-60%"
                plantName={selectedPlantId === 'plant1' ? 'Plant 1' : 'Plant 2'}
              />
            </div>

            {/* Plant Soil Moisture History */}
            <div className="mt-6">
              <ChartCard
                title={`Soil Moisture History - ${selectedPlantId === 'plant1' ? 'Plant 1' : 'Plant 2'}`}
                data={plantSoilData}
                datasets={[
                  { dataKey: 'soil', color: '#06b6d4', label: 'Soil Moisture (%)' }
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;