import React, { useState } from 'react';
import { api } from '../../services/api';
import { useCustomerData } from './useCustomerData';
import { Subscription } from '../../types';
import { Repeat, Pause, Play, RefreshCw, XCircle, ChevronDown, ChevronUp, Loader2, AlertCircle } from 'lucide-react';

const statusStyle: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  PAUSED: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  CONFIRMED: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  DRAFT: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  QUOTATION: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  CLOSED: 'bg-slate-600/15 text-slate-400 border-slate-600/30',
};

const FILTERS = ['ALL', 'ACTIVE', 'PAUSED', 'CONFIRMED', 'CLOSED', 'DRAFT', 'QUOTATION'];

export const MySubscriptions: React.FC = () => {
  const { subscriptions, loading, refresh } = useCustomerData();
  const [filter, setFilter] = useState('ALL');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const filtered = filter === 'ALL' ? subscriptions : subscriptions.filter((s) => s.status === filter);

  const act = async (id: string, fn: () => Promise<any>, okMsg: string) => {
    setBusy(id);
    setMessage('');
    try {
      const res = await fn();
      setMessage(res?.success === false ? (res.message || 'Action failed') : okMsg);
      refresh();
    } catch (e: any) {
      setMessage(e.message || 'Action failed.');
    } finally {
      setBusy(null);
    }
  };

  const handlePause = (s: Subscription) => {
    if (!window.confirm(`Pause "${s.plan?.name || s.subscriptionNumber}"? Billing will stop until you resume.`)) return;
    act(s.id, () => api.pauseSubscription(s.id, 'Paused by customer'), 'Subscription paused.');
  };
  const handleResume = (s: Subscription) => {
    if (!window.confirm(`Resume "${s.plan?.name || s.subscriptionNumber}"? Billing will continue.`)) return;
    act(s.id, () => api.resumeSubscription(s.id), 'Subscription resumed.');
  };
  const handleRenew = (s: Subscription) => {
    if (!window.confirm(`Renew "${s.plan?.name || s.subscriptionNumber}" for another cycle?`)) return;
    act(s.id, () => api.renewSubscription(s.id), 'Subscription renewed.');
  };
  const handleCancel = (s: Subscription) => {
    if (!window.confirm(`Cancel "${s.plan?.name || s.subscriptionNumber}"? This ends the subscription and cannot be undone.`)) return;
    act(s.id, () => api.closeSubscriptionEarly(s.id, 'Cancelled by customer'), 'Subscription cancelled.');
  };

  if (loading) return <div className="flex justify-center py-24"><div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Repeat className="h-6 w-6 text-indigo-400" /> My Subscriptions</h1>
          <p className="text-sm text-slate-400 mt-1">{subscriptions.length} subscription{subscriptions.length === 1 ? '' : 's'} on your account.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filter === f ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {message && <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-slate-200 flex items-center gap-2"><AlertCircle className="h-4 w-4 text-amber-400" />{message}</div>}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-500">No subscriptions in this category.</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((s) => {
            const open = expanded === s.id;
            return (
              <div key={s.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-mono text-xs text-indigo-400 font-bold">{s.subscriptionNumber}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusStyle[s.status] || statusStyle.DRAFT}`}>{s.status}</span>
                    </div>
                    <h3 className="font-bold text-white mt-1.5">{s.plan?.name || 'Subscription'}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      ₹{s.totalAmount.toLocaleString('en-IN')}/{s.billingInterval.toLowerCase()} · Next billing: {new Date(s.nextBillingDate).toLocaleDateString()}
                      {s.expiryDate ? ` · Ends: ${new Date(s.expiryDate).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {s.status === 'ACTIVE' && s.plan?.allowPause && (
                      <button onClick={() => handlePause(s)} disabled={busy === s.id} className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50">
                        {busy === s.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Pause className="h-3 w-3" />} Pause
                      </button>
                    )}
                    {s.status === 'PAUSED' && (
                      <button onClick={() => handleResume(s)} disabled={busy === s.id} className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50">
                        {busy === s.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" />} Resume
                      </button>
                    )}
                    {s.status === 'ACTIVE' && s.plan?.allowRenewal && (
                      <button onClick={() => handleRenew(s)} disabled={busy === s.id} className="px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50">
                        {busy === s.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />} Renew
                      </button>
                    )}
                    {['ACTIVE', 'PAUSED', 'CONFIRMED'].includes(s.status) && (
                      <button onClick={() => handleCancel(s)} disabled={busy === s.id} className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50">
                        {busy === s.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <XCircle className="h-3 w-3" />} Cancel
                      </button>
                    )}
                    <button onClick={() => setExpanded(open ? null : s.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
                      {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                {open && (
                  <div className="border-t border-slate-800/70 px-5 py-4 grid sm:grid-cols-3 gap-4 text-xs">
                    <div><p className="text-slate-500 mb-0.5">Start date</p><p className="text-slate-200">{new Date(s.startDate).toLocaleDateString()}</p></div>
                    <div><p className="text-slate-500 mb-0.5">Payment terms</p><p className="text-slate-200">{s.paymentTerms || '—'}</p></div>
                    <div><p className="text-slate-500 mb-0.5">Subtotal / Tax / Discount</p><p className="text-slate-200">₹{s.subtotal.toLocaleString('en-IN')} / ₹{s.taxAmount.toLocaleString('en-IN')} / ₹{s.discountAmount.toLocaleString('en-IN')}</p></div>
                    {s.cancellationReason && <div className="sm:col-span-3"><p className="text-slate-500 mb-0.5">Cancellation reason</p><p className="text-slate-200">{s.cancellationReason}</p></div>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
