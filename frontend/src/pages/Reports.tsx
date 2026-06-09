import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useSimulationStore } from '../store/useSimulationStore';
import { FileText, Download, CheckCircle, Calendar, User } from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function Reports() {
  const { user } = useAuthStore();
  const { telemetry, historyLogs } = useSimulationStore();
  const [selectedLogId, setSelectedLogId] = useState<string>('current');

  const getActiveRecord = () => {
    if (selectedLogId === 'current') return telemetry;
    return historyLogs.find(l => l._id === selectedLogId) || telemetry;
  };

  const record = getActiveRecord();

  const handleDownloadPDF = () => {
    if (!record) return;

    const doc = new jsPDF();
    const dateStr = new Date(record.date || new Date()).toLocaleString();
    const engineerName = user?.name || 'Authorized Engineer';

    // PDF Style Theme
    doc.setFillColor(15, 23, 42); // Navy Slate
    doc.rect(0, 0, 210, 30, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("AQUATWIN - DIGITAL TWIN PERFORMANCE REPORT", 15, 20);

    doc.setTextColor(51, 65, 85);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Report Generated: ${new Date().toLocaleString()}`, 15, 38);
    doc.text(`Operator/Engineer: ${engineerName} (${user?.engineerId || 'N/A'})`, 15, 44);
    doc.text(`Simulation Frame Date: ${dateStr}`, 15, 50);

    // Divider
    doc.setDrawColor(226, 232, 240);
    doc.line(15, 54, 195, 54);

    // Section 1: Hydraulic Metrics
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("1. Hydraulic Performance", 15, 63);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`- Process Flow Rate Q: ${record.flowRate ? record.flowRate.toFixed(2) : record.Q_actual.toFixed(2)} m3/h`, 20, 72);
    doc.text(`- Pressure Inlet: ${record.pressureInlet.toFixed(2)} bar`, 20, 78);
    doc.text(`- Pressure Outlet: ${record.pressureOutlet.toFixed(2)} bar`, 20, 84);
    doc.text(`- Pressure Drop (Delta P): ${record.deltaP.toFixed(2)} bar`, 20, 90);
    doc.text(`- Filter Clogging Index: ${record.cloggingIndex.toFixed(0)} %`, 20, 96);
    doc.text(`- Sand Filter Diagnostic State: ${record.filterStatus || 'Normal'}`, 20, 102);

    // Section 2: Water Quality Metrics
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("2. Water Quality & Purification Analytics", 15, 115);

    const wq = record.waterQuality || {
      mes: record.mes_out,
      dco: record.dco_out,
      dbo5: record.dbo5_out,
      turbidity: record.turbidity_out
    };

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`- Suspended Solids (MES): ${wq.mes.toFixed(1)} mg/L (Feed: ${record.mes_in ? record.mes_in.toFixed(0) : '30'} mg/L)`, 20, 124);
    doc.text(`- Turbidity: ${wq.turbidity.toFixed(1)} NTU (Feed: ${record.turbidity_in ? record.turbidity_in.toFixed(0) : '15'} NTU)`, 20, 130);
    doc.text(`- Chemical Oxygen Demand (COD/DCO): ${wq.dco.toFixed(1)} mg/L (Feed: ${record.dco_in ? record.dco_in.toFixed(0) : '125'} mg/L)`, 20, 136);
    doc.text(`- Biological Oxygen Demand (BOD5/DBO5): ${wq.dbo5.toFixed(1)} mg/L (Feed: ${record.dbo5_in ? record.dbo5_in.toFixed(0) : '30'} mg/L)`, 20, 142);

    // Section 3: UV Reactor Disinfection
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("3. UV Disinfection Reactor Efficacy", 15, 155);

    const uv = record.uvPerformance || {
      intensity: record.uvIntensity,
      efficiency: record.uvDisinfectionEfficiency,
      logReduction: record.uvLogReduction,
      temperature: record.uvTemperature
    };

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`- UV Intensity: ${uv.intensity.toFixed(1)} %`, 20, 164);
    doc.text(`- Reactor Dose: ${record.uvDose ? record.uvDose.toFixed(1) : '30.0'} mJ/cm2`, 20, 170);
    doc.text(`- Pathogen E.coli Inactivation Rate: ${uv.efficiency.toFixed(3)} %`, 20, 176);
    doc.text(`- Pathogen Log Reduction: ${uv.logReduction.toFixed(2)} Log`, 20, 182);
    doc.text(`- Reactor Core Temperature: ${uv.temperature ? uv.temperature.toFixed(1) : '19.0'} C`, 20, 188);

    // Section 4: Recommendations
    doc.line(15, 196, 195, 196);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("4. Engineering Status & Recommendations", 15, 205);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    if (record.cloggingIndex >= 80) {
      doc.text("CRITICAL WARNING: The sand filter bed is severely clogged.", 20, 214);
      doc.text("Execute backwash cycles immediately. Process filtration is stopped.", 20, 220);
    } else if (record.cloggingIndex >= 40) {
      doc.text("WARNING: Differential pressure is elevated.", 20, 214);
      doc.text("Schedule a backwash cycle shortly. Monitor turbidity of treated water.", 20, 220);
    } else {
      doc.text("NOMINAL: The pilot plant is operating within acceptable hydraulic ranges.", 20, 214);
      doc.text("Standard operations may continue. Core indicators are stable.", 20, 220);
    }

    // Signatures
    doc.setFont("helvetica", "bold");
    doc.text("Issued By:", 15, 245);
    doc.setFont("helvetica", "normal");
    doc.text(`${engineerName}`, 15, 252);
    doc.text("AquaTwin Digital Twin Platform", 15, 258);

    doc.save(`AquaTwin_Report_${record._id || 'live'}.pdf`);
  };

  if (!record) return null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center scada-page-header grid-glow">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider">Engineering Report Generator</h2>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">Export quality certificates and hydraulic run parameters to PDF sheets</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Selection panel (Left Side) */}
        <div className="scada-panel space-y-4">
          <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
            Select Telemetry Frame
          </h3>

          <div className="space-y-3 text-xs font-semibold">
            <select
              value={selectedLogId}
              onChange={(e) => setSelectedLogId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-slate-700 dark:text-slate-250 font-bold"
            >
              <option value="current">Current Live Telemetry State</option>
              {historyLogs.map(log => (
                <option key={log._id} value={log._id}>
                  {new Date(log.date).toLocaleString()} (Q: {log.flowRate.toFixed(1)})
                </option>
              ))}
            </select>

            <button
              onClick={handleDownloadPDF}
              className="w-full scada-button-primary flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black cursor-pointer"
            >
              <Download className="w-4 h-4" />
              DOWNLOAD SIMULATION PDF
            </button>
          </div>
        </div>

        {/* Report Preview sheet (Right Side) */}
        <div className="lg:col-span-2 scada-panel bg-white text-slate-800 border-slate-300 p-8 rounded-2xl space-y-6 max-w-2xl mx-auto shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-200 pb-4">
            <div>
              <h1 className="text-lg font-black text-slate-900 tracking-wider">AQUATWIN REPORT</h1>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Digital Twin Wastewater Mimic</span>
            </div>
            <div className="text-right text-[10px] text-slate-400 font-bold">
              <div className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(record.date || new Date()).toLocaleDateString()}</div>
              <div className="flex items-center gap-1 mt-0.5"><User className="w-3.5 h-3.5" /> {user?.name}</div>
            </div>
          </div>

          {/* Section: hydraulic */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">1. Hydraulic Telemetry</h4>
            <div className="grid grid-cols-3 gap-4 text-xs font-semibold text-slate-600">
              <div>
                <span className="text-slate-400 block font-bold text-[10px]">FLOW RATE Q</span>
                <span>{(record.flowRate !== undefined ? record.flowRate : record.Q_actual).toFixed(2)} m³/h</span>
              </div>
              <div>
                <span className="text-slate-400 block font-bold text-[10px]">PRESSURE LOSS (ΔP)</span>
                <span>{record.deltaP.toFixed(2)} bar</span>
              </div>
              <div>
                <span className="text-slate-400 block font-bold text-[10px]">CLOGGING INDEX</span>
                <span>{record.cloggingIndex.toFixed(0)} %</span>
              </div>
            </div>
          </div>

          {/* Section: water quality */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">2. Chemistry & Purification</h4>
            <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-600">
              <div>
                <span className="text-slate-400 block font-bold text-[10px]">SUSPENDED SOLIDS (MES)</span>
                <span>{(record.waterQuality?.mes || record.mes_out || 0).toFixed(1)} mg/L</span>
              </div>
              <div>
                <span className="text-slate-400 block font-bold text-[10px]">TURBIDITY OUTLET</span>
                <span>{(record.waterQuality?.turbidity || record.turbidity_out || 0).toFixed(1)} NTU</span>
              </div>
            </div>
          </div>

          {/* Section: disinfection */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">3. UV Disinfection</h4>
            <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-600">
              <div>
                <span className="text-slate-400 block font-bold text-[10px]">INACTIVATION RATE</span>
                <span>{(record.uvPerformance?.efficiency || record.uvDisinfectionEfficiency || 0).toFixed(3)} %</span>
              </div>
              <div>
                <span className="text-slate-400 block font-bold text-[10px]">E.COLI INACTIVATION</span>
                <span>{(record.uvPerformance?.logReduction || record.uvLogReduction || 0).toFixed(2)} Log</span>
              </div>
            </div>
          </div>

          {/* Warning recommendation banner */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600">
            <strong className="text-slate-900 uppercase font-black tracking-wider block mb-1">Diagnostic Recommendation</strong>
            {record.cloggingIndex >= 80 ? (
              <span>CRITICAL: execute backwash cycle immediately. Clogging limits reached.</span>
            ) : record.cloggingIndex >= 40 ? (
              <span>WARNING: pressure loss elevated. Prepare backwash sequence.</span>
            ) : (
              <span>NOMINAL: process operations stable. Continual run nominal.</span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
