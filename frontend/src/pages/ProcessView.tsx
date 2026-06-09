import React, { useState } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { useAuthStore } from '../store/useAuthStore';
import WaterFlowDiagram from '../components/WaterFlowDiagram';
import { Play, Pause, Gauge, Settings, ShieldAlert, Cpu } from 'lucide-react';

export default function ProcessView() {
  const { user } = useAuthStore();
  const { telemetry, setQ, toggleSimulation, triggerBackwash } = useSimulationStore();
  const [sliderQ, setSliderQ] = useState(telemetry?.Q_set || 6.5);

  if (!telemetry) return null;

  const {
    isRunning,
    isBackwashing,
    Q_set,
    Q_actual,
    cloggingIndex,
    deltaP,
    filterStatus,
    uvIntensity,
    uvDisinfectionEfficiency,
    pressureInlet,
    pressureOutlet,
    operatingTimeHours
  } = telemetry;

  const handleQChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setSliderQ(val);
    setQ(val);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center scada-page-header grid-glow">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider">Process Mimic & Control HMI</h2>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">Interactive pilot plant piping and instrumentation diagram (P&ID)</p>
        </div>
      </div>

      {/* Primary Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Full Interactive P&ID Mimic Diagram */}
        <div className="lg:col-span-2 space-y-6">
          <WaterFlowDiagram 
            telemetry={telemetry}
            onTogglePump={() => toggleSimulation(!isRunning)}
            onTriggerBackwash={() => triggerBackwash(user?.name || 'Operator')}
            interactive={true}
          />
        </div>

        {/* Real-time Controllers Interface Panel */}
        <div className="space-y-6">
          
          {/* Hydraulic Pump & Flow Controller */}
          <div className="scada-panel space-y-4">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              Hydraulic Flow Controller
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
                <span>SET FLOW RATE (Q)</span>
                <span className="text-cyan-500 font-black text-sm">{sliderQ.toFixed(1)} m³/h</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={sliderQ}
                onChange={handleQChange}
                disabled={isBackwashing || !isRunning}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-water-500 disabled:opacity-35"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                <span>0.0 m³/h (Min)</span>
                <span>10.0 m³/h (Max)</span>
              </div>
            </div>

            {/* Actual telemetry readouts */}
            <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-semibold">Pump Status:</span>
                <span className={`font-black uppercase tracking-wide ${isRunning && Q_actual > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {isBackwashing ? 'REVERSE FLUSH' : isRunning && Q_actual > 0 ? 'RUNNING' : 'STOPPED'}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-semibold">Actual Flow rate:</span>
                <span className="font-extrabold text-slate-800 dark:text-slate-200">{Q_actual.toFixed(2)} m³/h</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-semibold">Flow Set-point:</span>
                <span className="font-extrabold text-slate-800 dark:text-slate-200">{Q_set.toFixed(2)} m³/h</span>
              </div>
            </div>
          </div>

          {/* Instrumentation Valve Mimic States */}
          <div className="scada-panel space-y-4">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Settings className="w-4 h-4 text-cyan-400" />
              Pilot Valve Configuration
            </h3>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">V-101 (Feed Tank Outlet):</span>
                <span className={`font-extrabold uppercase px-2 py-0.5 rounded text-[10px] ${isRunning ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                  {isRunning ? 'OPEN' : 'CLOSED'}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">V-201 (Filter Inlet):</span>
                <span className={`font-extrabold uppercase px-2 py-0.5 rounded text-[10px] ${isRunning && !isBackwashing ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                  {isRunning && !isBackwashing ? 'OPEN' : 'CLOSED'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">V-202 (Backwash Drain):</span>
                <span className={`font-extrabold uppercase px-2 py-0.5 rounded text-[10px] ${isBackwashing ? 'bg-emerald-500/10 text-emerald-500 animate-pulse' : 'bg-rose-500/10 text-rose-500'}`}>
                  {isBackwashing ? 'OPEN' : 'CLOSED'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">V-301 (UV Bypass Valve):</span>
                <span className="font-extrabold text-slate-400 uppercase px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800">
                  CLOSED
                </span>
              </div>
            </div>
          </div>

          {/* Plant Warnings & Alarms Check */}
          <div className="scada-panel space-y-4">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              Pilot Operational Safety
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">Differential Pressure (ΔP):</span>
                <span className={`font-black text-sm ${filterStatus === 'Critical' ? 'text-rose-500' : filterStatus === 'Warning' ? 'text-amber-500' : 'text-emerald-500'}`}>
                  {deltaP.toFixed(2)} bar
                </span>
              </div>
              
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">Clogging Index:</span>
                <span className="font-extrabold text-slate-700 dark:text-slate-200">{cloggingIndex.toFixed(1)} %</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">Total Runtime Hours:</span>
                <span className="font-extrabold text-slate-700 dark:text-slate-200">{operatingTimeHours.toFixed(1)} hours</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
