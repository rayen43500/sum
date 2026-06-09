import express from 'express';
import {
  registerUser,
  loginUser,
  getMe,
  getAllUsers,
  updateUserRole,
  deleteUser
} from '../controllers/authController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

// Admin-only endpoints
router.route('/users')
  .get(protect, authorize('Admin'), getAllUsers);

router.route('/users/:id')
  .delete(protect, authorize('Admin'), deleteUser);

router.route('/users/:id/role')
  .put(protect, authorize('Admin'), updateUserRole);

export default router;
