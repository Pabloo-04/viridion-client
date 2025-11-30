import { AlertCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { MetricStatus } from '../types';

interface PlantMetricCardProps {
  icon: LucideIcon;
  title: string;
  value: number;
  unit: string;
  status: MetricStatus;
  optimal: string;
  plantName: string;
}

const PlantMetricCard = ({
  icon: Icon,
  title,
  value,
  unit,
  status,
  optimal,
  plantName
}: PlantMetricCardProps) => {
  const getStatusColor = (): string => {
    switch(status) {
      case 'good': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'danger': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusBgColor = (): string => {
    switch(status) {
      case 'good': return 'bg-green-50 border-green-200';
      case 'warning': return 'bg-yellow-50 border-yellow-200';
      case 'danger': return 'bg-red-50 border-red-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const getStatusText = (): string => {
    switch(status) {
      case 'good': return 'Healthy';
      case 'warning': return 'Needs Attention';
      case 'danger': return 'Critical';
      default: return 'Unknown';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Icon className={`w-8 h-8 mr-3 ${getStatusColor()}`} />
          <div>
            <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
            <p className="text-xs text-gray-500">{plantName}</p>
          </div>
        </div>
      </div>

      <div className={`text-5xl font-bold ${getStatusColor()} mb-3`}>
        {value}{unit}
      </div>

      <div className={`px-3 py-2 rounded-md border ${getStatusBgColor()} mb-3`}>
        <p className={`text-sm font-medium ${getStatusColor()}`}>
          Status: {getStatusText()}
        </p>
      </div>

      <p className="text-sm text-gray-500">Optimal: {optimal}</p>

      {status === 'danger' && (
        <div className="flex items-center mt-3 text-red-500 text-sm font-medium bg-red-50 p-2 rounded">
          <AlertCircle className="w-4 h-4 mr-1" />
          Low moisture - watering recommended
        </div>
      )}

      {status === 'warning' && (
        <div className="flex items-center mt-3 text-yellow-600 text-sm font-medium bg-yellow-50 p-2 rounded">
          <AlertCircle className="w-4 h-4 mr-1" />
          Moisture level below optimal
        </div>
      )}
    </div>
  );
};

export default PlantMetricCard;
