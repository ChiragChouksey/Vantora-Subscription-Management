import { Router } from 'express';
import {
  createTicket,
  listMyTickets,
  getTicket,
  replyToTicket,
  updateTicketStatus,
} from '../controllers/supportController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.post('/tickets', authenticate, createTicket);
router.get('/tickets', authenticate, listMyTickets);
router.get('/tickets/:id', authenticate, getTicket);
router.post('/tickets/:id/replies', authenticate, replyToTicket);
router.patch('/tickets/:id/status', authenticate, updateTicketStatus);

export default router;
