import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Simulation from '../models/Simulation.js';
import Maintenance from '../models/Maintenance.js';
import Alarm from '../models/Alarm.js';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const FILE_PATH = path.join(DATA_DIR, 'fallback_db.json');

// Ensure database fallback directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial structure for JSON db
const initialData = {
  users: [],
  simulations: [],
  maintenances: [],
  alarms: []
};

if (!fs.existsSync(FILE_PATH)) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
}

const readJSON = () => {
  try {
    const data = fs.readFileSync(FILE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return initialData;
  }
};

const writeJSON = (data) => {
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
};

const getDBState = () => {
  return mongoose.connection.readyState === 1;
};

export const DBService = {
  // --- USERS ---
  async findUserByEmail(email) {
    if (getDBState()) {
      return await User.findOne({ email });
    }
    const db = readJSON();
    return db.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async findUserByEngineerId(engineerId) {
    if (getDBState()) {
      return await User.findOne({ engineerId });
    }
    const db = readJSON();
    return db.users.find(u => u.engineerId === engineerId) || null;
  },

  async createUser(userData) {
    if (getDBState()) {
      const newUser = new User(userData);
      return await newUser.save();
    }
    const db = readJSON();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    
    const newUser = {
      _id: new mongoose.Types.ObjectId().toString(),
      name: userData.name,
      engineerId: userData.engineerId,
      email: userData.email,
      password: hashedPassword,
      role: userData.role || 'Operator',
      createdAt: new Date().toISOString()
    };
    db.users.push(newUser);
    writeJSON(db);
    return newUser;
  },

  async getUsers() {
    if (getDBState()) {
      return await User.find({}, '-password');
    }
    const db = readJSON();
    return db.users.map(({ password, ...u }) => u);
  },

  async deleteUser(id) {
    if (getDBState()) {
      return await User.findByIdAndDelete(id);
    }
    const db = readJSON();
    const index = db.users.findIndex(u => u._id === id);
    if (index !== -1) {
      const deleted = db.users.splice(index, 1);
      writeJSON(db);
      return deleted[0];
    }
    return null;
  },

  async updateUserRole(id, role) {
    if (getDBState()) {
      return await User.findByIdAndUpdate(id, { role }, { new: true });
    }
    const db = readJSON();
    const user = db.users.find(u => u._id === id);
    if (user) {
      user.role = role;
      writeJSON(db);
      return user;
    }
    return null;
  },

  // --- SIMULATION HISTORY ---
  async getSimulationHistory(limit = 100) {
    if (getDBState()) {
      return await Simulation.find().sort({ date: -1 }).limit(limit);
    }
    const db = readJSON();
    return [...db.simulations]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit);
  },

  async createSimulationRecord(simulationData) {
    if (getDBState()) {
      const record = new Simulation(simulationData);
      return await record.save();
    }
    const db = readJSON();
    const record = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...simulationData,
      date: new Date().toISOString()
    };
    db.simulations.push(record);
    writeJSON(db);
    return record;
  },

  // --- MAINTENANCE ---
  async getMaintenanceLogs() {
    if (getDBState()) {
      return await Maintenance.find().sort({ date: -1 });
    }
    const db = readJSON();
    return [...db.maintenances].sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  async createMaintenanceLog(maintenanceData) {
    if (getDBState()) {
      const record = new Maintenance(maintenanceData);
      return await record.save();
    }
    const db = readJSON();
    const record = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...maintenanceData,
      date: new Date().toISOString()
    };
    db.maintenances.push(record);
    writeJSON(db);
    return record;
  },

  // --- ALARMS ---
  async getAlarms() {
    if (getDBState()) {
      return await Alarm.find().sort({ activeAt: -1 });
    }
    const db = readJSON();
    return [...db.alarms].sort((a, b) => new Date(b.activeAt) - new Date(a.activeAt));
  },

  async createAlarm(alarmData) {
    if (getDBState()) {
      const record = new Alarm(alarmData);
      return await record.save();
    }
    const db = readJSON();
    const record = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...alarmData,
      status: 'Active',
      activeAt: new Date().toISOString()
    };
    db.alarms.push(record);
    writeJSON(db);
    return record;
  },

  async acknowledgeAlarm(id, acknowledgedBy) {
    if (getDBState()) {
      return await Alarm.findByIdAndUpdate(
        id,
        {
          status: 'Acknowledged',
          acknowledgedAt: new Date(),
          acknowledgedBy
        },
        { new: true }
      );
    }
    const db = readJSON();
    const alarm = db.alarms.find(a => a._id === id);
    if (alarm) {
      alarm.status = 'Acknowledged';
      alarm.acknowledgedAt = new Date().toISOString();
      alarm.acknowledgedBy = acknowledgedBy;
      writeJSON(db);
      return alarm;
    }
    return null;
  },

  async clearActiveAlarm(code) {
    if (getDBState()) {
      return await Alarm.updateMany(
        { code, status: 'Active' },
        { status: 'Cleared' }
      );
    }
    const db = readJSON();
    let modified = false;
    db.alarms = db.alarms.map(alarm => {
      if (alarm.code === code && alarm.status === 'Active') {
        modified = true;
        return { ...alarm, status: 'Cleared' };
      }
      return alarm;
    });
    if (modified) {
      writeJSON(db);
    }
  }
};
