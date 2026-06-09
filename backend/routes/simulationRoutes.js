import express from 'express';
import { getSimulationHistory } from '../controllers/simulationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/history', protect, getSimulationHistory);

export default router;
