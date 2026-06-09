import { DBService } from '../services/dbService.js';

// @desc    Get simulation history records
// @route   GET /api/simulation/history
// @access  Private
export const getSimulationHistory = async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 50;
    const history = await DBService.getSimulationHistory(limit);
    res.json({ success: true, history });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error fetching simulation history' });
  }
};
