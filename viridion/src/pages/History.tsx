import { useState, useEffect } from 'react';
import { Calendar, TrendingUp, Filter } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import HistoricalChart from '../components/HistoricalChart';
import type { HistoricalDataPoint } from '../types';
import {
  getTemperatureHistory,
  getHumidityHistory,
  getPressureHistory,
  getLightHistory
} from '../services/sensorService';

const History = () => {
  const [historicalData, setHistoricalData] = useState<HistoricalDataPoint[]>([]);
  const [dataLimit, setDataLimit] = useState<number>(50);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  // Fetch data based on filters
  useEffect(() => {
    async function fetchHistoricalData() {
      setIsLoading(true);
      try {
        // Calculate start and end date if a date is selected
        let startDate: string | undefined;
        let endDate: string | undefined;

        if (selectedDate) {
          const date = new Date(selectedDate);
          startDate = date.toISOString().split('T')[0]; // YYYY-MM-DD format

          // End date is the next day
          const nextDay = new Date(date);
          nextDay.setDate(nextDay.getDate() + 1);
          endDate = nextDay.toISOString().split('T')[0];
        }

        const [tempData, humData, preData, lightData] = await Promise.all([
          getTemperatureHistory("plant1", dataLimit, startDate, endDate),
          getHumidityHistory("plant1", dataLimit, startDate, endDate),
          getPressureHistory("plant1", dataLimit, startDate, endDate),
          getLightHistory("plant1", dataLimit, startDate, endDate)
        ]);

        // Merge datasets by timestamp
        const merged: HistoricalDataPoint[] = tempData.map((t, i) => ({
          time: t.time,
          temp: t.temp ?? 0,
          humidity: humData[i]?.humidity ?? 0,
          soil: 0,
          pressure: preData[i]?.pressure ?? 0,
          light: lightData[i]?.light ?? 0
        }));

        setHistoricalData(merged);
      } catch (err) {
        console.error("Failed to load historical data:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchHistoricalData();
  }, [dataLimit, selectedDate]);

  const clearDateFilter = () => {
    setSelectedDate('');
  };

  return (
    <>
      <PageHeader
        title="Historical Data"
        subtitle="View and analyze your garden metrics over time"
      />

      <div className="px-6 pb-6">
        <div className="max-w-7xl mx-auto">

          {/* Filter Controls */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex items-center mb-4">
              <Filter className="w-5 h-5 text-emerald-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Data Points Limit */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data Points
                </label>
                <select
                  value={dataLimit}
                  onChange={(e) => setDataLimit(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 font-medium hover:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value={20}>Last 20 readings</option>
                  <option value={50}>Last 50 readings</option>
                  <option value={100}>Last 100 readings</option>
                  <option value={200}>Last 200 readings</option>
                  <option value={500}>Last 500 readings</option>
                </select>
              </div>

              {/* Date Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filter by Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 font-medium hover:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Clear Filter Button */}
              <div className="flex items-end">
                <button
                  onClick={clearDateFilter}
                  disabled={!selectedDate}
                  className={`w-full px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedDate
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Clear Date Filter
                </button>
              </div>
            </div>

            {/* Active Filter Display */}
            {selectedDate && (
              <div className="mt-4 flex items-center bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                <Calendar className="w-5 h-5 text-emerald-600 mr-2" />
                <span className="text-sm font-medium text-emerald-700">
                  Showing data for: {new Date(selectedDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
            )}
          </div>

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
              <span className="ml-3 text-gray-600">Loading historical data...</span>
            </div>
          )}

          {/* Charts Grid */}
          {!isLoading && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <HistoricalChart
                title="Temperature History"
                data={historicalData}
                dataKey="temp"
                color="#ef4444"
                label="Temperature"
                unit="°C"
              />

              <HistoricalChart
                title="Humidity History"
                data={historicalData}
                dataKey="humidity"
                color="#3b82f6"
                label="Humidity"
                unit="%"
              />

              <HistoricalChart
                title="Air Pressure History"
                data={historicalData}
                dataKey="pressure"
                color="#8b5cf6"
                label="Air Pressure"
                unit=" kPa"
              />

              <HistoricalChart
                title="Light Levels History"
                data={historicalData}
                dataKey="light"
                color="#fbbf24"
                label="Light"
                unit=" lux"
              />

              {/* Summary Stats Card */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center mb-4">
                  <TrendingUp className="w-6 h-6 text-emerald-600 mr-2" />
                  <h3 className="text-lg font-semibold text-gray-800">Data Summary</h3>
                </div>

                <div className="space-y-4">
                  <div className="border-b pb-3">
                    <p className="text-sm text-gray-600">Total Data Points</p>
                    <p className="text-2xl font-bold text-gray-800">{historicalData.length}</p>
                  </div>

                  {historicalData.length > 0 && (
                    <>
                      <div className="border-b pb-3">
                        <p className="text-sm text-gray-600">Avg Temperature</p>
                        <p className="text-2xl font-bold text-red-500">
                          {(historicalData.reduce((sum, d) => sum + (d.temp || 0), 0) / historicalData.length).toFixed(1)}°C
                        </p>
                      </div>

                      <div className="border-b pb-3">
                        <p className="text-sm text-gray-600">Avg Humidity</p>
                        <p className="text-2xl font-bold text-blue-500">
                          {(historicalData.reduce((sum, d) => sum + (d.humidity || 0), 0) / historicalData.length).toFixed(1)}%
                        </p>
                      </div>

                      <div className="border-b pb-3">
                        <p className="text-sm text-gray-600">Avg Pressure</p>
                        <p className="text-2xl font-bold text-purple-500">
                          {(historicalData.reduce((sum, d) => sum + d.pressure, 0) / historicalData.length).toFixed(1)} kPa
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-600">Avg Light</p>
                        <p className="text-2xl font-bold text-yellow-500">
                          {(historicalData.reduce((sum, d) => sum + (d.light || 0), 0) / historicalData.length).toFixed(0)} lux
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* No Data Message */}
          {!isLoading && historicalData.length === 0 && (
            <div className="bg-white rounded-xl shadow-md p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-600 mb-2">No data available</h3>
              <p className="text-gray-500">Try adjusting your filters or check back later</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default History;
