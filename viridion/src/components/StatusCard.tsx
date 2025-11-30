import { CheckCircle, XCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatusCardProps {
  icon: LucideIcon;
  title: string;
  status: boolean;
  activeText: string;
  inactiveText: string;
}

const StatusCard = ({ icon: Icon, title, status, activeText, inactiveText }: StatusCardProps) => {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Icon className="w-8 h-8 mr-3" style={{ color: status ? '#10b981' : '#ef4444' }} />
          <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
        </div>
      </div>
      <div className={`flex items-center text-2xl font-bold ${status ? 'text-green-500' : 'text-red-500'}`}>
        {status ? (
          <>
            <CheckCircle className="w-8 h-8 mr-2" />
            {activeText}
          </>
        ) : (
          <>
            <XCircle className="w-8 h-8 mr-2" />
            {inactiveText}
          </>
        )}
      </div>
      <div className={`mt-3 px-3 py-2 rounded-md ${status ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
        <p className="text-sm font-medium">
          {status ? 'System operational' : 'Attention required'}
        </p>
      </div>
    </div>
  );
};

export default StatusCard;
