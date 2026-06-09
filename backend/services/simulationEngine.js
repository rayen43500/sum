import { DBService } from './dbService.js';

// Global Simulation State
let simState = {
  isRunning: true,
  isBackwashing: false,
  backwashStep: 0, // 0: None, 1: Stop Filtration, 2: Reverse Flow, 3: Flush Particles, 4: Restart System
  backwashProgress: 0,
  
  // Set points (adjustable)
  Q_set: 6.5, // m3/h
  Q_actual: 6.5,
  operatingTimeHours: 0.0, // Cumulative simulated run hours
  
  // Water quality parameters (Inlet / Feed)
  mes_in: 30.0, // mg/L
  dco_in: 125.0, // mg/L
  dbo5_in: 30.0, // mg/L
  turbidity_in: 15.0, // NTU
  
  // Filter characteristics
  sandDiameter: 0.6, // mm
  bedHeight: 1.0, // m
  filterArea: 1.5, // m2
  
  // Pressures
  pressureInlet: 1.6, // bar
  pressureOutlet: 1.5, // bar
  deltaP: 0.1, // bar
  cloggingIndex: 0.0, // %
  filterStatus: 'Normal', // Normal, Warning, Critical
  
  // UV Reactor
  uvLampPower: 55, // W
  uvWavelength: 254, // nm
  uvLampAge: 200, // hours
  uvIntensity: 98.0, // %
  uvTemperature: 19.2, // C
  uvExposureTime: 27.7, // s
  uvDose: 33.2, // mJ/cm2
  uvLogReduction: 4.2, // Log scale removal
  uvDisinfectionEfficiency: 99.99, // %
  
  // Water quality parameters (Outlet / Treated)
  mes_out: 6.0,
  dco_out: 124.0, // Sand filter doesn't remove much DCO, UV removes some or stays stable
  dbo5_out: 29.0,
  turbidity_out: 3.1,
  
  bacteriaBefore: 12000, // CFU/100ml
  bacteriaAfter: 1, // CFU/100ml
  
  // AI Predictor
  remainingHours: 12.5,
  
  // Alarms
  alarms: []
};

// Simulation coefficients
const CLOGGING_COEFF = 0.005; // speed of pressure buildup
const DEGRADATION_RATE = 0.02; // speed at which efficiency drops
let ioInstance = null;
let simulationInterval = null;

// Initialize the Simulation Engine
export const initSimulationEngine = (io) => {
  ioInstance = io;
  
  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);
    
    // Send initial state
    socket.emit('telemetry', simState);
    
    // Listen for controls
    socket.on('setQ', (newQ) => {
      const q = parseFloat(newQ);
      if (!isNaN(q) && q >= 0 && q <= 10) {
        simState.Q_set = q;
        console.log(`[Simulation] Flow set point adjusted to ${q} m3/h`);
      }
    });

    socket.on('setFeedQuality', (data) => {
      if (data.mes_in !== undefined) simState.mes_in = parseFloat(data.mes_in);
      if (data.turbidity_in !== undefined) simState.turbidity_in = parseFloat(data.turbidity_in);
      if (data.dco_in !== undefined) simState.dco_in = parseFloat(data.dco_in);
      if (data.dbo5_in !== undefined) simState.dbo5_in = parseFloat(data.dbo5_in);
      console.log('[Simulation] Feed quality parameters updated');
    });

    socket.on('setFilterProperties', (data) => {
      if (data.sandDiameter !== undefined) simState.sandDiameter = parseFloat(data.sandDiameter);
      if (data.bedHeight !== undefined) simState.bedHeight = parseFloat(data.bedHeight);
      if (data.filterArea !== undefined) simState.filterArea = parseFloat(data.filterArea);
      console.log('[Simulation] Sand filter physical properties updated');
    });

    socket.on('setUVProperties', (data) => {
      if (data.uvLampAge !== undefined) simState.uvLampAge = parseFloat(data.uvLampAge);
      console.log(`[Simulation] UV Reactor properties updated. Lamp age: ${simState.uvLampAge} hrs`);
    });

    socket.on('toggleSimulation', (running) => {
      simState.isRunning = running;
      console.log(`[Simulation] Running state toggled: ${running}`);
    });

    socket.on('triggerBackwash', (username) => {
      if (!simState.isBackwashing) {
        startBackwashCycle(username || 'System Operator');
      }
    });
  });

  // Start background tick
  if (simulationInterval) clearInterval(simulationInterval);
  simulationInterval = setInterval(simulationTick, 1000);
};

