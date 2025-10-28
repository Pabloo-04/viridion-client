import { Leaf, Settings, Bell, User } from 'lucide-react';

interface DashboardHeaderProps {
  lastUpdate: string;
}

const DashboardHeader = ({ lastUpdate }: DashboardHeaderProps) => {
  return (
    <header className="mb-8">
      {/* Navbar - Full Width with upper padding */}
      <nav className="bg-emerald-900 text-white px-8 py-6 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-700 p-2 rounded-full">
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-light tracking-wide">Viridion</h1>
              <p className="text-xs text-emerald-300 tracking-widest uppercase">Smart Garden</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#" className="text-sm tracking-wide hover:text-emerald-300 transition-colors font-light">
              Dashboard
            </a>
            <a href="#" className="text-sm tracking-wide hover:text-emerald-300 transition-colors font-light">
              Analytics
            </a>
            <a href="#" className="text-sm tracking-wide hover:text-emerald-300 transition-colors font-light">
              Schedule
            </a>
            <a href="#" className="text-sm tracking-wide hover:text-emerald-300 transition-colors font-light">
              History
            </a>
          </div>

          {/* Action Icons */}
          <div className="flex items-center space-x-4">
            <button className="p-2 hover:bg-emerald-800 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-emerald-800 rounded-full transition-colors">
              <Settings className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-emerald-800 rounded-full transition-colors">
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Page Title Section */}
      <div className="px-8 pt-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between border-b-2 border-emerald-900 pb-3">
            <div>
              <h2 className="text-4xl font-light text-emerald-900 tracking-wide mb-1">
                Garden Overview
              </h2>
              <p className="text-emerald-700 text-sm font-light tracking-wide">
                Real-time monitoring and control
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-emerald-600 tracking-widest uppercase mb-1">
                Last Update
              </p>
              <p className="text-sm text-emerald-900 font-light tracking-wide">
                {lastUpdate}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;