import { Router } from 'express';
import {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  createStaff,
  listUsers,
  updateUser,
  updateOwnProfile,
  changeOwnPassword,
} from '../controllers/authController.js';
import { authenticate, requireAdmin, requireStaffOrAdmin } from '../middlewares/auth.js';
import { requestOtp, verifyOtp } from '../controllers/otpController.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/otp/request', requestOtp);
router.post('/otp/verify', verifyOtp);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateOwnProfile);
router.post('/change-password', authenticate, changeOwnPassword);

// Admin-only route to create staff accounts (as required by PDF)
router.post('/staff', authenticate, requireAdmin, createStaff);

// User listings (Staff/Admin)
router.get('/users', authenticate, requireStaffOrAdmin, listUsers);
router.put('/users/:id', authenticate, requireAdmin, updateUser);

export default router;
