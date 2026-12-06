import React, { useEffect, useState } from 'react';
import { ShieldCheck, Loader2, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

interface OtpVerifyProps {
  phone: string;
  email?: string;
  onVerified: () => void;
  onSkip: () => void;
}

const RESEND_SECONDS = 60;

export const OtpVerify: React.FC<OtpVerifyProps> = ({ phone, email, onVerified, onSkip }) => {
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'idle' | 'sent' | 'verified'>('idle');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const requestOtp = async () => {
    setError('');
    setLoading(true);
    try {
      await api.requestOtp({ phone, email, purpose: 'PHONE_VERIFY' });
      setStep('sent');
      setCooldown(RESEND_SECONDS);
    } catch (e: any) {
      setError(e.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (code.length !== 6) {
      setError('Enter the 6-digit OTP.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await api.verifyOtp({ phone, email, code, purpose: 'PHONE_VERIFY' });
      setStep('verified');
      setTimeout(onVerified, 1200);
    } catch (e: any) {
      setError(e.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-indigo-500/15 flex items-center justify-center">
          <ShieldCheck className="h-5 w-5 text-indigo-400" />
        </div>
        <div>
          <h3 className="font-semibold text-white">Verify your phone</h3>
          <p className="text-xs text-slate-400">OTP will be sent to {phone}</p>
        </div>
      </div>

      {step === 'verified' ? (
        <div className="flex items-center gap-2 text-emerald-400 text-sm">
          <CheckCircle2 className="h-4 w-4" /> Phone verified successfully!
        </div>
      ) : step === 'sent' ? (
        <>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="Enter 6-digit OTP"
            inputMode="numeric"
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-center text-lg tracking-[0.5em] font-mono text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
          />
          <button onClick={verifyOtp} disabled={loading || code.length !== 6}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} Verify OTP
          </button>
          <button onClick={requestOtp} disabled={loading || cooldown > 0}
            className="w-full text-xs text-slate-400 hover:text-indigo-400 transition disabled:opacity-50 flex items-center justify-center gap-1.5">
            <RefreshCw className="h-3 w-3" /> {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
          </button>
        </>
      ) : (
        <button onClick={requestOtp} disabled={loading}
          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Send OTP to Phone
        </button>
      )}

      {error && (
        <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
        </div>
      )}

      <button onClick={onSkip} className="w-full text-xs text-slate-500 hover:text-slate-300 transition">
        Skip for now — verify later from profile
      </button>
    </div>
  );
};