// 1-second ticks representing simulated time steps
const simulationTick = async () => {
  if (!simState.isRunning) return;

  if (simState.isBackwashing) {
    runBackwashStep();
  } else {
    runProcessSimulation();
  }

  // Check and generate Alarms
  await checkAlarms();

  // Stream current data
  if (ioInstance) {
    ioInstance.emit('telemetry', simState);
  }
};

// Main process mathematical model
const runProcessSimulation = () => {
  // Simulate time progression (each 1s tick = +0.05 operating hours to speed up simulator)
  simState.operatingTimeHours += 0.05;
  
  // 1. Hydraulic parameters: Flow rate drop based on clogging
  // Clogging restricts flow. Under constant speed pump, actual flow drops as filter clogs.
  const cloggingFactor = Math.pow(simState.cloggingIndex / 100, 2);
  simState.Q_actual = simState.Q_set * (1.0 - 0.45 * cloggingFactor);
  
  if (simState.Q_actual < 0.1) simState.Q_actual = 0.0;

  // 2. Pressure calculation:
  // Delta P increases with flow rate and clogging.
  // Clean filter Delta P is ~0.1 bar. Max clogging Delta P is ~0.6 bar.
  // We use filter properties (sand diameter, bed height) to adjust baseline resistance.
  const baselineResistance = (simState.bedHeight / Math.pow(simState.sandDiameter, 2)) * 0.06;
  const loadingFactor = simState.operatingTimeHours * (simState.mes_in / 30.0) * CLOGGING_COEFF;
  
  simState.deltaP = 0.1 + baselineResistance * simState.Q_actual * (1.0 + 8.0 * loadingFactor);
  if (simState.deltaP > 0.65) simState.deltaP = 0.65;
  
  // Delta P = Pin - Pout. Pout drops slightly with flow and clogging, Pin increases.
  simState.pressureOutlet = 1.5 - 0.15 * cloggingFactor;
  simState.pressureInlet = simState.pressureOutlet + simState.deltaP;

  // 3. Clogging Index (%):
  // CI = (Delta P / 0.5) * 100. At 0.5 bar Delta P, clogging index reaches 100%
  simState.cloggingIndex = (simState.deltaP / 0.5) * 100.0;
  if (simState.cloggingIndex > 100) simState.cloggingIndex = 100.0;

  // Status diagnosis
  if (simState.deltaP < 0.3) {
    simState.filterStatus = 'Normal';
  } else if (simState.deltaP < 0.5) {
    simState.filterStatus = 'Warning';
  } else {
    simState.filterStatus = 'Critical';
  }

  // 4. Sand Filter Water Quality Treatment Efficiency:
  // Baseline reduction of Suspended Solids (MES) and Turbidity is 75-80%.
  // Efficiency drops as filter media gets clogged (breakthrough effect).
  const filterEfficiencyBase = 80.0; // %
  const breakthrough = Math.pow(simState.cloggingIndex / 100, 3.5);
  const currentFilterEfficiency = filterEfficiencyBase * (1.0 - 0.35 * breakthrough);

  simState.mes_out = simState.mes_in * (1.0 - currentFilterEfficiency / 100.0);
  simState.turbidity_out = simState.turbidity_in * (1.0 - currentFilterEfficiency / 100.0);

  // COD (DCO) and BOD (DBO5) removal by sand filter is low (tertiary treatment)
  simState.dco_out = simState.dco_in * (1.0 - (12.0 * (currentFilterEfficiency / 100.0)) / 100.0);
  simState.dbo5_out = simState.dbo5_in * (1.0 - (15.0 * (currentFilterEfficiency / 100.0)) / 100.0);

  // 5. UV Disinfection Reactor Model:
  // UV lamp power 55W. UV intensity drops with aging and turbidity in water.
  const lampAgingFactor = 1.0 - (simState.uvLampAge / 12000.0); // lamp lifetime is ~12000 hours
  const turbidityAttentuation = Math.exp(-0.06 * simState.turbidity_out);
  simState.uvIntensity = 100.0 * Math.max(0.1, lampAgingFactor * turbidityAttentuation);

  // Exposure time (s) = volume (50 Liters) / Q (converted to Liters/s)
  // Exposure time = (0.05 m3 / Q m3/h) * 3600 s/h = 180 / Q
  simState.uvExposureTime = simState.Q_actual > 0.1 ? (180.0 / simState.Q_actual) : 0.0;

  // UV Dose (mJ/cm2) = Intensity (%) * 55W * exposure_time / constant
  simState.uvDose = (simState.uvIntensity / 100.0) * (55 / 50.0) * simState.uvExposureTime * 1.5;
  if (simState.Q_actual <= 0.1) simState.uvDose = 0.0;

  // Pathogen removal: log reduction of bacteria (e.g. E. coli)
  // Log reduction = dose / 8.0. (A dose of 30 mJ/cm2 gives ~3.75 Log reduction)
  let logRed = simState.uvDose > 0 ? (simState.uvDose / 7.8) : 0.0;
  // Attenuation due to suspended particles shading bacteria
  logRed *= Math.exp(-0.02 * simState.mes_out);
  simState.uvLogReduction = Math.min(6.0, logRed); // Cap at 6 Log (99.9999% removal)

  simState.uvDisinfectionEfficiency = simState.uvLogReduction > 0 
    ? (1.0 - Math.pow(10, -simState.uvLogReduction)) * 100.0 
    : 0.0;

  // Bacteria counts
  simState.bacteriaBefore = 1000 + Math.round(simState.mes_in * 300);
  simState.bacteriaAfter = Math.round(simState.bacteriaBefore * Math.pow(10, -simState.uvLogReduction));
  if (simState.bacteriaAfter < 0) simState.bacteriaAfter = 0;

  // UV Lamp temperature rises slightly if flow rate is very low (less convective cooling)
  simState.uvTemperature = 18.0 + 7.5 * Math.exp(-simState.Q_actual / 1.5);

  // 6. AI Predictive Maintenance Engine:
  // Calculates remaining hours before clogging limit (CI = 100%)
  const cloggingSpeedPerHour = (simState.mes_in / 30.0) * simState.Q_actual * CLOGGING_COEFF * 8.0;
  if (cloggingSpeedPerHour > 0 && simState.cloggingIndex < 100) {
    // dCI / dt = cloggingSpeed
    simState.remainingHours = (100.0 - simState.cloggingIndex) / cloggingSpeedPerHour;
    // Cap at reasonable numbers
    if (simState.remainingHours > 99) simState.remainingHours = 99.0;
  } else {
    simState.remainingHours = 0;
  }

  // Periodic database log of simulations (save every 30 seconds of simulated time)
  // Which is once every 10 ticks (10s * 0.05h = 0.5h = 30m)
  if (Math.round(simState.operatingTimeHours * 100) % 10 === 0) {
    saveSimulationHistory();
  }
};

