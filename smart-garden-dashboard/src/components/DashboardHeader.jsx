const DashboardHeader = ({ lastUpdate }) => {
    return (
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2"> Viridion Dashboard</h1>
        <p className="text-gray-600">Monitor and control your garden in real-time</p>
        <p className="text-sm text-gray-500 mt-1">Last update: {lastUpdate}</p>
      </div>
    );
  };
  
  export default DashboardHeader;