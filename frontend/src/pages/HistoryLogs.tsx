import React, { useEffect } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { History, RefreshCw, Database } from 'lucide-react';

export default function HistoryLogs() {
  const { historyLogs, fetchHistoryLogs } = useSimulationStore();

  useEffect(() => {
    fetchHistoryLogs();
  }, []);

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex justify-between items-center bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl shadow-slate-950/20 grid-glow">
        <div>
          <h2 className="text-xl font-black text-white uppercase tracking-wider">Simulation History Database</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Chronological sensor logs recorded during pilot runs</p>
        </div>
        <button
          onClick={fetchHistoryLogs}
          className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-350 rounded-xl transition-all"
          title="Refresh database records"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Database logs table */}
      <div className="scada-panel">
        <div className="flex items-center gap-2 border-b border-slate-150 dark:border-slate-800 pb-3 mb-4">
          <Database className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
            Telemetry Database Frames ({historyLogs.length} Records)
          </h3>
        </div>

        <div className="overflow-x-auto max-h-[500px]">
          {historyLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-450 text-xs font-semibold">
              No simulation logs found in the database. Run the simulator process to generate telemetry logs.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs font-semibold">
              <thead>
                <tr className="border-b border-slate-150 dark:border-slate-800 text-slate-400 uppercase font-black tracking-wider">
                  <th className="py-2.5">Date & Time</th>
                  <th className="py-2.5">Flow (m³/h)</th>
                  <th className="py-2.5">Inlet Press (bar)</th>
                  <th className="py-2.5">Outlet Press (bar)</th>
                  <th className="py-2.5">Loss (ΔP)</th>
                  <th className="py-2.5">Clogging</th>
                  <th className="py-2.5">Filter State</th>
                  <th className="py-2.5 text-right">UV Disinfection</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-700 dark:text-slate-250">
                {historyLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                    <td className="py-3 font-bold text-slate-500 dark:text-slate-400">{new Date(log.date).toLocaleString()}</td>
                    <td className="py-3 text-slate-900 dark:text-slate-200">{log.flowRate.toFixed(2)}</td>
                    <td className="py-3 text-slate-700 dark:text-slate-300">{log.pressureInlet.toFixed(2)}</td>
                    <td className="py-3 text-slate-700 dark:text-slate-300">{log.pressureOutlet.toFixed(2)}</td>
                    <td className="py-3 font-extrabold text-slate-900 dark:text-white">{log.deltaP.toFixed(2)}</td>
                    <td className="py-3 text-slate-800 dark:text-slate-300">{log.cloggingIndex.toFixed(0)} %</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                        log.filterStatus === 'Critical' ? 'bg-rose-500/10 text-rose-500' :
                        log.filterStatus === 'Warning' ? 'bg-amber-500/10 text-amber-500' :
                        'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {log.filterStatus}
                      </span>
                    </td>
                    <td className="py-3 text-right font-bold text-cyan-500">{log.uvPerformance?.efficiency?.toFixed(2)} %</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
