import { Router } from 'express';
import {
  submitInquiry,
  listInquiries,
  getInquiry,
  updateInquiry,
} from '../controllers/contactController.js';
import { authenticate, requireAdmin } from '../middlewares/auth.js';

const router = Router();

// Public contact form — rate limited per IP (5 submissions / 15 min)
const contactAttempts = new Map<string, { count: number; resetAt: number }>();
const CONTACT_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_MAX_ATTEMPTS = Number(process.env.CONTACT_RATE_LIMIT_MAX) || 5;

router.post('/', (req, res, next) => {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();

  if (contactAttempts.size > 10000) {
    for (const [k, v] of contactAttempts) {
      if (v.resetAt <= now) contactAttempts.delete(k);
    }
  }

  const record = contactAttempts.get(key);
  if (!record || record.resetAt <= now) {
    contactAttempts.set(key, { count: 1, resetAt: now + CONTACT_WINDOW_MS });
    next();
    return;
  }
  if (record.count >= CONTACT_MAX_ATTEMPTS) {
    res.status(429).json({ success: false, message: 'Too many submissions. Please try again later.' });
    return;
  }
  record.count += 1;
  next();
}, submitInquiry);

// Admin-only inquiry management
router.get('/inquiries', authenticate, requireAdmin, listInquiries);
router.get('/inquiries/:id', authenticate, requireAdmin, getInquiry);
router.patch('/inquiries/:id', authenticate, requireAdmin, updateInquiry);

export default router;
