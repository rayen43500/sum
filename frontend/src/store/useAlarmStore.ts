import { create } from 'zustand';
import axios from 'axios';

interface Alarm {
  _id: string;
  code: string;
  title: string;
  description: string;
  severity: 'Warning' | 'Critical';
  status: 'Active' | 'Acknowledged' | 'Cleared';
  activeAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
}

interface AlarmState {
  alarms: Alarm[];
  loading: boolean;
  fetchAlarms: () => Promise<void>;
  acknowledgeAlarm: (id: string) => Promise<boolean>;
}

export const useAlarmStore = create<AlarmState>((set, get) => ({
  alarms: [],
  loading: false,

  fetchAlarms: async () => {
    set({ loading: true });
    try {
      const response = await axios.get('/alarms');
      set({ alarms: response.data.alarms, loading: false });
    } catch (err) {
      console.error('Failed to fetch alarms history', err);
      set({ loading: false });
    }
  },

  acknowledgeAlarm: async (id) => {
    try {
      const response = await axios.put(`/alarms/${id}/acknowledge`);
      if (response.data.success) {
        set((state) => ({
          alarms: state.alarms.map((alarm) =>
            alarm._id === id ? response.data.alarm : alarm
          )
        }));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to acknowledge alarm', err);
      return false;
    }
  }
}));
