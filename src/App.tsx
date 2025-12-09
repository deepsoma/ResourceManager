import { useState } from 'react';
import { RMSProvider } from './context/RMSContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Projects from './pages/Projects';
import DataSettings from './pages/DataSettings';

function App() {
  const [activePage, setActivePage] = useState<'dashboard' | 'employees' | 'projects' | 'settings'>('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'employees':
        return <Employees />;
      case 'projects':
        return <Projects />;
      case 'settings':
        return <DataSettings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <RMSProvider>
      <Layout activePage={activePage} onNavigate={setActivePage}>
        {renderPage()}
      </Layout>
    </RMSProvider>
  );
}

export default App;
