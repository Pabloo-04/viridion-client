interface StatusItemProps {
    label: string;
    status: string;
    color: string;
  }
  
  const StatusItem = ({ label, status, color }: StatusItemProps) => (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <span className="text-gray-700">{label}</span>
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${color}`}>
        {status}
      </span>
    </div>
  );
  
  interface SystemStatusProps {
    wateringStatus: boolean;
    autoWateringEnabled: boolean;
  }
  
  const SystemStatus = ({ wateringStatus, autoWateringEnabled }: SystemStatusProps) => {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">System Status</h3>
        
        <div className="space-y-4">
          <StatusItem 
            label="Connection Status" 
            status="Connected" 
            color="bg-green-100 text-green-700"
          />
          
          <StatusItem 
            label="Water Pump" 
            status={wateringStatus ? 'Active' : 'Idle'} 
            color={wateringStatus ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}
          />
          
          <StatusItem 
            label="Sensors" 
            status="All Online" 
            color="bg-green-100 text-green-700"
          />
          
          <StatusItem 
            label="Auto-watering" 
            status={autoWateringEnabled ? 'Enabled' : 'Disabled'} 
            color={autoWateringEnabled ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-700'}
          />
        </div>
  
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">API Integration Ready</h4>
          <p className="text-sm text-blue-700">
            Replace the mock data with API calls to your Python backend to enable real-time monitoring and control.
          </p>
        </div>
      </div>
    );
  };
  
  export default SystemStatus;