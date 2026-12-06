import crypto from 'crypto';

const MSG91_AUTH_KEY = process.env.MSG91_AUTH_KEY || '';
const MSG91_TEMPLATE_ID = process.env.MSG91_TEMPLATE_ID || '';
const MSG91_OTP_EXPIRY = process.env.MSG91_OTP_EXPIRY || '10';

export const isOtpConfigured = Boolean(MSG91_AUTH_KEY && MSG91_TEMPLATE_ID);

export const hashOtp = (code: string): string => {
  const secret = process.env.JWT_SECRET || 'vantora-otp-secret';
  return crypto.createHmac('sha256', secret).update(code).digest('hex');
};

export const generateOtpCode = (): string => {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
};

export const sendOtpViaMsg91 = async (phone: string, code: string): Promise<{ sent: boolean; error?: string }> => {
  if (!isOtpConfigured) {
    return { sent: false, error: 'SMS provider is not configured. Set MSG91_AUTH_KEY and MSG91_TEMPLATE_ID.' };
  }

  const mobile = phone.replace(/[^\d]/g, '');
  const params = new URLSearchParams({
    template_id: MSG91_TEMPLATE_ID,
    mobile,
    authkey: MSG91_AUTH_KEY,
    otp: code,
    otp_expiry: MSG91_OTP_EXPIRY,
  });

  try {
    const response = await fetch(`https://control.msg91.com/api/v5/otp?${params.toString()}`, {
      method: 'GET',
      headers: { accept: 'application/json' },
    });
    const data: any = await response.json().catch(() => ({}));
    if (response.ok && (data.type === 'success' || data.message === 'success')) {
      return { sent: true };
    }
    return { sent: false, error: data.message || `MSG91 error (${response.status})` };
  } catch (error: any) {
    return { sent: false, error: error.message || 'SMS provider unreachable' };
  }
};