// Save record of simulation to Database
const saveSimulationHistory = async () => {
  try {
    await DBService.createSimulationRecord({
      flowRate: simState.Q_actual,
      pressureInlet: simState.pressureInlet,
      pressureOutlet: simState.pressureOutlet,
      deltaP: simState.deltaP,
      cloggingIndex: simState.cloggingIndex,
      filterStatus: simState.filterStatus,
      waterQuality: {
        mes: simState.mes_out,
        dco: simState.dco_out,
        dbo5: simState.dbo5_out,
        turbidity: simState.turbidity_out
      },
      uvPerformance: {
        intensity: simState.uvIntensity,
        lampLifetime: 12000 - simState.uvLampAge,
        temperature: simState.uvTemperature,
        efficiency: simState.uvDisinfectionEfficiency,
        logReduction: simState.uvLogReduction
      }
    });
  } catch (err) {
    console.error(`[Simulation] Error saving record to database: ${err.message}`);
  }
};

// Check alarms boundaries
const checkAlarms = async () => {
  // ALARM 001: High Pressure Loss (Delta P >= 0.5 bar)
  if (simState.deltaP >= 0.5) {
    await raiseAlarm('ALARM 001', 'High pressure loss', `Sand filter differential pressure has exceeded 0.5 bar (Current: ${simState.deltaP.toFixed(2)} bar).`, 'Critical');
  } else {
    await clearAlarm('ALARM 001');
  }

  // ALARM 002: Filter Clogging (Clogging Index >= 80%)
  if (simState.cloggingIndex >= 80.0) {
    await raiseAlarm('ALARM 002', 'Filter clogging', `Sand filter bed is clogged (Clogging Index: ${simState.cloggingIndex.toFixed(0)}%). Backwash cycle is required.`, 'Critical');
  } else {
    await clearAlarm('ALARM 002');
  }

  // ALARM 003: Low UV efficiency (Disinfection efficiency < 95%)
  if (simState.Q_actual > 0.5 && simState.uvDisinfectionEfficiency < 95.0) {
    await raiseAlarm('ALARM 003', 'Low UV efficiency', `UV Reactor disinfection efficiency dropped below 95% (Current: ${simState.uvDisinfectionEfficiency.toFixed(2)}%).`, 'Warning');
  } else {
    await clearAlarm('ALARM 003');
  }

  // ALARM 004: Maintenance required (Lamp lifetime exceeds threshold or age > 10000 hrs)
  if (simState.uvLampAge >= 10000.0) {
    await raiseAlarm('ALARM 004', 'Maintenance required', `UV lamp exceeds 10,000 running hours (Current: ${simState.uvLampAge} hours). Replacement suggested.`, 'Warning');
  } else {
    await clearAlarm('ALARM 004');
  }
};

