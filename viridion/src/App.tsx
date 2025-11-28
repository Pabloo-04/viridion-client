import { useState } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Schedule from './pages/Schedule';
import Inference from './pages/Inference';
type PageType = 'dashboard' | 'schedule' | 'inference';
function App() {
const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
const [lastUpdate] = useState<string>(new Date().toLocaleTimeString());
const renderPage = () => {
switch (currentPage) {
case 'dashboard':
return <Dashboard />;
case 'schedule':
return <Schedule />;
case 'inference':
return <Inference />;
default:
return <Dashboard />;
}
};
return (
<div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
<Navbar currentPage={currentPage} onNavigate={setCurrentPage} lastUpdate={lastUpdate} />
{renderPage()}
</div>
);
}
export default App;