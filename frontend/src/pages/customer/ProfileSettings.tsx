import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { User as UserIcon, Building, Phone, Mail, ShieldCheck, KeyRound, LogOut, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950/60 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition';
const labelCls = 'block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider';

export const ProfileSettings: React.FC = () => {
  const { user, logout, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', companyName: user?.companyName || '' });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      const res = await api.updateProfile(form);
      setMsg({ ok: true, text: res.message || 'Profile updated.' });
      refreshUser?.();
    } catch (err: any) {
      setMsg({ ok: false, text: err.message || 'Update failed.' });
    } finally { setBusy(false); }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) { setMsg({ ok: false, text: 'New passwords do not match.' }); return; }
    setBusy(true); setMsg(null);
    try {
      const res = await api.changePassword({ currentPassword: pw.current, newPassword: pw.next });
      setMsg({ ok: true, text: res.message || 'Password changed.' });
      setPw({ current: '', next: '', confirm: '' });
    } catch (err: any) {
      setMsg({ ok: false, text: err.message || 'Password change failed.' });
    } finally { setBusy(false); }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><UserIcon className="h-6 w-6 text-indigo-400" /> Profile & Settings</h1>
        <p className="text-sm text-slate-400 mt-1">Manage your account details and security.</p>
      </div>

      {msg && (
        <div className={`p-4 rounded-xl border text-sm flex items-center gap-2 ${msg.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'}`}>
          {msg.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />} {msg.text}
        </div>
      )}

      {/* Account status */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-[10px] uppercase tracking-wider text-slate-500">Role</p>
          <p className="text-sm font-bold text-white mt-1 flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-indigo-400" />{user?.role}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-[10px] uppercase tracking-wider text-slate-500">Email</p>
          <p className="text-sm font-bold text-white mt-1 flex items-center gap-1.5"><Mail className="h-4 w-4 text-slate-500" />{user?.emailVerified ? 'Verified' : 'Unverified'}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-[10px] uppercase tracking-wider text-slate-500">Phone</p>
          <p className="text-sm font-bold text-white mt-1 flex items-center gap-1.5"><Phone className="h-4 w-4 text-slate-500" />{user?.phoneVerified ? 'Verified' : 'Unverified'}</p>
        </div>
      </div>

      {/* Profile form */}
      <form onSubmit={saveProfile} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <h3 className="font-semibold text-white">Personal Details</h3>
        <div>
          <label className={labelCls}>Full Name</label>
          <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Phone</label>
            <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 ..." />
          </div>
          <div>
            <label className={labelCls}>Company</label>
            <input className={inputCls} value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} placeholder="Company name" />
          </div>
        </div>
        <div>
          <label className={labelCls}>Email (read-only)</label>
          <input className={`${inputCls} opacity-60`} value={user?.email || ''} disabled />
        </div>
        <button type="submit" disabled={busy} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition disabled:opacity-50 inline-flex items-center gap-2">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save Profile
        </button>
      </form>

      {/* Password */}
      <form onSubmit={savePassword} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <h3 className="font-semibold text-white flex items-center gap-2"><KeyRound className="h-4 w-4 text-amber-400" /> Change Password</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div><label className={labelCls}>Current</label><input type="password" className={inputCls} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required /></div>
          <div><label className={labelCls}>New</label><input type="password" className={inputCls} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required /></div>
          <div><label className={labelCls}>Confirm</label><input type="password" className={inputCls} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required /></div>
        </div>
        <button type="submit" disabled={busy} className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-sm font-semibold transition disabled:opacity-50">Update Password</button>
      </form>

      <button onClick={logout} className="w-full py-3 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-300 text-sm font-semibold transition flex items-center justify-center gap-2">
        <LogOut className="h-4 w-4" /> Log out
      </button>
    </div>
  );
};
