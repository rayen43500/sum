import mongoose from 'mongoose';

const AlarmSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    enum: ['Warning', 'Critical'],
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Acknowledged', 'Cleared'],
    default: 'Active'
  },
  activeAt: {
    type: Date,
    default: Date.now
  },
  acknowledgedAt: {
    type: Date
  },
  acknowledgedBy: {
    type: String
  }
});

const Alarm = mongoose.model('Alarm', AlarmSchema);
export default Alarm;
