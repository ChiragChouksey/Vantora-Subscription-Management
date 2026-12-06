import { Response } from 'express';
import prisma from '../config/prisma.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';

const CATEGORIES = ['General', 'Billing', 'Subscription', 'Payment', 'Technical', 'Account'];
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

const genTicketNumber = () => `TKT-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

export const createTicket = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { subject, category, message, priority } = req.body || {};
    if (!subject || !String(subject).trim()) {
      res.status(400).json({ success: false, message: 'Subject is required.' });
      return;
    }
    if (!message || !String(message).trim()) {
      res.status(400).json({ success: false, message: 'Message is required.' });
      return;
    }
    const ticket = await prisma.supportTicket.create({
      data: {
        ticketNumber: genTicketNumber(),
        customerId: req.user!.userId,
        subject: String(subject).trim().slice(0, 200),
        category: CATEGORIES.includes(category) ? category : 'General',
        priority: ['LOW', 'NORMAL', 'HIGH'].includes(priority) ? priority : 'NORMAL',
        replies: {
          create: {
            authorId: req.user!.userId,
            authorRole: req.user!.role,
            message: String(message).trim().slice(0, 5000),
          },
        },
      },
      include: { replies: true },
    });
    res.status(201).json({ success: true, ticket });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const listMyTickets = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const isStaffOrAdmin = req.user!.role !== 'CUSTOMER';
    const tickets = await prisma.supportTicket.findMany({
      where: isStaffOrAdmin ? {} : { customerId: req.user!.userId },
      include: { replies: { where: { isInternal: false }, orderBy: { createdAt: 'asc' } }, customer: { select: { name: true, email: true, companyName: true } } },
      orderBy: { updatedAt: 'desc' },
      take: 200,
    });
    res.json({ success: true, tickets });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTicket = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const ticket = await prisma.supportTicket.findUnique({
      where: { id: String(req.params.id) },
      include: { replies: { orderBy: { createdAt: 'asc' } }, customer: { select: { name: true, email: true, companyName: true } } },
    });
    if (!ticket) {
      res.status(404).json({ success: false, message: 'Ticket not found.' });
      return;
    }
    const isOwner = ticket.customerId === req.user!.userId;
    const isStaff = req.user!.role !== 'CUSTOMER';
    if (!isOwner && !isStaff) {
      res.status(403).json({ success: false, message: 'Access denied.' });
      return;
    }
    const replies = isStaff
      ? ticket.replies
      : ticket.replies.filter((r) => !r.isInternal);
    res.json({ success: true, ticket: { ...ticket, replies } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const replyToTicket = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { message, isInternal } = req.body || {};
    if (!message || !String(message).trim()) {
      res.status(400).json({ success: false, message: 'Message is required.' });
      return;
    }
    const ticket = await prisma.supportTicket.findUnique({ where: { id: String(req.params.id) } });
    if (!ticket) {
      res.status(404).json({ success: false, message: 'Ticket not found.' });
      return;
    }
    const isOwner = ticket.customerId === req.user!.userId;
    const isStaff = req.user!.role !== 'CUSTOMER';
    if (!isOwner && !isStaff) {
      res.status(403).json({ success: false, message: 'Access denied.' });
      return;
    }
    if (isInternal && !isStaff) {
      res.status(403).json({ success: false, message: 'Internal notes are staff-only.' });
      return;
    }
    const reply = await prisma.ticketReply.create({
      data: {
        ticketId: ticket.id,
        authorId: req.user!.userId,
        authorRole: req.user!.role,
        message: String(message).trim().slice(0, 5000),
        isInternal: Boolean(isInternal),
      },
    });
    const updated = await prisma.supportTicket.update({
      where: { id: ticket.id },
      data: { status: ticket.status === 'CLOSED' ? 'OPEN' : ticket.status },
    });
    res.status(201).json({ success: true, reply, ticket: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTicketStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (req.user!.role === 'CUSTOMER') {
      res.status(403).json({ success: false, message: 'Only staff can change ticket status.' });
      return;
    }
    const { status } = req.body || {};
    if (!STATUSES.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status.' });
      return;
    }
    const ticket = await prisma.supportTicket.update({
      where: { id: String(req.params.id) },
      data: { status, resolvedAt: status === 'RESOLVED' || status === 'CLOSED' ? new Date() : null },
    });
    res.json({ success: true, ticket });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
