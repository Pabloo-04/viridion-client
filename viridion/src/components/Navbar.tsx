import { Leaf, Settings, Bell, User } from 'lucide-react';
type PageType = 'dashboard' | 'schedule' | 'inference';
interface NavbarProps {
currentPage: PageType;
onNavigate: (page: PageType) => void;
lastUpdate: string;
}
const Navbar = ({ currentPage, onNavigate, lastUpdate }: NavbarProps) => {
const navItems: { id: PageType; label: string }[] = [
{ id: 'dashboard', label: 'Dashboard' },
{ id: 'schedule', label: 'Schedule' },
{ id: 'inference', label: 'Inference' }
];
return (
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
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onNavigate(item.id)}
          className={`text-sm tracking-wide transition-colors font-light ${
            currentPage === item.id
              ? 'text-emerald-300 border-b-2 border-emerald-300 pb-1'
              : 'text-white hover:text-emerald-300'
          }`}
        >
          {item.label}
        </button>
      ))}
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

  {/* Last Update Badge */}
  <div className="max-w-7xl mx-auto mt-4 flex justify-end">
    <div className="bg-emerald-800 px-4 py-2 rounded-full">
      <p className="text-xs text-emerald-300 tracking-widest uppercase inline-block mr-2">
        Last Update
      </p>
      <p className="text-sm text-white font-light tracking-wide inline-block">
        {lastUpdate}
      </p>
    </div>
  </div>
</nav>
);
};
export default Navbar;