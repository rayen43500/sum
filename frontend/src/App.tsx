import React, { useEffect, useState } from 'react';
import { useAuthStore } from './store/useAuthStore';
import { useSimulationStore } from './store/useSimulationStore';
import { useAlarmStore } from './store/useAlarmStore';

// Components
import Sidebar from './components/Sidebar';
import ThemeToggle from './components/ThemeToggle';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import ProcessView from './pages/ProcessView';
import FilterSimulator from './pages/FilterSimulator';
import UVReactorSimulator from './pages/UVReactorSimulator';
import WaterQualityLab from './pages/WaterQualityLab';
import MaintenanceAI from './pages/MaintenanceAI';
import AlarmHistory from './pages/AlarmHistory';
import SettingsPage from './pages/Settings';
import Reports from './pages/Reports';
import BackwashSimulator from './pages/BackwashSimulator';

import { Bell, Cpu, User } from 'lucide-react';

export default function App() {
  const { isAuthenticated, fetchMe, user } = useAuthStore();
  const { connectSocket, disconnectSocket, telemetry } = useSimulationStore();
  const { alarms, fetchAlarms } = useAlarmStore();
  const [currentView, setView] = useState('home');
  const [authView, setAuthView] = useState<'login' | 'register'>('login');

  // Verify authentication on boot
  useEffect(() => {
    fetchMe();
  }, []);

  // Connect WebSockets when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      connectSocket();
      fetchAlarms();
    } else {
      disconnectSocket();
    }
  }, [isAuthenticated]);

  const renderActiveView = () => {
    switch (currentView) {
      case 'home':
        return <Home setView={setView} />;
      case 'dashboard':
        return <Dashboard />;
      case 'process':
        return <ProcessView />;
      case 'filter':
        return <FilterSimulator />;
      case 'uv':
        return <UVReactorSimulator />;
      case 'water':
        return <WaterQualityLab />;
      case 'maintenance':
        return <MaintenanceAI />;
      case 'reports':
        return <Reports />;
      case 'history':
        return <AlarmHistory />; // Combines logs and alarms
      case 'settings':
        return <SettingsPage />;
      default:
        return <Home setView={setView} />;
    }
  };

  // 1. Unauthenticated views
  if (!isAuthenticated) {
    if (authView === 'register') {
      return <Register onLoginNavigate={() => setAuthView('login')} />;
    }
    return <Login onRegisterNavigate={() => setAuthView('register')} />;
  }

  // 2. Authenticated layout structure
  return (
    <div className="flex bg-panel-light dark:bg-panel-dark min-h-screen text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {/* Sidebar Navigation */}
      <Sidebar currentView={currentView} setView={setView} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Topbar Controls */}
        <header className="h-16 px-8 border-b border-slate-200 dark:border-slate-850 flex items-center justify-between bg-panel-cardLight dark:bg-panel-cardDark sticky top-0 z-35 shadow-sm shadow-slate-100 dark:shadow-none">
          <div className="flex items-center gap-3">
            <Cpu className="w-5 h-5 text-water-500 animate-pulse" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">
              Terminal: <strong className="text-slate-700 dark:text-white">ST-01</strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Alarm bell indicator */}
            {telemetry?.alarms && telemetry.alarms.length > 0 && (
              <div 
                onClick={() => setView('history')}
                className="relative p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-lg cursor-pointer transition-all animate-bounce"
                title={`${telemetry.alarms.length} Active Alarms`}
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white font-extrabold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center">
                  {telemetry.alarms.length}
                </span>
              </div>
            )}

            {/* Theme selector */}
            <ThemeToggle />

            {/* User credentials */}
            <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-4">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-none">{user?.name}</p>
                <span className="text-[9px] font-bold text-slate-450 uppercase tracking-widest">{user?.role}</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-350">
                <User className="w-4 h-4" />
              </div>
            </div>
          </div>
        </header>

        {/* View container */}
        <main className="p-8 max-w-7xl w-full mx-auto flex-1 overflow-y-auto">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}
