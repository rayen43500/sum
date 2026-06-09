import mongoose from 'mongoose';

const MaintenanceSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    default: 'Backwash'
  },
  performedBy: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  beforeDeltaP: {
    type: Number,
    required: true
  },
  afterDeltaP: {
    type: Number,
    required: true
  },
  beforeClogging: {
    type: Number,
    required: true
  },
  afterClogging: {
    type: Number,
    required: true
  },
  durationSeconds: {
    type: Number,
    required: true
  },
  notes: {
    type: String
  }
});

const Maintenance = mongoose.model('Maintenance', MaintenanceSchema);
export default Maintenance;
