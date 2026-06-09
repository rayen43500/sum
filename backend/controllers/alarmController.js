import { DBService } from '../services/dbService.js';

// @desc    Get all active and cleared alarms
// @route   GET /api/alarms
// @access  Private
export const getAlarms = async (req, res) => {
  try {
    const alarms = await DBService.getAlarms();
    res.json({ success: true, alarms });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error fetching alarms' });
  }
};

// @desc    Acknowledge a specific active alarm
// @route   PUT /api/alarms/:id/acknowledge
// @access  Private
export const acknowledgeAlarm = async (req, res) => {
  try {
    const username = req.user.name || 'Engineer';
    const alarm = await DBService.acknowledgeAlarm(req.params.id, username);
    
    if (!alarm) {
      return res.status(404).json({ success: false, message: 'Alarm not found' });
    }

    res.json({ success: true, alarm });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error acknowledging alarm' });
  }
};
