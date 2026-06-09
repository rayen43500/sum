import React from 'react';
import { 
  LayoutDashboard, 
  Eye, 
  Activity, 
  Zap, 
  Droplet, 
  Wrench, 
  FileText, 
  History, 
  Settings, 
  LogOut,
  ShieldCheck,
  Cpu,
  Home
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useSimulationStore } from '../store/useSimulationStore';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
}

export default function Sidebar({ currentView, setView }: SidebarProps) {
  const { user, logout } = useAuthStore();
  const { isConnected, telemetry } = useSimulationStore();

  const navItems = [
    { id: 'home', name: 'Accueil', icon: Home, roles: ['Admin', 'Engineer', 'Operator'] },
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Engineer', 'Operator'] },
    { id: 'process', name: 'Process View', icon: Eye, roles: ['Admin', 'Engineer', 'Operator'] },
    { id: 'filter', name: 'Sand Filter', icon: Activity, roles: ['Admin', 'Engineer', 'Operator'] },
    { id: 'uv', name: 'UV Reactor', icon: Zap, roles: ['Admin', 'Engineer', 'Operator'] },
    { id: 'water', name: 'Water Quality', icon: Droplet, roles: ['Admin', 'Engineer', 'Operator'] },
    { id: 'maintenance', name: 'Maintenance', icon: Wrench, roles: ['Admin', 'Engineer', 'Operator'] },
    { id: 'reports', name: 'Reports', icon: FileText, roles: ['Admin', 'Engineer'] },
    { id: 'history', name: 'History', icon: History, roles: ['Admin', 'Engineer', 'Operator'] },
    { id: 'settings', name: 'Settings', icon: Settings, roles: ['Admin', 'Engineer', 'Operator'] },
  ];

  const filteredItems = navItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  const getStatusColor = () => {
    if (telemetry?.isBackwashing) return 'bg-orange-500';
    if (!telemetry?.isRunning) return 'bg-yellow-500';
    return 'bg-emerald-500';
  };

  const getStatusLabel = () => {
    if (telemetry?.isBackwashing) return 'BACKWASH';
    if (!telemetry?.isRunning) return 'PAUSED';
    return 'FILTERING';
  };

  return (
    <aside className="w-64 bg-sidebar-light dark:bg-sidebar-dark text-slate-300 flex flex-col justify-between border-r border-slate-200 dark:border-slate-800 h-screen sticky top-0">
      {/* Brand Header */}
      <div>
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="p-2 bg-water-600 rounded-lg text-white">
            <Cpu className="w-6 h-6 animate-pulse-slow" />
          </div>
          <div>
            <h1 className="font-bold text-white tracking-wider text-lg">AQUA<span className="text-cyan-400">TWIN</span></h1>
            <p className="text-xs text-slate-500 font-semibold tracking-wide">DIGITAL TWIN V1.0</p>
          </div>
        </div>

        {/* Real-time Status Heartbeat */}
        <div className="px-6 py-4 border-b border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`w-3.5 h-3.5 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-rose-500'} animate-ping absolute`}></span>
            <span className={`w-3.5 h-3.5 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-rose-500'} relative`}></span>
            <span className="text-xs font-semibold tracking-wide uppercase">
              {isConnected ? 'Live Telemetry' : 'Offline'}
            </span>
          </div>
          {isConnected && (
            <span className={`text-[10px] px-2 py-0.5 rounded font-black text-white ${getStatusColor()}`}>
              {getStatusLabel()}
            </span>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-150 ${
                  isActive 
                    ? 'bg-water-600 text-white shadow-md shadow-water-900/30' 
                    : 'hover:bg-slate-800/60 hover:text-white text-slate-400'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                {item.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-900/40 border border-slate-850">
          <div className="p-2 bg-slate-800 rounded-lg text-cyan-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-white truncate leading-tight">{user?.name}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{user?.role} ID: {user?.engineerId}</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full mt-3 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Log Out
        </button>
      </div>
    </aside>
  );
}
