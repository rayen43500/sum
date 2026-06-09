import React, { useState } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { 
  Sliders, 
  Gauge, 
  BarChart2, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  HelpCircle,
  TrendingUp
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';

export default function FilterSimulator() {
  const { telemetry, historyData, setQ, setFeedQuality, setFilterProperties } = useSimulationStore();

  if (!telemetry) return null;

  // Local state for configuration sliders
  const [qVal, setQVal] = useState(telemetry.Q_set);
  const [mesVal, setMesVal] = useState(telemetry.mes_in);
  const [turbVal, setTurbVal] = useState(telemetry.turbidity_in);
  const [sandVal, setSandVal] = useState(telemetry.sandDiameter);
  const [heightVal, setHeightVal] = useState(telemetry.bedHeight);
  const [areaVal, setAreaVal] = useState(telemetry.filterArea);

  const applyHydraulics = () => {
    setQ(qVal);
  };

  const applyWaterQuality = () => {
    setFeedQuality({
      mes_in: mesVal,
      turbidity_in: turbVal
    });
  };

  const applyFilterSpecs = () => {
    setFilterProperties({
      sandDiameter: sandVal,
      bedHeight: heightVal,
      filterArea: areaVal
    });
  };

  const getDiagnostics = () => {
    const dp = telemetry.deltaP;
    if (dp < 0.3) {
      return {
        mode: 'NORMAL MODE',
        color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
        icon: CheckCircle,
        desc: 'Differential pressure is within nominal tolerances.',
        rec: 'Continue standard filtration operations.'
      };
    } else if (dp < 0.5) {
      return {
        mode: 'WARNING MODE',
        color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
        icon: AlertTriangle,
        desc: 'Sand bed clogging load is high. Pressure drop is exceeding standard limits.',
        rec: 'Prepare backwash sequence. Monitor turbidity leakage.'
      };
    } else {
      return {
        mode: 'CRITICAL MODE',
        color: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
        icon: XCircle,
        desc: 'Sand bed is severely clogged. Risk of particle breakthrough and structural damage.',
        rec: 'STOP FILTRATION IMMEDIATELY AND EXECUTE BACKWASH CYCLE.'
      };
    }
  };

  const diag = getDiagnostics();
  const DiagIcon = diag.icon;

  // Calculate current efficiency metrics
  const mesEff = ((telemetry.mes_in - telemetry.mes_out) / telemetry.mes_in) * 100;
  const turbEff = ((telemetry.turbidity_in - telemetry.turbidity_out) / telemetry.turbidity_in) * 100;

  // Prepare chart dataset from history
  const chartData = historyData.map((h) => ({
    time: new Date(h.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    'Delta P (bar)': h.deltaP,
    'Clogging Index (%)': h.cloggingIndex,
    'MES Efficiency (%)': ((h.mes_in - h.mes_out) / h.mes_in) * 100
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center scada-page-header grid-glow">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider">Filter Performance Simulator</h2>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">Mathematical sandbox for sand bed hydraulic degradation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Simulator Forms (Left Panel) */}
        <div className="space-y-6">
          
          {/* Hydraulic Configurations */}
          <div className="scada-panel space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                Hydraulic Settings
              </h3>
              <button onClick={applyHydraulics} className="text-[10px] font-black uppercase text-cyan-400 hover:underline">Apply</button>
            </div>
            
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-400">Flow rate Q</span>
                  <span className="text-slate-700 dark:text-slate-200">{qVal.toFixed(1)} m³/h</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={qVal}
                  onChange={(e) => setQVal(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-850 rounded appearance-none accent-cyan-550"
                />
              </div>
            </div>
          </div>

          {/* Water Quality Feed Configurations */}
          <div className="scada-panel space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-cyan-400" />
                Feed Quality (Inlet)
              </h3>
              <button onClick={applyWaterQuality} className="text-[10px] font-black uppercase text-cyan-400 hover:underline">Apply</button>
            </div>

            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-400">Suspended Solids (MES)</span>
                  <span className="text-slate-700 dark:text-slate-200">{mesVal.toFixed(0)} mg/L</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={mesVal}
                  onChange={(e) => setMesVal(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-850 rounded appearance-none accent-cyan-550"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-400">Turbidity</span>
                  <span className="text-slate-700 dark:text-slate-200">{turbVal.toFixed(0)} NTU</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={turbVal}
                  onChange={(e) => setTurbVal(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-850 rounded appearance-none accent-cyan-550"
                />
              </div>
            </div>
          </div>

          {/* Filter Media Physical specs */}
          <div className="scada-panel space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Gauge className="w-4 h-4 text-cyan-400" />
                Filter Characteristics
              </h3>
              <button onClick={applyFilterSpecs} className="text-[10px] font-black uppercase text-cyan-400 hover:underline">Apply</button>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-400">Sand Grain Diameter</span>
                  <span className="text-slate-700 dark:text-slate-200">{sandVal.toFixed(1)} mm</span>
                </div>
                <input
                  type="range"
                  min="0.3"
                  max="1.5"
                  step="0.1"
                  value={sandVal}
                  onChange={(e) => setSandVal(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-850 rounded appearance-none accent-cyan-550"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-400">Filter Bed Height</span>
                  <span className="text-slate-700 dark:text-slate-200">{heightVal.toFixed(1)} m</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={heightVal}
                  onChange={(e) => setHeightVal(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-850 rounded appearance-none accent-cyan-550"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-400">Filtration Area</span>
                  <span className="text-slate-700 dark:text-slate-200">{areaVal.toFixed(1)} m²</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.1"
                  value={areaVal}
                  onChange={(e) => setAreaVal(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-850 rounded appearance-none accent-cyan-550"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Math Models & Diagnostics (Right Panels) */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Intelligent Decision System Diagnosis */}
          <div className={`scada-panel border ${diag.color} p-5 flex flex-col sm:flex-row gap-4 items-start rounded-2xl transition-all duration-300`}>
            <div className="p-3 bg-slate-950/20 rounded-xl">
              <DiagIcon className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-black uppercase tracking-wider">{diag.mode}</span>
              <p className="text-sm font-bold text-slate-800 dark:text-white leading-snug">{diag.desc}</p>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-2">
                Recommendation: <strong className="text-slate-750 dark:text-slate-200">{diag.rec}</strong>
              </div>
            </div>
          </div>

          {/* Mathematical Model Outputs */}
          <div className="scada-panel">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              Mathematical Model Diagnostics
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Pressure Loss (ΔP)</span>
                <span className="text-2xl font-black text-slate-800 dark:text-white">
                  {telemetry.deltaP.toFixed(2)}
                </span>
                <span className="text-[10px] font-bold text-slate-400 block mt-0.5">bar</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Clogging Index (CI)</span>
                <span className="text-2xl font-black text-slate-800 dark:text-white">
                  {telemetry.cloggingIndex.toFixed(0)}%
                </span>
                <span className="text-[10px] font-bold text-slate-400 block mt-0.5">Limit: 100%</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">MES Removal Efficiency</span>
                <span className="text-2xl font-black text-emerald-500">
                  {mesEff.toFixed(1)}%
                </span>
                <span className="text-[10px] font-bold text-slate-400 block mt-0.5">TSS Filtration</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Turbidity Efficiency</span>
                <span className="text-2xl font-black text-emerald-500">
                  {turbEff.toFixed(1)}%
                </span>
                <span className="text-[10px] font-bold text-slate-400 block mt-0.5">Clarification</span>
              </div>
            </div>
          </div>

          {/* Line charts mapping hydraulic degradation */}
          <div className="scada-panel">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                Hydraulic Degradation Telemetry
              </h3>
            </div>

            <div className="h-[250px] w-full">
              {chartData.length < 2 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs font-bold">
                  Telemetry accumulating. Please run process to view live line charts.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={9} />
                    <YAxis stroke="#64748b" fontSize={9} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="Delta P (bar)" stroke="#06b6d4" strokeWidth={2} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="Clogging Index (%)" stroke="#f59e0b" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
