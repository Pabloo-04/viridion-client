import { Power } from 'lucide-react';
import type { WateringSchedule } from '../types';

interface WateringControlProps {
  wateringStatus: boolean;
  onToggleWatering: () => void;
  wateringSchedule: WateringSchedule;
  onScheduleChange: (schedule: WateringSchedule) => void;
}

const WateringControl = ({ 
  wateringStatus, 
  onToggleWatering, 
  wateringSchedule, 
  onScheduleChange 
}: WateringControlProps) => {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Watering Control</h3>
      
      <div className="mb-6">
        <button
          onClick={onToggleWatering}
          disabled={wateringStatus}
          className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition-colors flex items-center justify-center ${
            wateringStatus
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-emerald-900 hover:bg-green-600'
          }`}
        >
          <Power className="w-6 h-6 mr-2" />
          {wateringStatus ? 'Watering in Progress...' : 'Start Watering'}
        </button>
      </div>

      {wateringStatus && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <p className="text-blue-700 font-medium">Watering system is active</p>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Auto-watering
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={wateringSchedule.enabled}
              onChange={(e) => onScheduleChange({...wateringSchedule, enabled: e.target.checked})}
              className="w-5 h-5 text-green-600"
            />
            <span className="ml-2 text-gray-700">Enable automatic watering</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duration (seconds): {wateringSchedule.duration}
          </label>
          <input
            type="range"
            min="5"
            max="30"
            value={wateringSchedule.duration}
            onChange={(e) => onScheduleChange({...wateringSchedule, duration: Number(e.target.value)})}
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Moisture Threshold: {wateringSchedule.threshold}%
          </label>
          <input
            type="range"
            min="20"
            max="50"
            value={wateringSchedule.threshold}
            onChange={(e) => onScheduleChange({...wateringSchedule, threshold: Number(e.target.value)})}
            className="w-full"
          />
          <p className="text-xs text-gray-500 mt-1">Water when soil moisture drops below this level</p>
        </div>
      </div>
    </div>
  );
};

export default WateringControl;