import { Line } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import type { ChartDataset, HistoricalDataPoint } from '../types';

interface ChartCardProps {
  title: string;
  data: HistoricalDataPoint[];
  datasets: ChartDataset[];
}

const ChartCard = ({ title, data, datasets }: ChartCardProps) => {
  const chartData = {
    labels: data.map(d => d.time),
    datasets: datasets.map(dataset => ({
      label: dataset.label,
      data: data.map(d => d[dataset.dataKey as keyof HistoricalDataPoint] as number),
      borderColor: dataset.color,
      backgroundColor: dataset.color + '20',
      tension: 0.4,
      borderWidth: 2,
    }))
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">{title}</h3>
      <div style={{ height: '300px' }}>
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
};

export default ChartCard;