const raiseAlarm = async (code, title, description, severity) => {
  const existing = simState.alarms.find(a => a.code === code && a.status === 'Active');
  if (!existing) {
    const newAlarm = {
      code,
      title,
      description,
      severity,
      status: 'Active',
      activeAt: new Date().toISOString()
    };
    simState.alarms.push(newAlarm);
    
    // Save to Database
    try {
      await DBService.createAlarm(newAlarm);
      console.log(`[Alarm] RAISED: ${code} - ${title} [${severity}]`);
    } catch (e) {
      console.error(e.message);
    }
  }
};

const clearAlarm = async (code) => {
  const index = simState.alarms.findIndex(a => a.code === code && a.status === 'Active');
  if (index !== -1) {
    simState.alarms.splice(index, 1);
    
    // Update DB
    try {
      await DBService.clearActiveAlarm(code);
      console.log(`[Alarm] CLEARED: ${code}`);
    } catch (e) {
      console.error(e.message);
    }
  }
};

// Backwash Simulation sequence
let backwashUser = '';
let beforeDeltaP = 0;
let beforeClogging = 0;

const startBackwashCycle = (username) => {
  simState.isBackwashing = true;
  simState.backwashStep = 1;
  simState.backwashProgress = 0;
  backwashUser = username;
  beforeDeltaP = simState.deltaP;
  beforeClogging = simState.cloggingIndex;
  
  console.log(`[Backwash] Started by ${username}. Restricting process flow...`);
};

const runBackwashStep = async () => {
  simState.backwashProgress += 10; // 10% progress per second
  
  if (simState.backwashProgress >= 100) {
    simState.backwashProgress = 0;
    simState.backwashStep += 1;
    
    if (simState.backwashStep === 2) {
      console.log('[Backwash] Flow stopped. Commencing reverse water flushing flow...');
      simState.Q_actual = -3.0; // Reverse flow representation
    } else if (simState.backwashStep === 3) {
      console.log('[Backwash] Flushing active. Flushing sand bed particles...');
    } else if (simState.backwashStep === 4) {
      console.log('[Backwash] Bed particles flushed. Recalibrating media resistance...');
      // Reset filter parameters
      simState.operatingTimeHours = 0.0;
      simState.deltaP = 0.1;
      simState.pressureOutlet = 1.5;
      simState.pressureInlet = 1.6;
      simState.cloggingIndex = 0.0;
      simState.filterStatus = 'Normal';
    } else if (simState.backwashStep === 5) {
      // Completed!
      simState.isBackwashing = false;
      simState.backwashStep = 0;
      simState.Q_actual = simState.Q_set;
      
      console.log('[Backwash] Backwash cycle completed successfully. System recovered.');
      
      // Save maintenance activity to Database
      try {
        await DBService.createMaintenanceLog({
          type: 'Backwash',
          performedBy: backwashUser,
          beforeDeltaP: beforeDeltaP,
          afterDeltaP: 0.1,
          beforeClogging: beforeClogging,
          afterClogging: 0.0,
          durationSeconds: 40,
          notes: 'Standard hydraulic flush and particle clearing cycle. Delta P recovered to 0.10 bar.'
        });
      } catch (err) {
        console.error(`[Backwash] Error logging activity: ${err.message}`);
      }
    }
  }
};
