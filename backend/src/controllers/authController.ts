import { Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import prisma from '../config/prisma.js';
import { generateToken } from '../config/jwt.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';
import { validatePassword, validateEmail } from '../utils/validation.js';
import transporter, { isEmailServiceConfigured } from '../config/email.js';

export const register = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, username, email, password, phone, companyName } = req.body;

    if (!name || !username || !email || !password) {
      res.status(400).json({
        success: false,
        message: 'Name, username, email and password are required.',
      });
      return;
    }

    const normalizedUsername = String(username).trim().toLowerCase();
    const normalizedEmail = String(email).trim().toLowerCase();

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(normalizedUsername)) {
      res.status(400).json({
        success: false,
        message: 'Username must be 3-20 characters and contain only letters, numbers and underscores.',
      });
      return;
    }

    if (!validateEmail(normalizedEmail)) {
      res.status(400).json({
        success: false,
        message: 'Invalid email format.',
      });
      return;
    }

    const passwordCheck = validatePassword(password);

    if (!passwordCheck.valid) {
      res.status(400).json({
        success: false,
        message: passwordCheck.reason,
      });
      return;
    }

    const existingEmail = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingEmail) {
      res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
      return;
    }

    const existingUsername = await prisma.user.findUnique({
      where: { username: normalizedUsername },
    });

    if (existingUsername) {
      res.status(409).json({
        success: false,
        message: 'This username is already taken.',
      });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        username: normalizedUsername,
        email: normalizedEmail,
        passwordHash,
        role: 'CUSTOMER',
        phone,
        companyName,
      },
    });

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role as any,
      name: user.name,
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error registering user.',
    });
  }
};

export const login = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {

    const { email, username, identifier, password, portal } = req.body;

    const allowedPortals = ['CUSTOMER', 'STAFF', 'ADMIN'];

    if (!allowedPortals.includes(portal)) {
      res.status(400).json({
        success: false,
        message: 'Please select a valid login portal.',
      });
      return;
    }

    const loginIdentifier = String(identifier || email || username || '')
      .trim()
      .toLowerCase();

    if (!loginIdentifier || !password) {
      res.status(400).json({
        success: false,
        message: 'Username/email and password are required.',
      });
      return;
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: loginIdentifier },
          { username: loginIdentifier },
        ],
      },
    });

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid username/email or password.',
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid username/email or password.',
      });
      return;
    }

    if (user.role !== portal) {
      res.status(403).json({
        success: false,
        message: 'You are not authorized to access this portal.',
      });
      return;
    }

    if (user.status === 'INACTIVE') {
      res.status(403).json({
        success: false,
        message: 'Your account is inactive. Please contact support.',
      });
      return;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role as any,
      name: user.name,
    });

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
        status: user.status,
        lastLoginAt: user.lastLoginAt,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error logging in.',
    });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        companyName: true,
        phone: true,
        emailVerified: true,
        phoneVerified: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found.',
      });
      return;
    }

    res.json({ success: true, user });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching user.',
    });
  }
};

export const forgotPassword = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const normalizedEmail = String(req.body.email || '').trim().toLowerCase();

    if (!normalizedEmail) {
      res.status(400).json({ success: false, message: 'Email is required.' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      // Security standard: don't reveal if email exists, return success message
      res.json({
        success: true,
        message: 'If the email is registered, a password reset link has been dispatched.',
      });
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpiresAt = new Date(Date.now() + 3600000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetExpiresAt },
    });

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
    const resetLink = `${frontendUrl}/?authView=reset-password&resetToken=${resetToken}`;

    if (!isEmailServiceConfigured || !transporter) {
      res.status(503).json({
        success: false,
        message: 'Email service is not configured. Please set SMTP credentials before requesting a password reset.',
      });
      return;
    }

    const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER;

    if (!fromAddress) {
      res.status(503).json({
        success: false,
        message: 'Email sender address is not configured.',
      });
      return;
    }

    try {
      await transporter.sendMail({
        from: fromAddress,
        to: user.email,
        subject: 'Reset your VANTORA password',
        text: `Hello ${user.name || 'there'},\n\nWe received a request to reset your VANTORA password.\n\nOpen this link to choose a new password:\n${resetLink}\n\nThis link expires in 1 hour. If you did not request this, you can ignore this email.`,
      });
    } catch (emailError: any) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetToken: null,
          resetExpiresAt: null,
        },
      });

      res.status(502).json({
        success: false,
        message: 'Unable to dispatch the password reset email. Please try again later.',
      });
      return;
    }

    res.json({
      success: true,
      message: 'If the email is registered, a password reset link has been dispatched.',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const resetPassword = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      res.status(400).json({ success: false, message: 'Token and new password are required.' });
      return;
    }

    const passwordCheck = validatePassword(newPassword);
    if (!passwordCheck.valid) {
      res.status(400).json({ success: false, message: passwordCheck.reason });
      return;
    }

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      res.status(400).json({ success: false, message: 'Reset token is invalid or has expired.' });
      return;
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetExpiresAt: null,
      },
    });

    res.json({ success: true, message: 'Password has been successfully updated. You can now log in.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ONLY ADMIN CAN CREATE STAFF ACCOUNTS (Strict PDF requirement)
export const createStaff = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Only an Admin can create staff accounts.' });
      return;
    }

    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
      return;
    }

    const passwordCheck = validatePassword(password);
    if (!passwordCheck.valid) {
      res.status(400).json({ success: false, message: passwordCheck.reason });
      return;
    }

    const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'A user with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const staff = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: 'STAFF',
        phone,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Staff member created successfully.',
      staff,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// LIST USERS (Scoped by role)
