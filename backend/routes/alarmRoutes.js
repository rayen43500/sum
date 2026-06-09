import express from 'express';
import { getAlarms, acknowledgeAlarm } from '../controllers/alarmController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getAlarms);
router.put('/:id/acknowledge', protect, acknowledgeAlarm);

export default router;
