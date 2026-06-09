import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import axios from 'axios';

const SOCKET_URL = 'http://localhost:5000';

interface TelemetryData {
  isRunning: boolean;
  isBackwashing: boolean;
  backwashStep: number;
  backwashProgress: number;
  Q_set: number;
  Q_actual: number;
  operatingTimeHours: number;
  mes_in: number;
  dco_in: number;
  dbo5_in: number;
  turbidity_in: number;
  sandDiameter: number;
  bedHeight: number;
  filterArea: number;
  pressureInlet: number;
  pressureOutlet: number;
  deltaP: number;
  cloggingIndex: number;
  filterStatus: 'Normal' | 'Warning' | 'Critical';
  uvLampPower: number;
  uvWavelength: number;
  uvLampAge: number;
  uvIntensity: number;
  uvTemperature: number;
  uvExposureTime: number;
  uvDose: number;
  uvLogReduction: number;
  uvDisinfectionEfficiency: number;
  mes_out: number;
  dco_out: number;
  dbo5_out: number;
  turbidity_out: number;
  bacteriaBefore: number;
  bacteriaAfter: number;
  remainingHours: number;
  alarms: any[];
  date?: string;
}

interface SimulationState {
  telemetry: TelemetryData | null;
  historyLogs: any[];
  isConnected: boolean;
  historyData: TelemetryData[]; // Last 30 points for live charts
  socket: Socket | null;
  connectSocket: () => void;
  disconnectSocket: () => void;
  setQ: (q: number) => void;
  setFeedQuality: (data: { mes_in?: number; turbidity_in?: number; dco_in?: number; dbo5_in?: number }) => void;
  setFilterProperties: (data: { sandDiameter?: number; bedHeight?: number; filterArea?: number }) => void;
  setUVProperties: (data: { uvLampAge?: number }) => void;
  toggleSimulation: (running: boolean) => void;
  triggerBackwash: (username: string) => void;
  fetchHistoryLogs: () => Promise<void>;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  telemetry: null,
  historyLogs: [],
  isConnected: false,
  historyData: [],
  socket: null,

  connectSocket: () => {
    if (get().socket) return;

    const socket = io(SOCKET_URL);

    socket.on('connect', () => {
      set({ isConnected: true });
      console.log('[Socket] Connected to telemetry service');
    });

    socket.on('disconnect', () => {
      set({ isConnected: false });
      console.log('[Socket] Disconnected from telemetry service');
    });

    socket.on('telemetry', (data: TelemetryData) => {
      set((state) => {
        // Keep a rolling buffer of the last 30 data points
        const updatedHistory = [...state.historyData, data];
        if (updatedHistory.length > 30) {
          updatedHistory.shift();
        }
        return {
          telemetry: data,
          historyData: updatedHistory
        };
      });
    });

    set({ socket });
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, isConnected: false });
    }
  },

  setQ: (q) => {
    const { socket } = get();
    if (socket) {
      socket.emit('setQ', q);
    }
  },

  setFeedQuality: (data) => {
    const { socket } = get();
    if (socket) {
      socket.emit('setFeedQuality', data);
    }
  },

  setFilterProperties: (data) => {
    const { socket } = get();
    if (socket) {
      socket.emit('setFilterProperties', data);
    }
  },

  setUVProperties: (data) => {
    const { socket } = get();
    if (socket) {
      socket.emit('setUVProperties', data);
    }
  },

  toggleSimulation: (running) => {
    const { socket } = get();
    if (socket) {
      socket.emit('toggleSimulation', running);
    }
  },

  triggerBackwash: (username) => {
    const { socket } = get();
    if (socket) {
      socket.emit('triggerBackwash', username);
    }
  },

  fetchHistoryLogs: async () => {
    try {
      const response = await axios.get('/simulation/history');
      set({ historyLogs: response.data.history });
    } catch (err) {
      console.error('Failed to fetch historical telemetry logs', err);
    }
  }
}));
