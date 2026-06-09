import { DBService } from '../services/dbService.js';

// @desc    Get all maintenance logs
// @route   GET /api/maintenance
// @access  Private
export const getMaintenanceLogs = async (req, res) => {
  try {
    const logs = await DBService.getMaintenanceLogs();
    res.json({ success: true, logs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error fetching maintenance logs' });
  }
};

// @desc    Create a new manual maintenance log
// @route   POST /api/maintenance
// @access  Private/Engineer
export const createMaintenanceLog = async (req, res) => {
  const { type, beforeDeltaP, afterDeltaP, beforeClogging, afterClogging, durationSeconds, notes } = req.body;

  try {
    if (!type || beforeDeltaP === undefined || afterDeltaP === undefined || beforeClogging === undefined || afterClogging === undefined || durationSeconds === undefined) {
      return res.status(400).json({ success: false, message: 'Please provide all required parameters' });
    }

    const log = await DBService.createMaintenanceLog({
      type,
      performedBy: req.user.name || 'Engineer',
      beforeDeltaP,
      afterDeltaP,
      beforeClogging,
      afterClogging,
      durationSeconds,
      notes
    });

    res.status(201).json({ success: true, log });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error creating maintenance log' });
  }
};
