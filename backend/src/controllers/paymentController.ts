import { Response } from 'express';
import crypto from 'crypto';
import prisma from '../config/prisma.js';
import { razorpayInstance, isRazorpayConfigured, verifyRazorpaySignature } from '../config/razorpay.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';

export const listPayments = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { customerId, invoiceId, method, status } = req.query;

    const where: any = {};

    if (req.user?.role === 'CUSTOMER') {
      where.customerId = req.user.userId;
    } else if (customerId) {
      where.customerId = String(customerId);
    }

    if (invoiceId) where.invoiceId = String(invoiceId);
    if (method) where.method = String(method).toUpperCase();
    if (status) where.status = String(status).toUpperCase();

    const payments = await prisma.payment.findMany({
      where,
      include: {
        customer: { select: { id: true, name: true, email: true, companyName: true } },
        invoice: {
          select: {
            id: true,
            invoiceNumber: true,
            totalAmount: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, payments });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Create a Razorpay Order for an Invoice
 */

export const createRazorpayOrder = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { invoiceId } = req.body;

    if (!invoiceId) {
      res.status(400).json({ success: false, message: 'Invoice ID is required.' });
      return;
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        customer: {
          select: { id: true, name: true, email: true, phone: true },
        },
        payments: {
          where: { status: 'SUCCESS' },
          select: { amount: true },
        },
      },
    });

    if (!invoice) {
      res.status(404).json({ success: false, message: 'Invoice not found.' });
      return;
    }

    if (req.user?.role === 'CUSTOMER' && invoice.customerId !== req.user.userId) {
      res.status(403).json({ success: false, message: 'Unauthorized to pay for this invoice.' });
      return;
    }

    if (invoice.status === 'PAID') {
      res.status(400).json({ success: false, message: 'Invoice is already fully paid.' });
      return;
    }

    const totalPaid = invoice.payments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0
    );
    const remainingAmount = Number(invoice.totalAmount) - totalPaid;

    if (remainingAmount <= 0) {
      res.status(400).json({ success: false, message: 'This invoice has already been settled.' });
      return;
    }

    if (!isRazorpayConfigured()) {
      res.status(503).json({
        success: false,
        message: 'Online payments are currently unavailable. Please try again later.',
      });
      return;
    }

    const amountInPaise = Math.round(remainingAmount * 100);

    const order = await razorpayInstance.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: invoice.invoiceNumber,
      notes: {
        invoiceId: invoice.id,
        customerId: invoice.customerId,
      },
    });

    const orderId = order.id;

    res.json({
      success: true,
      orderId,
      amount: remainingAmount,
      amountInPaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
      invoiceNumber: invoice.invoiceNumber,
      customer: {
        name: invoice.customer.name,
        email: invoice.customer.email,
        phone: invoice.customer.phone || undefined,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Verify Razorpay payment signature & update invoice to PAID
 */
export const verifyRazorpayPayment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { invoiceId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!invoiceId || !razorpayOrderId || !razorpayPaymentId) {
      res.status(400).json({ success: false, message: 'Missing required Razorpay payment verification fields.' });
      return;
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice) {
      res.status(404).json({ success: false, message: 'Invoice not found.' });
      return;
    }

    if (req.user?.role === 'CUSTOMER' && invoice.customerId !== req.user.userId) {
      res.status(403).json({
        success: false,
        message: 'Unauthorized to verify payment for this invoice.',
      });
      return;
    }

    if (invoice.status === 'PAID') {
      res.status(400).json({ success: false, message: 'This invoice has already been settled.' });
      return;
    }

    if (!razorpaySignature) {
      res.status(400).json({
        success: false,
        message: 'Payment signature is required.',
      });
      return;
    }

    const isValid = verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isValid) {
      res.status(400).json({ success: false, message: 'Invalid payment signature. Verification failed.' });
      return;
    }

    const invoicePayments = await prisma.payment.findMany({
      where: {
        invoiceId: invoice.id,
        status: 'SUCCESS',
      },
      select: { amount: true },
    });

    const totalPaid = invoicePayments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0
    );
    const remainingAmount = Number(invoice.totalAmount) - totalPaid;

    if (remainingAmount <= 0) {
      res.status(400).json({ success: false, message: 'This invoice has already been settled.' });
      return;
    }

    const expectedAmount = Math.round(remainingAmount * 100);

    const razorpayOrder = await razorpayInstance.orders.fetch(razorpayOrderId);
    const razorpayPayment = await razorpayInstance.payments.fetch(razorpayPaymentId);

    if (
      razorpayOrder.id !== razorpayOrderId ||
      razorpayOrder.amount !== expectedAmount ||
      razorpayOrder.currency !== 'INR' ||
      razorpayOrder.status !== 'paid' ||
      razorpayOrder.notes?.invoiceId !== invoice.id ||
      razorpayOrder.notes?.customerId !== invoice.customerId ||
      razorpayPayment.order_id !== razorpayOrderId ||
      razorpayPayment.amount !== expectedAmount ||
      razorpayPayment.currency !== 'INR' ||
      razorpayPayment.status !== 'captured'
    ) {
      res.status(400).json({
        success: false,
        message: 'Payment details do not match this invoice.',
      });
      return;
    }

    const existingPayment = await prisma.payment.findFirst({
      where: {
        razorpayPaymentId,
      },
    });

    if (existingPayment) {
      res.status(409).json({
        success: false,
        message: 'This Razorpay payment has already been recorded.',
      });
      return;
    }

    const payment = await prisma.$transaction(async (tx) => {
      const currentInvoice = await tx.invoice.findUnique({
        where: { id: invoice.id },
      });

      if (!currentInvoice) {
        return { error: 'Invoice not found.' };
      }

      if (currentInvoice.status === 'PAID') {
        return { error: 'This invoice has already been settled.' };
      }

      const invoicePayments = await tx.payment.findMany({
        where: {
          invoiceId: invoice.id,
          status: 'SUCCESS',
        },
        select: {
          amount: true,
        },
      });

      const totalPaid = invoicePayments.reduce(
        (sum, item) => sum + Number(item.amount),
        0
      );

      const remainingAmount =
        Number(currentInvoice.totalAmount) - totalPaid;

      if (Number(currentInvoice.totalAmount) <= totalPaid || remainingAmount <= 0) {
        return { error: 'This invoice has already been settled.' };
      }

      const paymentNumber = `PAY-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const p = await tx.payment.create({
        data: {
          paymentNumber,
          invoiceId: invoice.id,
          customerId: invoice.customerId,
          amount: Math.min(Number(razorpayPayment.amount) / 100, remainingAmount),
          method: 'RAZORPAY',
          status: 'SUCCESS',
          razorpayOrderId,
          razorpayPaymentId,
          razorpaySignature: razorpaySignature,
          transactionDate: new Date(),
          notes: `Verified Razorpay payment for ${currentInvoice.invoiceNumber}`,
        },
      });

      const updatedPayments = [...invoicePayments, p];
      const totalPaidAfter = updatedPayments.reduce(
        (sum, item) => sum + Number(item.amount),
        0
      );

      if (totalPaidAfter >= Number(currentInvoice.totalAmount)) {
        await tx.invoice.update({
          where: { id: invoice.id },
          data: {
            status: 'PAID',
            paidAt: new Date(),
          },
        });
      }

      return { payment: p };
    });

    if ('error' in payment) {
      res.status(400).json({
        success: false,
        message: payment.error,
      });
      return;
    }

    const recordedPayment = payment.payment;

    res.json({
      success: true,
      message: `Payment ${recordedPayment.paymentNumber} recorded successfully. Invoice ${invoice.invoiceNumber} updated.`,
      payment: recordedPayment,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Record Manual Payment (Admin/Staff: Cash, Bank Transfer, Cheque)
 */
export const recordManualPayment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (
      req.user?.role !== 'ADMIN' &&
      req.user?.role !== 'STAFF'
    ) {
      res.status(403).json({
        success: false,
        message: 'Only staff or admin can record manual payments.',
      });
      return;
    }
    const { invoiceId, amount, method, notes } = req.body;

    const allowedMethods = ['CASH', 'BANK_TRANSFER', 'CHEQUE'];

    const paymentMethod = method
      ? String(method).toUpperCase()
      : 'BANK_TRANSFER';

    if (!allowedMethods.includes(paymentMethod)) {
      res.status(400).json({
        success: false,
        message: 'Invalid payment method.',
      });
      return;
    }
    if (!invoiceId || amount === undefined) {
      res.status(400).json({ success: false, message: 'Invoice ID and payment amount are required.' });
      return;
    }

    const paymentAmount = Number(amount);

    if (
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0
    ) {
      res.status(400).json({
        success: false,
        message: 'Payment amount must be a valid positive number.',
      });
      return;
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice) {
      res.status(404).json({ success: false, message: 'Invoice not found.' });
      return;
    }

    if (invoice.status === 'PAID') {
      res.status(400).json({
        success: false,
        message: 'This invoice has already been paid.',
      });
      return;
    }

    const totalPaid = await prisma.payment.aggregate({
      where: {
        invoiceId: invoice.id,
        status: 'SUCCESS',
      },
      _sum: {
        amount: true,
      },
    });

    const remainingAmount =
      Number(invoice.totalAmount) - Number(totalPaid._sum.amount || 0);

    if (paymentAmount > remainingAmount) {
      res.status(400).json({
        success: false,
        message: `Payment exceeds the remaining balance of ₹${remainingAmount}.`,
      });
      return;
    }

    const paymentNumber = `PAY-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const result = await prisma.$transaction(async (tx) => {
      const currentInvoice = await tx.invoice.findUnique({
        where: { id: invoice.id },
      });

      if (!currentInvoice) {
        return { error: 'Invoice not found.' };
      }

      if (currentInvoice.status === 'PAID') {
        return { error: 'This invoice has already been paid.' };
      }

      const existingPayments = await tx.payment.findMany({
        where: {
          invoiceId: invoice.id,
          status: 'SUCCESS',
        },
      });

      const totalPaid = existingPayments.reduce(
        (sum, item) => sum + Number(item.amount),
        0
      );

      const remainingAmount =
        Number(currentInvoice.totalAmount) - totalPaid;

      if (paymentAmount > remainingAmount) {
        return {
          error: `Payment exceeds the remaining balance of ₹${remainingAmount}.`,
        };
      }

      const p = await tx.payment.create({
        data: {
          paymentNumber,
          invoiceId: invoice.id,
          customerId: invoice.customerId,
          amount: paymentAmount,
          method: paymentMethod,
          status: 'SUCCESS',
          transactionDate: new Date(),
          notes: notes || 'Manual payment recorded by staff/admin',
        },
      });

      if (totalPaid + paymentAmount >= Number(currentInvoice.totalAmount)) {
        await tx.invoice.update({
          where: { id: invoice.id },
          data: {
            status: 'PAID',
            paidAt: new Date(),
          },
        });
      } else if (currentInvoice.status === 'DRAFT') {
        await tx.invoice.update({
          where: { id: invoice.id },
          data: {
            status: 'CONFIRMED',
          },
        });
      }

      return { payment: p };
    });

    if ('error' in result) {
      res.status(400).json({
        success: false,
        message: result.error,
      });
      return;
    }

    const payment = result.payment;
    res.status(201).json({
      success: true,
      message: `Payment ${paymentNumber} recorded successfully.`,
      payment,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};