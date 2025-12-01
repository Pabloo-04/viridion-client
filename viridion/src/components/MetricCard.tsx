import { AlertCircle,  } from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import type { MetricStatus } from '../types';

interface MetricCardProps {
  icon: LucideIcon;
  title: string;
  value: number | string;
  unit: string;
  status: MetricStatus;
  optimal: string;
}

const MetricCard = ({ icon: Icon, title, value, unit, status, optimal }: MetricCardProps) => {
  const getStatusColor = (): string => {
    switch(status) {
      case 'good': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'danger': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const iconColors: Record<string, string> = {
    Thermometer: '#ef4444',
    Wind: '#3b82f6',
    Droplets: '#06b6d4'
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Icon className="w-8 h-8 mr-3" style={{ color: iconColors[Icon.name] || '#06b6d4' }} />
          <h3 className="text-2xs font-light text-emerald-900 tracking-wide mb-1">{title}</h3>
        </div>
      </div>
      <div className={`text-4xl font-bold ${getStatusColor()}`}>
        {value}{unit}
      </div>
      <p className="text-sm text-gray-500 mt-2">Optimal: {optimal}</p>
      {status === 'danger' && title === 'Soil Moisture' && (
        <div className="flex items-center mt-3 text-red-500 text-sm">
          <AlertCircle className="w-4 h-4 mr-1" />
          Low moisture - consider watering
        </div>
      )}
    </div>
  );
};

export default MetricCard;