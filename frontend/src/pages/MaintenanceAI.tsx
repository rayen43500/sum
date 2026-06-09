import React, { useEffect } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { useAlarmStore } from '../store/useAlarmStore';
import { 
  Wrench, 
  Clock, 
  Brain, 
  Activity, 
  HelpCircle, 
  AlertTriangle,
  History
} from 'lucide-react';
import axios from 'axios';

export default function MaintenanceAI() {
  const { telemetry, historyLogs, fetchHistoryLogs } = useSimulationStore();
  const [mLogs, setMLogs] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);

  useEffect(() => {
    fetchHistoryLogs();
    fetchMaintenanceLogs();
  }, []);

  const fetchMaintenanceLogs = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/maintenance');
      setMLogs(res.data.logs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!telemetry) return null;

  const {
    cloggingIndex,
    remainingHours,
    deltaP,
    mes_in,
    operatingTimeHours
  } = telemetry;

  const getAIEstimateColor = () => {
    if (remainingHours <= 2.0) return 'text-rose-500 border-rose-500/20 bg-rose-500/10';
    if (remainingHours <= 6.0) return 'text-amber-500 border-amber-500/20 bg-amber-500/10';
    return 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10';
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center scada-page-header grid-glow">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider">Predictive Maintenance AI Module</h2>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">Machine learning process wear & clogging forecast analysis</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* AI Predictor Dashboard (Left Side) */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Clogging Forecast Card */}
          <div className="scada-panel space-y-5">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Brain className="w-4 h-4 text-cyan-400" />
              Machine Learning Clogging Estimator
            </h3>

            <div className={`p-6 rounded-2xl border text-center space-y-2 ${getAIEstimateColor()}`}>
              <span className="text-[10px] font-black uppercase tracking-widest block">AI ESTIMATED REMAINING RUNTIME</span>
              <span className="text-4xl font-black tracking-tight block">
                {remainingHours > 0 ? `${remainingHours.toFixed(1)} Hours` : 'CLOGGED / BACKWASH REQUIRED'}
              </span>
              <p className="text-xs font-semibold max-w-sm mx-auto opacity-80 leading-relaxed">
                {remainingHours > 0 
                  ? `Filter will require automated hydraulic backwash flushing after approximately ${remainingHours.toFixed(1)} hours of continued filtration.`
                  : 'Clogging limits exceeded. Running filtration in this state risks media damage and breakthrough.'}
              </p>
            </div>

            {/* Analysis variables table */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl space-y-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">AI Inference Parameters</span>
              <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
                <div>
                  <span className="text-slate-400 block font-bold">Pressure Gradient (ΔP)</span>
                  <span className="text-slate-700 dark:text-slate-200">{deltaP.toFixed(2)} bar</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">MES Loading Density</span>
                  <span className="text-slate-700 dark:text-slate-200">{mes_in.toFixed(0)} mg/L</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">Current Cycle Run</span>
                  <span className="text-slate-700 dark:text-slate-200">{operatingTimeHours.toFixed(2)} hrs</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI diagnosis notes */}
          <div className="p-5 scada-panel bg-slate-900/40 border-slate-850 flex gap-4 items-start rounded-2xl">
            <div className="p-3 bg-cyan-550/15 text-cyan-400 rounded-xl">
              <Activity className="w-6 h-6" />
            </div>
            <div className="text-xs space-y-1.5 leading-relaxed font-semibold">
              <span className="font-extrabold text-slate-400 uppercase tracking-wider block">Predictive Diagnostics Notes</span>
              <p className="text-slate-300">
                The digital twin estimates structural media wear by analyzing the rate of pressure buildup ($\Delta P$) relative to the flow rate ($Q$) and inlet TSS concentration (MES). As the clogging index ($CI$) climbs, the filtration resistance reduces flow rate under static pump speed, creating a self-limiting degradation curve.
              </p>
            </div>
          </div>

        </div>

        {/* Maintenance Logs list (Right Side) */}
        <div className="space-y-6">
          <div className="scada-panel flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 pb-3 mb-4">
                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <History className="w-4 h-4 text-cyan-400" />
                  Historical Logs
                </h3>
              </div>

              <div className="space-y-3 overflow-y-auto max-h-[360px]">
                {loading ? (
                  <div className="text-center py-6 text-slate-400 font-bold text-xs uppercase">Loading Logs...</div>
                ) : mLogs.length === 0 ? (
                  <div className="text-center py-12 text-slate-450 text-xs font-semibold">No maintenance actions logged.</div>
                ) : (
                  mLogs.map((log) => (
                    <div key={log._id} className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl space-y-1 text-xs">
                      <div className="flex justify-between font-extrabold text-slate-700 dark:text-slate-200">
                        <span className="uppercase tracking-wide">{log.type}</span>
                        <span className="text-slate-400">{new Date(log.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 font-semibold">{log.notes}</p>
                      <div className="flex justify-between font-bold text-[10px] text-slate-400 uppercase border-t border-slate-150 dark:border-slate-800 pt-1 mt-2">
                        <span>BY: {log.performedBy}</span>
                        <span>ΔP recovery: {log.beforeDeltaP.toFixed(2)} → {log.afterDeltaP.toFixed(2)} bar</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
