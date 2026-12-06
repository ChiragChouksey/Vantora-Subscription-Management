import { Response } from 'express';
import prisma from '../config/prisma.js';
import transporter, { isEmailServiceConfigured } from '../config/email.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';

const INQUIRY_TYPES = [
  'General Inquiry',
  'Product Information',
  'Pricing and Plans',
  'Technical Support',
  'Business Partnership',
  'Sales Inquiry',
  'Billing and Payments',
  'Other',
];

const STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BUSINESS_EMAIL = process.env.CONTACT_NOTIFICATION_EMAIL || 'chiragchouksey0809@gmail.com';

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const generateReferenceId = async (): Promise<string> => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const ref = `INQ-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const existing = await prisma.contactInquiry.findUnique({ where: { referenceId: ref } });
    if (!existing) return ref;
  }
  return `INQ-${Date.now().toString(36).toUpperCase()}`;
};

const sendInquiryEmails = async (inquiry: any): Promise<void> => {
  if (!isEmailServiceConfigured || !transporter) return;

  const from = process.env.SMTP_FROM || 'VANTORA <no-reply@vantora.app>';
  const rows = [
    ['Name', inquiry.name],
    ['Email', inquiry.email],
    ['Phone', inquiry.phone || '—'],
    ['Company', inquiry.companyName || '—'],
    ['Type', inquiry.inquiryType],
    ['Subject', inquiry.subject],
    ['Reference', inquiry.referenceId],
  ]
    .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#64748b;">${k}</td><td style="padding:6px 12px;color:#0f172a;font-weight:600;">${escapeHtml(String(v))}</td></tr>`)
    .join('');

  try {
    await transporter.sendMail({
      from,
      to: BUSINESS_EMAIL,
      subject: `New VANTORA inquiry — ${inquiry.subject} (${inquiry.referenceId})`,
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;"><h2 style="color:#4f46e5;">New Contact Inquiry</h2><table style="border-collapse:collapse;width:100%;background:#f8fafc;border-radius:8px;">${rows}</table><h3 style="color:#0f172a;">Message</h3><p style="color:#334155;white-space:pre-wrap;">${escapeHtml(inquiry.message)}</p></div>`,
    });
  } catch (error) {
    console.error('[Contact] Failed to send admin notification email:', error);
  }

  try {
    await transporter.sendMail({
      from,
      to: inquiry.email,
      subject: `We received your inquiry — ${inquiry.referenceId}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;"><h2 style="color:#4f46e5;">Thank you, ${escapeHtml(inquiry.name)}!</h2><p style="color:#334155;">We have received your inquiry and our team will get back to you during business hours (Monday–Friday, 10 AM–6 PM IST).</p><p style="color:#334155;">Your reference ID: <strong>${escapeHtml(inquiry.referenceId)}</strong></p><p style="color:#64748b;font-size:12px;">VANTORA — Simplify. Automate. Grow.</p></div>`,
    });
  } catch (error) {
    console.error('[Contact] Failed to send acknowledgement email:', error);
  }
};

export const submitInquiry = async (req: any, res: Response): Promise<void> => {
  try {
    // Honeypot spam protection — silently accept without saving
    if (req.body?.website) {
      res.status(201).json({ success: true, message: 'Inquiry submitted successfully.' });
      return;
    }

    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = req.body?.phone ? String(req.body.phone).trim() : null;
    const companyName = req.body?.companyName ? String(req.body.companyName).trim() : null;
    const inquiryType = String(req.body?.inquiryType || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const message = String(req.body?.message || '').trim();

    if (!name || name.length > 120) {
      res.status(400).json({ success: false, message: 'Name is required (max 120 characters).' });
      return;
    }
    if (!EMAIL_REGEX.test(email) || email.length > 190) {
      res.status(400).json({ success: false, message: 'A valid email address is required.' });
      return;
    }
    if (!INQUIRY_TYPES.includes(inquiryType)) {
      res.status(400).json({ success: false, message: 'Please select a valid inquiry type.' });
      return;
    }
    if (!subject || subject.length > 200) {
      res.status(400).json({ success: false, message: 'Subject is required (max 200 characters).' });
      return;
    }
    if (!message || message.length > 5000) {
      res.status(400).json({ success: false, message: 'Message is required (max 5000 characters).' });
      return;
    }

    // Duplicate submission prevention within a short window
    const duplicateWindow = new Date(Date.now() - 10 * 60 * 1000);
    const duplicate = await prisma.contactInquiry.findFirst({
      where: { email, subject, createdAt: { gte: duplicateWindow } },
      orderBy: { createdAt: 'desc' },
    });
    if (duplicate) {
      res.status(201).json({
        success: true,
        duplicate: true,
        inquiry: { id: duplicate.id, referenceId: duplicate.referenceId },
        message: 'We already received this inquiry. Our team will respond soon.',
      });
      return;
    }

    const referenceId = await generateReferenceId();
    const inquiry = await prisma.contactInquiry.create({
      data: { referenceId, name, email, phone, companyName, inquiryType, subject, message },
    });

    // Fire-and-forget email notifications; never block the response on SMTP
    void sendInquiryEmails(inquiry);

    res.status(201).json({
      success: true,
      inquiry: { id: inquiry.id, referenceId: inquiry.referenceId },
      message: 'Thank you! Your inquiry has been submitted.',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to submit inquiry.' });
  }
};

export const listInquiries = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { status, inquiryType, q } = req.query as Record<string, string>;
    const where: any = {};
    if (status && STATUSES.includes(status)) where.status = status;
    if (inquiryType) where.inquiryType = inquiryType;
    if (q) {
      where.OR = [
        { name: { contains: q } },
        { email: { contains: q } },
        { subject: { contains: q } },
        { referenceId: { contains: q } },
        { companyName: { contains: q } },
      ];
    }

    const [inquiries, total] = await Promise.all([
      prisma.contactInquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 300,
      }),
      prisma.contactInquiry.count({ where }),
    ]);

    res.json({ success: true, inquiries, total });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInquiry = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const inquiry = await prisma.contactInquiry.findUnique({ where: { id: String(req.params.id) } });
    if (!inquiry) {
      res.status(404).json({ success: false, message: 'Inquiry not found.' });
      return;
    }
    res.json({ success: true, inquiry });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateInquiry = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { status, internalNotes } = req.body || {};
    const data: any = {};

    if (status !== undefined) {
      if (!STATUSES.includes(status)) {
        res.status(400).json({ success: false, message: 'Invalid status.' });
        return;
      }
      data.status = status;
      data.resolvedAt = status === 'RESOLVED' ? new Date() : null;
    }
    if (internalNotes !== undefined) {
      data.internalNotes = internalNotes ? String(internalNotes).slice(0, 5000) : null;
    }

    const inquiry = await prisma.contactInquiry.update({
      where: { id: String(req.params.id) },
      data,
    });
    res.json({ success: true, inquiry });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
