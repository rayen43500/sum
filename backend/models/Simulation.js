import mongoose from 'mongoose';

const SimulationSchema = new mongoose.Schema({
  flowRate: {
    type: Number,
    required: true
  },
  pressureInlet: {
    type: Number,
    required: true
  },
  pressureOutlet: {
    type: Number,
    required: true
  },
  deltaP: {
    type: Number,
    required: true
  },
  cloggingIndex: {
    type: Number,
    required: true
  },
  filterStatus: {
    type: String,
    enum: ['Normal', 'Warning', 'Critical'],
    default: 'Normal'
  },
  waterQuality: {
    mes: Number,
    dco: Number,
    dbo5: Number,
    turbidity: Number
  },
  uvPerformance: {
    intensity: Number,
    lampLifetime: Number,
    temperature: Number,
    efficiency: Number,
    logReduction: Number
  },
  date: {
    type: Date,
    default: Date.now
  }
});

const Simulation = mongoose.model('Simulation', SimulationSchema);
export default Simulation;