export const listUsers = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const roleFilter = req.query.role as string | undefined;

    // Customers can only see themselves
    if (req.user?.role === 'CUSTOMER') {
      const user = await prisma.user.findUnique({
        where: { id: req.user.userId },
        select: { id: true, name: true, email: true, role: true, phone: true, companyName: true },
      });
      res.json({ success: true, users: user ? [user] : [] });
      return;
    }

    // Staff cannot view or manage other staff/admin accounts unless filtering customers
    let whereClause: any = {};
    if (req.user?.role === 'STAFF') {
      whereClause.role = 'CUSTOMER';
    } else if (roleFilter) {
      whereClause.role = roleFilter;
    }

    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        companyName: true,
        createdAt: true,
        emailVerified: true,
        phoneVerified: true,
        status: true,
        lastLoginAt: true,
        _count: {
          select: {
            subscriptions: true,
            invoices: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, users });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE USER PROFILE DETAILS (Admin only)
export const updateUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Only an Admin can update user details.' });
      return;
    }

    const id = String(req.params.id);
    const { name, phone, companyName, status } = req.body || {};

    if (name !== undefined && !String(name).trim()) {
      res.status(400).json({ success: false, message: 'Name cannot be empty.' });
      return;
    }

    if (status !== undefined && !['ACTIVE', 'INACTIVE'].includes(String(status))) {
      res.status(400).json({ success: false, message: 'Status must be ACTIVE or INACTIVE.' });
      return;
    }

    if (status === 'INACTIVE' && id === req.user?.userId) {
      res.status(400).json({ success: false, message: 'You cannot deactivate your own account.' });
      return;
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        name: name !== undefined ? String(name).trim() : undefined,
        phone: phone !== undefined ? (phone ? String(phone).trim() : null) : undefined,
        companyName: companyName !== undefined ? (companyName ? String(companyName).trim() : null) : undefined,
        status: status !== undefined ? String(status) : undefined,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        companyName: true,
        emailVerified: true,
        phoneVerified: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    res.json({ success: true, message: 'User updated successfully.', user });
  } catch (error: any) {
    if (error?.code === 'P2025') {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOwnProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, phone, companyName } = req.body || {};
    const data: any = {};
    if (name !== undefined) {
      const n = String(name).trim();
      if (!n || n.length > 120) {
        res.status(400).json({ success: false, message: 'Name is required (max 120 characters).' });
        return;
      }
      data.name = n;
    }
    if (phone !== undefined) data.phone = phone ? String(phone).trim().slice(0, 30) : null;
    if (companyName !== undefined) data.companyName = companyName ? String(companyName).trim().slice(0, 160) : null;

    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data,
      select: { id: true, name: true, email: true, phone: true, companyName: true, emailVerified: true, phoneVerified: true, status: true, lastLoginAt: true, createdAt: true },
    });
    res.json({ success: true, message: 'Profile updated.', user });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const changeOwnPassword = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      res.status(400).json({ success: false, message: 'Current and new password are required.' });
      return;
    }
    const check = validatePassword(newPassword);
    if (!check.valid) {
      res.status(400).json({ success: false, message: check.reason });
      return;
    }
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }
    const match = await bcrypt.compare(String(currentPassword), user.passwordHash);
    if (!match) {
      res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      return;
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(String(newPassword), 10) },
    });
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
