import express from 'express';
import { getMaintenanceLogs, createMaintenanceLog } from '../controllers/maintenanceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getMaintenanceLogs)
  .post(protect, authorize('Admin', 'Engineer'), createMaintenanceLog);

export default router;
