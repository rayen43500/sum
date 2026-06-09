import React, { useEffect } from 'react';
import { useAlarmStore } from '../store/useAlarmStore';
import { useAuthStore } from '../store/useAuthStore';
import { AlertTriangle, ShieldCheck, Filter, AlertOctagon } from 'lucide-react';

export default function AlarmHistory() {
  const { user } = useAuthStore();
  const { alarms, loading, fetchAlarms, acknowledgeAlarm } = useAlarmStore();
  const [filterSeverity, setFilterSeverity] = React.useState<string>('ALL');

  useEffect(() => {
    fetchAlarms();
  }, []);

  const handleAcknowledge = async (id: string) => {
    await acknowledgeAlarm(id);
    fetchAlarms();
  };

  const filteredAlarms = alarms.filter(alarm => {
    if (filterSeverity === 'ALL') return true;
    return alarm.severity === filterSeverity;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center scada-page-header grid-glow">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider">Historical Alarm Logs</h2>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">Audit log of system telemetry faults & safety warnings</p>
        </div>
      </div>

      {/* Main Alarms Panel */}
      <div className="scada-panel space-y-4">
        
        {/* Filters bar */}
        <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 pb-3 mb-2">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Severity Filters</span>
          </div>
          <div className="flex items-center gap-2.5">
            {['ALL', 'Critical', 'Warning'].map((sev) => (
              <button
                key={sev}
                onClick={() => setFilterSeverity(sev)}
                className={`px-3 py-1 border rounded-lg text-xs font-bold tracking-wide transition-all uppercase cursor-pointer ${
                  filterSeverity === sev
                    ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500'
                    : 'bg-transparent border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-500 dark:hover:text-slate-300'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        {/* Alarms list table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-12 text-slate-400 font-bold text-xs uppercase">Loading alarm database...</div>
          ) : filteredAlarms.length === 0 ? (
            <div className="text-center py-12 text-slate-450 text-xs font-semibold">No alarms detected in this filter scope.</div>
          ) : (
            <table className="w-full text-left border-collapse text-xs font-semibold">
              <thead>
                <tr className="border-b border-slate-150 dark:border-slate-800 text-slate-400 uppercase font-black tracking-wider">
                  <th className="py-2.5">Code</th>
                  <th className="py-2.5">Title</th>
                  <th className="py-2.5">Fault Details</th>
                  <th className="py-2.5">Severity</th>
                  <th className="py-2.5">Timestamp</th>
                  <th className="py-2.5 text-right">Acknowledgement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-700 dark:text-slate-250">
                {filteredAlarms.map((alarm) => {
                  const isCritical = alarm.severity === 'Critical';
                  const isActive = alarm.status === 'Active';
                  return (
                    <tr key={alarm._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                      <td className="py-3.5 font-bold text-slate-900 dark:text-white uppercase">{alarm.code}</td>
                      <td className="py-3.5 font-bold text-slate-800 dark:text-slate-200">{alarm.title}</td>
                      <td className="py-3.5 text-slate-500 dark:text-slate-450">{alarm.description}</td>
                      <td className="py-3.5">
                        <span className={`px-2 py-0.5 border rounded text-[10px] font-black uppercase ${
                          isCritical 
                            ? 'bg-rose-500/10 text-rose-550 dark:text-rose-400 border-rose-500/20' 
                            : 'bg-amber-500/10 text-amber-550 dark:text-amber-450 border-amber-500/20'
                        }`}>
                          {alarm.severity}
                        </span>
                      </td>
                      <td className="py-3.5 text-slate-400">{new Date(alarm.activeAt).toLocaleString()}</td>
                      <td className="py-3.5 text-right">
                        {isActive ? (
                          <button
                            onClick={() => handleAcknowledge(alarm._id)}
                            className="bg-cyan-500/10 hover:bg-cyan-500/25 border border-cyan-500/20 hover:border-cyan-500/40 text-cyan-550 dark:text-cyan-400 font-bold px-2.5 py-1 rounded text-[10px] uppercase transition-all cursor-pointer"
                          >
                            Acknowledge
                          </button>
                        ) : (
                          <div className="text-slate-400 flex items-center justify-end gap-1 font-bold text-[10px] uppercase">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                            <span>ACK BY {alarm.acknowledgedBy || 'USER'}</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
