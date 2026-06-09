import React, { useState } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { 
  Sliders, 
  Zap, 
  Flame, 
  Activity, 
  ShieldAlert, 
  CheckCircle,
  BarChart4
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function UVReactorSimulator() {
  const { telemetry, setQ, setFeedQuality, setUVProperties } = useSimulationStore();

  if (!telemetry) return null;

  // Local state for reactor sliders
  const [qVal, setQVal] = useState(telemetry.Q_set);
  const [turbVal, setTurbVal] = useState(telemetry.turbidity_out);
  const [ageVal, setAgeVal] = useState(telemetry.uvLampAge);

  const applyHydraulics = () => {
    setQ(qVal);
  };

  const applyTurbidity = () => {
    // Modify turbidity_in so that turbidity_out adjusts
    setFeedQuality({
      turbidity_in: turbVal * 5.0 // Since sand filter removes ~80%
    });
  };

  const applyLampAge = () => {
    setUVProperties({
      uvLampAge: ageVal
    });
  };

  // Safe water threshold check
  const isWaterSafe = telemetry.uvDisinfectionEfficiency >= 99.0 && telemetry.bacteriaAfter < 10;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center scada-page-header grid-glow">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider">UV Reactor Performance Simulator</h2>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">Pathogen log reduction & ultraviolet dose kinetics calculator</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Input Parameters Forms */}
        <div className="space-y-6">
          
          {/* Hydraulic exposure time */}
          <div className="scada-panel space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                Exposure Controls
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
                  min="0.5"
                  max="10"
                  step="0.5"
                  value={qVal}
                  onChange={(e) => setQVal(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-850 rounded appearance-none accent-cyan-550"
                />
              </div>

              <div className="p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl space-y-1 text-xs">
                <div className="flex justify-between font-bold text-slate-400">
                  <span>Exposure Volume:</span>
                  <span className="text-slate-700 dark:text-slate-250">50.0 Liters</span>
                </div>
                <div className="flex justify-between font-bold text-slate-400 mt-1">
                  <span>Calculated Retention Time:</span>
                  <span className="text-cyan-500 font-extrabold">{telemetry.uvExposureTime.toFixed(1)} seconds</span>
                </div>
              </div>
            </div>
          </div>

          {/* Water clarification/turbidity slider */}
          <div className="scada-panel space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                Suspended Turbidity
              </h3>
              <button onClick={applyTurbidity} className="text-[10px] font-black uppercase text-cyan-400 hover:underline">Apply</button>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-400">Filter Outlet Turbidity</span>
                  <span className="text-slate-700 dark:text-slate-200">{turbVal.toFixed(1)} NTU</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="10"
                  step="0.5"
                  value={turbVal}
                  onChange={(e) => setTurbVal(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-850 rounded appearance-none accent-cyan-550"
                />
              </div>
              
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl text-[10px] text-slate-500 leading-relaxed font-semibold">
                High turbidity blocks UV radiation waves from reaching bacteria cells, which increases shielding effects and reduces disinfection rates.
              </div>
            </div>
          </div>

          {/* UV Lamp Aging slider */}
          <div className="scada-panel space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Flame className="w-4 h-4 text-cyan-400" />
                UV Lamp Age
              </h3>
              <button onClick={applyLampAge} className="text-[10px] font-black uppercase text-cyan-400 hover:underline">Apply</button>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-400">Total Run hours</span>
                  <span className="text-slate-700 dark:text-slate-200">{ageVal.toFixed(0)} hours</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12000"
                  step="500"
                  value={ageVal}
                  onChange={(e) => setAgeVal(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-850 rounded appearance-none accent-cyan-550"
                />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl text-xs font-bold text-slate-400 flex justify-between">
                <span>Expected Lifetime:</span>
                <span className="text-slate-700 dark:text-slate-200">12,000 Hours</span>
              </div>
            </div>
          </div>

        </div>

        {/* Reactor Animation & Math Metrics (Right Panel) */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Glowing Reactor Chamber Simulation Visualizer */}
          <div className="scada-panel bg-slate-950 border-slate-850 p-6 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden grid-glow">
            <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-widest absolute top-4 left-6">
              Radiation Chamber Mimic
            </h3>

            {/* Glowing Bulb */}
            <div className="my-8 w-full max-w-md bg-slate-900 border-2 border-slate-850 rounded-2xl p-6 relative flex flex-col items-center justify-center">
              {telemetry.Q_actual > 0.5 ? (
                <motion.div 
                  className="absolute inset-0 bg-indigo-500/10 rounded-2xl pointer-events-none"
                  animate={{ opacity: [0.3, 0.7, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                ></motion.div>
              ) : null}

              {/* Reactor Pipe outline */}
              <div className="w-full h-12 border border-slate-800 rounded-lg bg-slate-950 relative flex items-center justify-center">
                {telemetry.Q_actual > 0.5 ? (
                  <motion.div 
                    className="w-[90%] h-5 bg-gradient-to-r from-indigo-500 via-purple-600 to-indigo-500 rounded-md shadow-2xl"
                    animate={{ opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                  ></motion.div>
                ) : (
                  <div className="w-[90%] h-3 bg-slate-800 rounded-md"></div>
                )}
              </div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-4">Quartz Sleeve & 55W Lamp Filament</span>
            </div>

            {/* Pathogen status check */}
            <div className={`p-4 rounded-xl border flex gap-3.5 items-start w-full ${
              isWaterSafe 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-550 dark:text-emerald-450' 
                : 'bg-rose-500/10 border-rose-500/20 text-rose-550 dark:text-rose-450'
            }`}>
              {isWaterSafe ? (
                <>
                  <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  <div className="text-xs space-y-0.5">
                    <strong className="font-extrabold block uppercase tracking-wider">DISINFECTION TARGET SATISFIED</strong>
                    <p className="font-semibold leading-relaxed">Bacteria levels have been reduced under standard regulations (Pathogen count &lt; 10 CFU/100mL).</p>
                  </div>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-5 h-5 flex-shrink-0 animate-bounce" />
                  <div className="text-xs space-y-0.5">
                    <strong className="font-extrabold block uppercase tracking-wider">MICROBIOLOGICAL RISK WARNING</strong>
                    <p className="font-semibold leading-relaxed">Disinfection dose is insufficient. UV lamp age or turbidity leakage is reducing inactivation efficacy.</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Calculative Metrics Block */}
          <div className="scada-panel">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-3 mb-4 flex items-center gap-2">
              <BarChart4 className="w-4 h-4 text-cyan-400" />
              UV Mathematical Calculator
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Calculated Dose</span>
                <span className="text-2xl font-black text-slate-800 dark:text-white">
                  {telemetry.uvDose.toFixed(1)}
                </span>
                <span className="text-[10px] font-bold text-slate-400 block mt-0.5">mJ/cm²</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Disinfection Efficiency</span>
                <span className="text-2xl font-black text-emerald-500">
                  {telemetry.uvDisinfectionEfficiency.toFixed(2)}%
                </span>
                <span className="text-[10px] font-bold text-slate-400 block mt-0.5">Pathogen Inactivation</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Pathogen Before UV</span>
                <span className="text-2xl font-black text-rose-500">
                  {telemetry.bacteriaBefore}
                </span>
                <span className="text-[10px] font-bold text-slate-400 block mt-0.5">CFU/100mL</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Pathogen After UV</span>
                <span className="text-2xl font-black text-emerald-500">
                  {telemetry.bacteriaAfter}
                </span>
                <span className="text-[10px] font-bold text-slate-400 block mt-0.5">CFU/100mL (Target: &lt;10)</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
