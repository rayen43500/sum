import React from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Activity, Zap, CheckCircle, AlertTriangle } from 'lucide-react';

interface WaterFlowDiagramProps {
  telemetry: any;
  onTogglePump?: () => void;
  onTriggerBackwash?: () => void;
  interactive?: boolean;
}

export default function WaterFlowDiagram({
  telemetry,
  onTogglePump,
  onTriggerBackwash,
  interactive = false
}: WaterFlowDiagramProps) {
  if (!telemetry) return null;

  const {
    isRunning,
    isBackwashing,
    backwashStep,
    backwashProgress,
    Q_actual,
    cloggingIndex,
    deltaP,
    filterStatus,
    uvIntensity,
    uvDisinfectionEfficiency,
    turbidity_out,
    pressureInlet,
    pressureOutlet
  } = telemetry;

  // Compute status colors
  const getFilterColor = () => {
    if (isBackwashing) {
      if (backwashStep === 3) return '#06b6d4'; // Flushing cyan
      return '#64748b'; // Inactive slate
    }
    if (filterStatus === 'Critical') return '#ef4444'; // Red
    if (filterStatus === 'Warning') return '#f59e0b'; // Orange
    return '#10b981'; // Green
  };

  const isPumpActive = isRunning && Q_actual !== 0;

  // Determine line dash offset and stroke style based on flow
  const getPipeClass = (isBackwashPipe = false) => {
    if (!isRunning || Q_actual === 0) return 'stroke-slate-350 dark:stroke-slate-800';
    if (isBackwashing) {
      if (isBackwashPipe) {
        return 'stroke-cyan-500 [stroke-dasharray:6] animate-flow';
      }
      return 'stroke-slate-350 dark:stroke-slate-800';
    }
    if (!isBackwashPipe) {
      return 'stroke-blue-500 dark:stroke-sky-500 [stroke-dasharray:6] animate-flow';
    }
    return 'stroke-slate-350 dark:stroke-slate-800';
  };

  // Adjust flow speed based on flow rate Q
  const pipeSpeed = Q_actual > 0 ? `${12 / Q_actual}s` : '0s';

  return (
    <div className="scada-panel relative bg-slate-900 border border-slate-850 p-6 rounded-xl overflow-hidden grid-glow shadow-2xl">
      {/* SCADA Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b border-slate-800 pb-4">
        <div>
          <h3 className="font-bold text-white tracking-wide text-sm uppercase">Process Flow Mimic Diagram</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pilot Plant Instrumentation Overview</p>
        </div>

        {interactive && (
          <div className="flex items-center gap-3">
            <button
              onClick={onTogglePump}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                isRunning
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/35'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/35'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  PAUSE SIMULATION
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  START SIMULATION
                </>
              )}
            </button>

            <button
              onClick={onTriggerBackwash}
              disabled={isBackwashing || cloggingIndex < 20}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/35 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <Activity className="w-3.5 h-3.5" />
              {isBackwashing ? `BACKWASHING (${backwashProgress}%)` : 'START BACKWASH'}
            </button>
          </div>
        )}
      </div>

      {/* SVG Mimic Diagram */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 920 380"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="min-w-[800px] w-full mx-auto"
        >
          {/* Grid Background (embedded in SVG for layout alignment) */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
            </pattern>
            <linearGradient id="tankGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="uvGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#a855f7" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <rect width="920" height="380" fill="url(#grid)" rx="8" />

          {/* ==================== PIPELINE CONNECTIONS ==================== */}
          {/* Storage Tank to Pump */}
          <path d="M 110 240 L 170 240" strokeWidth="6" className={getPipeClass()} style={{ strokeDashoffset: isPumpActive ? 1 : 0 }} />
          
          {/* Pump to Sand Filter */}
          <path d="M 215 240 L 290 240 L 290 130 L 330 130" strokeWidth="6" className={getPipeClass()} />
          
          {/* Backwash Intake Pipe (Reverse) */}
          <path d="M 290 240 L 290 320 L 330 320" strokeWidth="6" className={getPipeClass(true)} />

          {/* Sand Filter to UV Reactor */}
          <path d="M 450 240 L 520 240" strokeWidth="6" className={getPipeClass()} />

          {/* UV Reactor to Outlet Tank */}
          <path d="M 660 240 L 730 240" strokeWidth="6" className={getPipeClass()} />

          {/* ==================== PILOT COMPONENTS ==================== */}

          {/* 1. Storage Tank */}
          <g transform="translate(30, 120)">
            {/* Outline */}
            <rect x="0" y="0" width="80" height="160" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="3" />
            {/* Water Level */}
            <motion.rect 
              x="3" 
              y={isPumpActive ? 50 : 25} 
              width="74" 
              height={isPumpActive ? 107 : 132} 
              rx="3" 
              fill="url(#tankGrad)"
              animate={{ height: isPumpActive ? [107, 109, 107] : 132 }}
              transition={{ repeat: Infinity, duration: 2 }}
            />
            {/* Labels */}
            <text x="40" y="-12" fill="#94a3b8" fontSize="11" fontWeight="bold" textAnchor="middle">STORAGE TANK</text>
            <text x="40" y="85" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">LT-001</text>
            <text x="40" y="105" fill="#e2e8f0" fontSize="11" fontWeight="extrabold" textAnchor="middle">{isPumpActive ? '72 %' : '88 %'}</text>
          </g>

          {/* 2. Feed Pump (impeller animation) */}
          <g transform="translate(170, 215)">
            <circle cx="25" cy="25" r="25" fill="#1e293b" stroke="#475569" strokeWidth="3" />
            <rect x="20" y="10" width="10" height="30" fill="#64748b" rx="2" />
            <motion.circle 
              cx="25" 
              cy="25" 
              r="12" 
              fill="none" 
              stroke="#06b6d4" 
              strokeWidth="3" 
              strokeDasharray="6 3"
              animate={isPumpActive ? { rotate: 360 } : {}}
              transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
            />
            {/* Running Indicator Status Light */}
            <circle cx="25" cy="-8" r="5" fill={isPumpActive ? '#10b981' : '#ef4444'} />
            <text x="25" y="-18" fill="#94a3b8" fontSize="10" fontWeight="bold" textAnchor="middle">FEED PUMP</text>
            <text x="25" y="44" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">P-101</text>
          </g>

          {/* 3. Sand Filter */}
          <g transform="translate(330, 70)">
            {/* Outline */}
            <rect x="0" y="0" width="120" height="240" rx="8" fill="#1e293b" stroke="#475569" strokeWidth="3" />
            {/* Sand Bed (Fades to red on clogging) */}
            <rect x="5" y="70" width="110" height="100" fill="#0f172a" />
            <motion.rect 
              x="5" 
              y="70" 
              width="110" 
              height="100" 
              fill={getFilterColor()} 
              opacity="0.85"
              animate={isBackwashing && backwashStep === 3 ? { opacity: [0.85, 0.4, 0.85] } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Sand texture dots */}
            <circle cx="20" cy="95" r="1.5" fill="#ffffff" opacity="0.3" />
            <circle cx="50" cy="115" r="1" fill="#ffffff" opacity="0.3" />
            <circle cx="85" cy="85" r="1.5" fill="#ffffff" opacity="0.3" />
            <circle cx="100" cy="135" r="1" fill="#ffffff" opacity="0.3" />
            <circle cx="35" cy="150" r="1.5" fill="#ffffff" opacity="0.3" />
            <circle cx="70" cy="140" r="1" fill="#ffffff" opacity="0.3" />

            <text x="60" y="-12" fill="#94a3b8" fontSize="11" fontWeight="bold" textAnchor="middle">SAND FILTER</text>
            <text x="60" y="40" fill="#e2e8f0" fontSize="10" fontWeight="bold" textAnchor="middle">F-201</text>
            
            {/* Backwash air/water valve representation */}
            <rect x="45" y="215" width="30" height="15" fill={isBackwashing ? '#06b6d4' : '#475569'} rx="2" />
            <text x="60" y="226" fill="#ffffff" fontSize="8" fontWeight="black" textAnchor="middle">V-202</text>

            {/* Pressure displays */}
            {/* Inlet Pressure */}
            <rect x="-60" y="30" width="50" height="30" fill="#0b0f19" stroke="#334155" strokeWidth="1.5" rx="3" />
            <text x="-35" y="44" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">PIN (bar)</text>
            <text x="-35" y="56" fill={filterStatus === 'Critical' ? '#ef4444' : '#e2e8f0'} fontSize="10" fontWeight="extrabold" textAnchor="middle">
              {pressureInlet.toFixed(2)}
            </text>

            {/* Outlet Pressure */}
            <rect x="130" y="160" width="50" height="30" fill="#0b0f19" stroke="#334155" strokeWidth="1.5" rx="3" />
            <text x="155" y="174" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">POUT (bar)</text>
            <text x="155" y="186" fill="#e2e8f0" fontSize="10" fontWeight="extrabold" textAnchor="middle">
              {pressureOutlet.toFixed(2)}
            </text>

            {/* Clogging status text */}
            <text x="60" y="125" fill="#ffffff" fontSize="14" fontWeight="black" textAnchor="middle" className="tracking-wide">
              {isBackwashing ? 'WASHING' : `${cloggingIndex.toFixed(0)}%`}
            </text>
            <text x="60" y="142" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">
              {isBackwashing ? `STEP ${backwashStep}/4` : 'CLOGGING'}
            </text>
          </g>

          {/* 4. UV Disinfection Reactor */}
          <g transform="translate(520, 195)">
            {/* Reactor Body */}
            <rect x="0" y="0" width="140" height="90" rx="8" fill="#1e293b" stroke="#475569" strokeWidth="3" />
            
            {/* UV Lamp Bulb (Glows bright purple if reactor is active) */}
            {isRunning && Q_actual > 0.5 ? (
              <motion.rect 
                x="15" 
                y="38" 
                width="110" 
                height="14" 
                rx="4" 
                fill="url(#uvGrad)"
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            ) : (
              <rect x="15" y="38" width="110" height="14" rx="4" fill="#334155" />
            )}

            {/* Core filament line */}
            <line x1="10" y1="45" x2="130" y2="45" stroke="#e2e8f0" strokeWidth="1.5" />
            
            <text x="70" y="-12" fill="#94a3b8" fontSize="11" fontWeight="bold" textAnchor="middle">UV DISINFECTION</text>
            <text x="70" y="24" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">R-301</text>
            <text x="70" y="72" fill="#e2e8f0" fontSize="9" fontWeight="bold" textAnchor="middle">
              I: {uvIntensity.toFixed(1)}% | Eff: {uvDisinfectionEfficiency.toFixed(2)}%
            </text>

            {/* UV Lamp radiation wave ripples */}
            {isRunning && Q_actual > 0.5 && (
              <>
                <motion.circle cx="70" cy="45" r="20" stroke="#a855f7" strokeWidth="1" fill="none" opacity="0.4" animate={{ r: [20, 45], opacity: [0.4, 0] }} transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }} />
                <motion.circle cx="70" cy="45" r="20" stroke="#a855f7" strokeWidth="1" fill="none" opacity="0.4" animate={{ r: [20, 45], opacity: [0.4, 0] }} transition={{ duration: 1.2, delay: 0.6, repeat: Infinity, ease: "easeOut" }} />
              </>
            )}
          </g>

          {/* 5. Treated Water Tank (Output Tank) */}
          <g transform="translate(730, 120)">
            {/* Outline */}
            <rect x="0" y="0" width="80" height="160" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="3" />
            {/* Water Level (fills slowly as system runs) */}
            <motion.rect 
              x="3" 
              y={isRunning ? 40 : 60} 
              width="74" 
              height={isRunning ? 117 : 97} 
              rx="3" 
              fill="url(#tankGrad)"
              animate={{ height: isRunning ? [117, 119, 117] : 97 }}
              transition={{ repeat: Infinity, duration: 2 }}
            />
            {/* Labels */}
            <text x="40" y="-12" fill="#94a3b8" fontSize="11" fontWeight="bold" textAnchor="middle">TREATED WATER</text>
            <text x="40" y="85" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">LT-002</text>
            <text x="40" y="105" fill="#e2e8f0" fontSize="11" fontWeight="extrabold" textAnchor="middle">{isRunning ? '79 %' : '62 %'}</text>
          </g>
        </svg>
      </div>

      {/* Real-time parameters overlay block */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 border-t border-slate-800 pt-4 text-xs font-semibold">
        <div className="flex items-center gap-2 text-slate-300">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
          <span>FLOW RATE: <strong className="text-white">{Q_actual.toFixed(2)} m³/h</strong></span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <div className={`w-2.5 h-2.5 rounded-full`} style={{ backgroundColor: getFilterColor() }}></div>
          <span>FILTER STATE: <strong className="text-white uppercase">{isBackwashing ? 'BACKWASH' : filterStatus}</strong></span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
          <span>UV EFFICIENCY: <strong className="text-white">{uvDisinfectionEfficiency.toFixed(2)}%</strong></span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400"></div>
          <span>TURBIDITY: <strong className="text-white">{turbidity_out.toFixed(2)} NTU</strong></span>
        </div>
      </div>
    </div>
  );
}
