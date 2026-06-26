import { Router } from 'express';
import { body } from 'express-validator';
import { authController } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.post(
  '/register',
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
  body('role').optional().isIn(['candidate', 'employer']).withMessage('Invalid role'),
  validateRequest,
  authController.register
);

router.post(
  '/login',
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validateRequest,
  authController.login
);

router.post('/refresh', authController.refresh);
router.post('/logout', requireAuth, authController.logout);

router.post(
  '/verify-email',
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('token').notEmpty().withMessage('Verification token is required'),
  validateRequest,
  authController.verifyEmail
);

router.post(
  '/resend-verification',
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  validateRequest,
  authController.resendVerification
);

router.post(
  '/forgot-password',
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  validateRequest,
  authController.forgotPassword
);

router.post(
  '/reset-password',
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
  validateRequest,
  authController.resetPassword
);

router.put(
  '/change-password',
  requireAuth,
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters long'),
  validateRequest,
  authController.changePassword
);

router.get('/me', requireAuth, authController.me);
router.put('/profile', requireAuth, authController.updateProfile);

export default router;
