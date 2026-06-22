import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ROLES } from './data/initialData';
import Layout from './components/Layout';
import EmployeeView from './components/EmployeeView';
import ManagerView from './components/ManagerView';
import HRView from './components/HRView';
import Dashboard from './components/Dashboard';
import CLevelView from './components/CLevelView';

function AppContent() {
  const { currentUser } = useApp();
  const defaultTab = currentUser.roles.includes(ROLES.C_LEVEL) ? 'c_level'
    : currentUser.roles.includes(ROLES.HR) ? 'hr'
    : currentUser.roles.includes(ROLES.SECOND_LEVEL_MANAGER) ? 'second_level_manager'
    : currentUser.roles.includes(ROLES.MANAGER) ? 'manager'
    : 'employee';
  const [activeTab, setActiveTab] = useState(defaultTab);

  const handleTabChange = (tab) => setActiveTab(tab);

  return (
    <Layout activeTab={activeTab} onTabChange={handleTabChange}>
      {activeTab === 'c_level' && <CLevelView />}
      {activeTab === 'employee' && <EmployeeView />}
      {activeTab === 'manager' && <ManagerView role={ROLES.MANAGER} />}
      {activeTab === 'second_level_manager' && <ManagerView role={ROLES.SECOND_LEVEL_MANAGER} />}
      {activeTab === 'hr' && <HRView />}
      {activeTab === 'dashboard' && <Dashboard />}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
