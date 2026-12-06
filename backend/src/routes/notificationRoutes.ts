import { Router } from 'express';
import {
  listNotifications,
  markNotificationRead,
  markOneRead,
} from '../controllers/notificationController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.get('/', authenticate, listNotifications);
router.patch('/read-all', authenticate, markNotificationRead);
router.patch('/:id/read', authenticate, markOneRead);

export default router;
