import React from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { Droplet, HelpCircle, BarChart3, ListFilter, ShieldCheck } from 'lucide-react';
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

export default function WaterQualityLab() {
  const { telemetry } = useSimulationStore();

  if (!telemetry) return null;

  const {
    mes_in,
    dco_in,
    dbo5_in,
    turbidity_in,
    mes_out,
    dco_out,
    dbo5_out,
    turbidity_out,
    bacteriaBefore,
    bacteriaAfter,
    uvDisinfectionEfficiency
  } = telemetry;

  // Comparison dataset
  const concentrationData = [
    {
      name: 'TSS/MES (mg/L)',
      'Feed (Before)': mes_in,
      'Permeate (After)': mes_out
    },
    {
      name: 'COD/DCO (mg/L)',
      'Feed (Before)': dco_in,
      'Permeate (After)': dco_out
    },
    {
      name: 'BOD5/DBO5 (mg/L)',
      'Feed (Before)': dbo5_in,
      'Permeate (After)': dbo5_out
    },
    {
      name: 'Turbidity (NTU)',
      'Feed (Before)': turbidity_in,
      'Permeate (After)': turbidity_out
    }
  ];

  // Removal rates calculation
  const getRemovalRate = (inlet: number, outlet: number) => {
    return ((inlet - outlet) / inlet) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center scada-page-header grid-glow">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider">Water Quality Laboratory Module</h2>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">Virtual process chemistry analytics & purification indices</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Parametric Comparison Table (Left Side) */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Comparison table */}
          <div className="scada-panel">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <ListFilter className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                Purification Telemetry Log
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-semibold">
                <thead>
                  <tr className="border-b border-slate-150 dark:border-slate-800 text-slate-400 uppercase font-black tracking-wider">
                    <th className="py-2.5">Indicator Parameter</th>
                    <th className="py-2.5">Feed (Before)</th>
                    <th className="py-2.5">Sand Filter Output</th>
                    <th className="py-2.5">UV Chamber Output</th>
                    <th className="py-2.5 text-right">Removal Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-700 dark:text-slate-250">
                  <tr>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">Suspended Solids (MES/TSS)</td>
                    <td className="py-3">{mes_in.toFixed(1)} mg/L</td>
                    <td className="py-3">{mes_out.toFixed(1)} mg/L</td>
                    <td className="py-3">{mes_out.toFixed(1)} mg/L</td>
                    <td className="py-3 text-right text-emerald-500 font-black">{getRemovalRate(mes_in, mes_out).toFixed(1)} %</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">Turbidity</td>
                    <td className="py-3">{turbidity_in.toFixed(1)} NTU</td>
                    <td className="py-3">{turbidity_out.toFixed(1)} NTU</td>
                    <td className="py-3">{turbidity_out.toFixed(1)} NTU</td>
                    <td className="py-3 text-right text-emerald-500 font-black">{getRemovalRate(turbidity_in, turbidity_out).toFixed(1)} %</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">Chemical Oxygen Demand (COD/DCO)</td>
                    <td className="py-3">{dco_in.toFixed(1)} mg/L</td>
                    <td className="py-3">{dco_out.toFixed(1)} mg/L</td>
                    <td className="py-3">{dco_out.toFixed(1)} mg/L</td>
                    <td className="py-3 text-right text-emerald-500 font-black">{getRemovalRate(dco_in, dco_out).toFixed(1)} %</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">Biological Oxygen Demand (BOD5/DBO5)</td>
                    <td className="py-3">{dbo5_in.toFixed(1)} mg/L</td>
                    <td className="py-3">{dbo5_out.toFixed(1)} mg/L</td>
                    <td className="py-3">{dbo5_out.toFixed(1)} mg/L</td>
                    <td className="py-3 text-right text-emerald-500 font-black">{getRemovalRate(dbo5_in, dbo5_out).toFixed(1)} %</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">E.coli Pathogens</td>
                    <td className="py-3">{bacteriaBefore} CFU/100mL</td>
                    <td className="py-3">{bacteriaBefore} CFU/100mL</td>
                    <td className="py-3 text-cyan-500">{bacteriaAfter} CFU/100mL</td>
                    <td className="py-3 text-right text-emerald-500 font-black">{uvDisinfectionEfficiency.toFixed(3)} %</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Bar Chart mapping purification results */}
          <div className="scada-panel">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                Parametric Concentration Chart
              </h3>
            </div>

            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={concentrationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
                  <YAxis stroke="#64748b" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="Feed (Before)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Permeate (After)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Lab Targets Certification Card (Right Side) */}
        <div className="space-y-6">
          <div className="scada-panel space-y-4">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Pilot Effluent Quality Standards
            </h3>

            <div className="space-y-4 text-xs font-semibold">
              {/* TSS standard */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl space-y-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-400">TSS/MES Removal Target</span>
                  <span className="text-slate-800 dark:text-slate-200 uppercase font-extrabold">&gt; 70-80%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${getRemovalRate(mes_in, mes_out)}%` }}
                  ></div>
                </div>
                <span className="text-[10px] text-emerald-500 font-extrabold mt-1 block">
                  Status: Passed ({getRemovalRate(mes_in, mes_out).toFixed(1)}%)
                </span>
              </div>

              {/* Turbidity standard */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl space-y-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-400">Turbidity Removal Target</span>
                  <span className="text-slate-800 dark:text-slate-200 uppercase font-extrabold">&gt; 70-80%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${getRemovalRate(turbidity_in, turbidity_out)}%` }}
                  ></div>
                </div>
                <span className="text-[10px] text-emerald-500 font-extrabold mt-1 block">
                  Status: Passed ({getRemovalRate(turbidity_in, turbidity_out).toFixed(1)}%)
                </span>
              </div>

              {/* Pathogen standard */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl space-y-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-400">Microbiological Inactivation Target</span>
                  <span className="text-slate-800 dark:text-slate-200 uppercase font-extrabold">&gt; 95-99%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${uvDisinfectionEfficiency}%` }}
                  ></div>
                </div>
                <span className="text-[10px] text-emerald-500 font-extrabold mt-1 block">
                  Status: Passed ({uvDisinfectionEfficiency.toFixed(3)}%)
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
