import React from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { useAuthStore } from '../store/useAuthStore';
import SCADAIndicator from '../components/SCADAIndicator';
import WaterFlowDiagram from '../components/WaterFlowDiagram';
import { 
  Wind, 
  Gauge, 
  Droplet, 
  Zap, 
  AlertTriangle, 
  CheckCircle,
  Play,
  Pause,
  RefreshCw
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { 
    telemetry, 
    historyData, 
    toggleSimulation, 
    triggerBackwash 
  } = useSimulationStore();

  if (!telemetry) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-4">
        <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
        <p className="text-slate-400 font-bold uppercase tracking-wider text-xs">Waiting for telemetry connection...</p>
      </div>
    );
  }

  const {
    isRunning,
    isBackwashing,
    Q_actual,
    deltaP,
    cloggingIndex,
    filterStatus,
    mes_out,
    dco_out,
    dbo5_out,
    turbidity_out,
    uvIntensity,
    uvLampAge,
    uvTemperature,
    uvDisinfectionEfficiency,
    pressureInlet,
    pressureOutlet,
    alarms
  } = telemetry;

  // Compile history arrays for sparklines
  const qHistory = historyData.map(h => h.Q_actual);
  const dpHistory = historyData.map(h => h.deltaP);
  const turbHistory = historyData.map(h => h.turbidity_out);
  const uvHistory = historyData.map(h => h.uvIntensity);

  // Sand filter health calculation
  // Health is represented as 100 - CloggingIndex. So clogging index 0-40% = health 60-100% (Excellent).
  // Health matches the filter status: excellent is clogging index < 40%, Warning is 40-80%, Critical is >80%.
  const getFilterHealthLabel = () => {
    if (cloggingIndex <= 40) return 'Excellent';
    if (cloggingIndex <= 80) return 'Warning';
    return 'Critical';
  };

  const getFilterHealthStatus = (): 'Normal' | 'Warning' | 'Critical' => {
    if (cloggingIndex <= 40) return 'Normal';
    if (cloggingIndex <= 80) return 'Warning';
    return 'Critical';
  };

  // Flow status logic
  const getFlowStatus = (): 'Normal' | 'Warning' | 'Critical' => {
    if (Q_actual === 0) return 'Critical';
    if (Q_actual > 8.0 || Q_actual < 4.0) return 'Warning';
    return 'Normal';
  };

  const getFlowLabel = () => {
    if (Q_actual === 0) return 'Stopped';
    if (Q_actual > 8.0) return 'High Flow';
    if (Q_actual < 4.0) return 'Low Flow';
    return 'Stable';
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 scada-page-header grid-glow">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider">SCADA Telemetry Overview</h2>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">Real-Time Simulation Monitoring Panel</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => toggleSimulation(!isRunning)}
            className={`flex items-center gap-2 font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider border cursor-pointer transition-all ${
              isRunning 
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/25' 
                : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/25'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" />
                Stop Engine
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Resume Engine
              </>
            )}
          </button>

          <button
            onClick={() => triggerBackwash(user?.name || 'Operator')}
            disabled={isBackwashing || cloggingIndex < 20}
            className="flex items-center gap-2 font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider bg-cyan-600/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/25 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
          >
            <RefreshCw className="w-4 h-4 animate-spin-slow" />
            Force Backwash
          </button>
        </div>
      </div>

      {/* Main SCADA Indicators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* CARD 1: Flow Rate */}
        <SCADAIndicator
          title="Feed Flow Rate"
          value={Q_actual}
          unit="m³/h"
          status={getFilterHealthStatus() === 'Critical' ? 'Critical' : getFlowStatus()}
          statusLabel={getFlowLabel()}
          history={qHistory}
          icon={Wind}
        />

        {/* CARD 2: Sand Filter */}
        <SCADAIndicator
          title={`Sand Filter Bed (${cloggingIndex.toFixed(0)}%)`}
          value={deltaP}
          unit="bar"
          status={getFilterHealthStatus()}
          statusLabel={getFilterHealthLabel()}
          history={dpHistory}
          icon={Gauge}
        />

        {/* CARD 3: Water Quality */}
        <SCADAIndicator
          title="Turbidity Outlet"
          value={turbidity_out}
          unit="NTU"
          status={turbidity_out > 5.0 ? 'Warning' : 'Normal'}
          statusLabel={turbidity_out > 5.0 ? 'Turbid' : 'Clear'}
          history={turbHistory}
          icon={Droplet}
        />

        {/* CARD 4: UV Reactor */}
        <SCADAIndicator
          title="UV Intensity"
          value={uvIntensity}
          unit="%"
          status={uvIntensity < 90 ? 'Warning' : 'Normal'}
          statusLabel={uvIntensity < 90 ? 'Low Radiation' : 'Excellent'}
          history={uvHistory}
          icon={Zap}
        />
      </div>

      {/* Auxiliary Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Detailed Sand Filter + UV stats */}
        <div className="scada-panel space-y-4">
          <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Pilot Instrumentation Subsystems</h3>
          
          <div className="grid grid-cols-2 gap-4">
            {/* Filter Pressures */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Inlet / Outlet Pressures</span>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-semibold">P_in: <strong className="text-slate-700 dark:text-white">{pressureInlet.toFixed(2)} bar</strong></span>
                <span className="text-slate-400 font-semibold">P_out: <strong className="text-slate-700 dark:text-white">{pressureOutlet.toFixed(2)} bar</strong></span>
              </div>
            </div>

            {/* Pathogen reduction */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Disinfection Efficiency</span>
              <div className="text-sm text-slate-700 dark:text-white font-extrabold flex items-center justify-between">
                <span>E.coli Log-Red:</span>
                <span className="text-cyan-500">{telemetry.uvLogReduction.toFixed(2)} Log</span>
              </div>
            </div>

            {/* Water quality details */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850 col-span-2 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Lab telemetry (Outlet)</span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block font-bold">MES (TSS)</span>
                  <span className="font-extrabold text-slate-700 dark:text-slate-200">{mes_out.toFixed(1)} mg/L</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">COD (DCO)</span>
                  <span className="font-extrabold text-slate-700 dark:text-slate-200">{dco_out.toFixed(1)} mg/L</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">BOD5 (DBO5)</span>
                  <span className="font-extrabold text-slate-700 dark:text-slate-200">{dbo5_out.toFixed(1)} mg/L</span>
                </div>
              </div>
            </div>

            {/* UV properties */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850 col-span-2 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">UV Chamber Telemetries</span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block font-bold">Lamp Power</span>
                  <span className="font-extrabold text-slate-700 dark:text-slate-200">55 W (254nm)</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">Lamp Age</span>
                  <span className="font-extrabold text-slate-700 dark:text-slate-200">{uvLampAge.toFixed(0)} hrs</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">Chamber Temp</span>
                  <span className="font-extrabold text-slate-700 dark:text-slate-200">{uvTemperature.toFixed(1)} °C</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ALARM SYSTEM OVERVIEW */}
        <div className="scada-panel flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Active Alarms Panel
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded font-black text-white bg-slate-800 dark:bg-slate-900">
                {alarms.length} ACTIVE
              </span>
            </div>

            <div className="space-y-2 overflow-y-auto max-h-[220px]">
              {alarms.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-850 rounded-xl">
                  <CheckCircle className="w-10 h-10 text-emerald-500 mb-2" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-250 uppercase tracking-wider">All Subsystems Nominal</p>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">No critical alerts detected in digital twin.</p>
                </div>
              ) : (
                alarms.map((alarm, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-xl border text-xs flex justify-between items-center ${
                      alarm.severity === 'Critical'
                        ? 'bg-rose-500/10 border-rose-500/20 text-rose-450 dark:text-rose-400'
                        : 'bg-amber-500/10 border-amber-500/20 text-amber-550 dark:text-amber-450'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold uppercase tracking-wide">{alarm.code}</span>
                        <span className="font-bold text-[10px] tracking-wide uppercase px-1.5 py-0.2 rounded bg-slate-950/20">
                          {alarm.severity}
                        </span>
                      </div>
                      <p className="font-semibold text-slate-700 dark:text-slate-250 mt-1">{alarm.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-4 uppercase tracking-wider text-center border-t border-slate-150 dark:border-slate-800 pt-3">
            Alarm limits configured inside the settings module
          </div>
        </div>
      </div>

      {/* Main Process Diagram HMI */}
      <WaterFlowDiagram 
        telemetry={telemetry}
        onTogglePump={() => toggleSimulation(!isRunning)}
        onTriggerBackwash={() => triggerBackwash(user?.name || 'Operator')}
        interactive={true}
      />
    </div>
  );
}
