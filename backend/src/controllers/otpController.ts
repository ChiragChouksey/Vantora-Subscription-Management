import { Response } from 'express';
import prisma from '../config/prisma.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';
import { generateOtpCode, hashOtp, sendOtpViaMsg91, isOtpConfigured } from '../services/otpService.js';

const OTP_TTL_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES) || 10;
const OTP_MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const requestOtp = async (req: any, res: Response): Promise<void> => {
  try {
    if (!isOtpConfigured) {
      res.status(503).json({
        success: false,
        message: 'SMS verification is not configured yet. Please contact support.',
      });
      return;
    }

    const phone = String(req.body?.phone || '').replace(/[^\d+]/g, '');
    const email = req.body?.email ? String(req.body.email).trim().toLowerCase() : null;
    const purpose = String(req.body?.purpose || 'PHONE_VERIFY');

    if (!phone || phone.replace(/\D/g, '').length < 10) {
      res.status(400).json({ success: false, message: 'A valid phone number is required.' });
      return;
    }
    if (email && !EMAIL_REGEX.test(email)) {
      res.status(400).json({ success: false, message: 'Invalid email address.' });
      return;
    }

    // Resend cooldown — one OTP per minute per phone+purpose
    const last = await prisma.otpToken.findFirst({
      where: { phone, purpose },
      orderBy: { createdAt: 'desc' },
    });
    if (last && Date.now() - last.createdAt.getTime() < RESEND_COOLDOWN_MS) {
      res.status(429).json({ success: false, message: 'Please wait before requesting another OTP.' });
      return;
    }

    const code = generateOtpCode();
    const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

    await prisma.otpToken.create({
      data: { phone, email, purpose, codeHash: hashOtp(code), expiresAt },
    });

    const result = await sendOtpViaMsg91(phone, code);
    if (!result.sent) {
      res.status(502).json({ success: false, message: result.error || 'Failed to send OTP.' });
      return;
    }

    res.json({
      success: true,
      message: 'OTP sent successfully.',
      expiresInMinutes: OTP_TTL_MINUTES,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to request OTP.' });
  }
};

export const verifyOtp = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const phone = String(req.body?.phone || '').replace(/[^\d+]/g, '');
    const code = String(req.body?.code || '').trim();
    const purpose = String(req.body?.purpose || 'PHONE_VERIFY');
    const email = req.body?.email ? String(req.body.email).trim().toLowerCase() : null;

    if (!phone || !code) {
      res.status(400).json({ success: false, message: 'Phone and OTP code are required.' });
      return;
    }

    const token = await prisma.otpToken.findFirst({
      where: { phone, purpose, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!token) {
      res.status(400).json({ success: false, message: 'No OTP found. Please request a new one.' });
      return;
    }
    if (token.expiresAt.getTime() < Date.now()) {
      res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
      return;
    }
    if (token.attempts >= OTP_MAX_ATTEMPTS) {
      res.status(429).json({ success: false, message: 'Too many attempts. Please request a new OTP.' });
      return;
    }
    if (token.codeHash !== hashOtp(code)) {
      await prisma.otpToken.update({ where: { id: token.id }, data: { attempts: { increment: 1 } } });
      res.status(400).json({ success: false, message: 'Incorrect OTP. Please try again.' });
      return;
    }

    await prisma.otpToken.update({
      where: { id: token.id },
      data: { consumedAt: new Date() },
    });

    // Mark matching user's phone as verified
    const user = await prisma.user.findFirst({
      where: {
        phone,
        ...(email ? { email } : {}),
      },
    });
    if (user) {
      await prisma.user.update({
        where: { id: user.id },
        data: { phoneVerified: true },
      });
    }

    res.json({ success: true, message: 'Phone number verified successfully.', phoneVerified: true });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to verify OTP.' });
  }
};
