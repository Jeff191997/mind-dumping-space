import cookieParser from 'cookie-parser';
import { json, Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, logout, me } from '../controllers/adminAuthController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again later.' },
});

router.post('/login', loginLimiter, json({ limit: '10kb' }), login);
router.use(cookieParser());
router.get('/me', requireAdmin, me);
router.post('/logout', requireAdmin, logout);

export default router;
