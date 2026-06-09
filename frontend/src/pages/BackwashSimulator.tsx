import React from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { useAuthStore } from '../store/useAuthStore';
import { 
  Play, 
  RotateCw, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  TrendingDown
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';

export default function BackwashSimulator() {
  const { user } = useAuthStore();
  const { telemetry, triggerBackwash } = useSimulationStore();

  if (!telemetry) return null;

  const {
    isBackwashing,
    backwashStep,
    backwashProgress,
    cloggingIndex,
    deltaP
  } = telemetry;

  const handleStartBackwash = () => {
    triggerBackwash(user?.name || 'System Engineer');
  };

  const steps = [
    { num: 1, title: 'Stop Filtration', desc: 'Closing filtration valves V-201 and shutting down feed pump P-101.' },
    { num: 2, title: 'Reverse Water Flow', desc: 'Opening backwash drain valve V-202 and running reverse flushing pump.' },
    { num: 3, title: 'Remove Accumulated Particles', desc: 'Fluidizing the sand bed media. Discharging accumulated particles through the washwater drain.' },
    { num: 4, title: 'Restart System', desc: 'Realigning filtration valves, shutting down wash pumps, and recalibrating baseline Delta P.' }
  ];

  // Hardcoded comparison metrics from standard backwash runs
  const comparisonData = [
    {
      name: 'Delta P (bar)',
      'Before Backwash': 0.60,
      'After Backwash': 0.10
    },
    {
      name: 'Clogging (%)',
      'Before Backwash': 100,
      'After Backwash': 0
    },
    {
      name: 'Efficiency (%)',
      'Before Backwash': 52,
      'After Backwash': 80
    }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center scada-page-header grid-glow">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider">Backwash Digital Simulation</h2>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">Automated hydraulic flushing sequence control panel</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Animated Sequence Panel */}
        <div className="scada-panel space-y-6">
          <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              Automated Cleaning Sequence
            </h3>
            {!isBackwashing && (
              <button
                onClick={handleStartBackwash}
                className="scada-button-primary flex items-center gap-1.5 text-xs font-black cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                START BACKWASH
              </button>
            )}
          </div>

          {isBackwashing ? (
            <div className="space-y-6">
              {/* Active Step Progress Gauge */}
              <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-cyan-400">
                  <span className="uppercase tracking-wide">STAGE {backwashStep} OF 4 ACTIVE</span>
                  <span>{backwashProgress}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-850 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${backwashProgress}%` }}
                  ></div>
                </div>
              </div>

              {/* Steps checklist */}
              <div className="space-y-4">
                {steps.map((step) => {
                  const isActive = backwashStep === step.num;
                  const isCompleted = backwashStep > step.num;
                  return (
                    <div 
                      key={step.num}
                      className={`p-3.5 rounded-xl border flex gap-3.5 items-start transition-all duration-200 ${
                        isActive 
                          ? 'bg-slate-50 dark:bg-slate-900 border-cyan-500/35 text-cyan-450 dark:text-cyan-400' 
                          : isCompleted 
                            ? 'bg-slate-950/20 border-slate-850 text-slate-450 dark:text-slate-500' 
                            : 'bg-transparent border-slate-850 text-slate-400 opacity-40'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg border text-xs font-black ${
                        isActive ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-slate-900 border-slate-800'
                      }`}>
                        {step.num}
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="font-extrabold text-sm text-slate-700 dark:text-slate-200">{step.title}</h4>
                        <p className="text-xs leading-relaxed font-semibold">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-850 rounded-xl space-y-3">
              <RotateCw className="w-12 h-12 text-slate-400 dark:text-slate-500" />
              <div>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Flushing Cycle Idle</p>
                <p className="text-[10px] text-slate-400 font-bold max-w-xs mx-auto mt-1">
                  Once differential pressure exceeds 0.5 bar, trigger backwashing to restore sand filtration performance.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Before / After statistics and Bar Chart */}
        <div className="space-y-6">
          
          {/* Recovery comparison dashboard cards */}
          <div className="scada-panel space-y-4">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Hydraulic Performance Restoration
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-rose-500/10 border border-rose-550/20 text-rose-550 dark:text-rose-400 rounded-xl">
                <span className="text-[10px] font-bold uppercase tracking-wider block mb-1">Pre-Flushing Loss</span>
                <span className="text-2xl font-black">0.60 bar</span>
                <span className="text-[10px] font-bold block mt-0.5">Clogging: 100%</span>
              </div>

              <div className="p-4 bg-emerald-500/10 border border-emerald-550/20 text-emerald-550 dark:text-emerald-400 rounded-xl">
                <span className="text-[10px] font-bold uppercase tracking-wider block mb-1">Post-Flushing Loss</span>
                <span className="text-2xl font-black">0.10 bar</span>
                <span className="text-[10px] font-bold block mt-0.5">Clogging: 0.0%</span>
              </div>
            </div>
          </div>

          {/* Bar Chart comparing parameters */}
          <div className="scada-panel">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <TrendingDown className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                Cleaning Cycle Metrics Comparison
              </h3>
            </div>

            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
                  <YAxis stroke="#64748b" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="Before Backwash" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="After Backwash" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
