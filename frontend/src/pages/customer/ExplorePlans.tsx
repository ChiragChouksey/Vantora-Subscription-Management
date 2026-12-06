import React, { useState } from 'react';
import { api } from '../../services/api';
import { useCustomerData } from './useCustomerData';
import { Plan } from '../../types';
import { CheckCircle2, Sparkles, Loader2, AlertCircle, ArrowRight } from 'lucide-react';

const intervalLabel: Record<string, string> = { DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month', YEARLY: 'year' };

export const ExplorePlans: React.FC = () => {
  const { plans, loading, refresh } = useCustomerData();
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubscribe = async (plan: Plan) => {
    if (!window.confirm(`Subscribe to "${plan.name}" at ₹${plan.price}/${intervalLabel[plan.billingInterval] || plan.billingInterval}?`)) return;
    setSubscribing(plan.id);
    setMessage(null);
    try {
      const res = await api.createSubscription({ planId: plan.id, quantity: plan.minQuantity || 1, initialStatus: 'CONFIRMED' });
      if (res.success) {
        setMessage({ ok: true, text: `Subscription ${res.subscription?.subscriptionNumber || ''} created! It will appear under My Subscriptions.` });
        refresh();
      } else {
        setMessage({ ok: false, text: res.message || 'Could not create subscription.' });
      }
    } catch (e: any) {
      setMessage({ ok: false, text: e.message || 'Subscription failed.' });
    } finally {
      setSubscribing(null);
    }
  };

  if (loading) return <div className="flex justify-center py-24"><div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Sparkles className="h-6 w-6 text-indigo-400" /> Explore Plans</h1>
        <p className="text-sm text-slate-400 mt-1">Choose a subscription plan and activate it instantly.</p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl border text-sm flex items-center gap-2 ${message.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'}`}>
          {message.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />} {message.text}
        </div>
      )}

      {plans.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-500">
          No plans are currently available. Please check back later or contact support.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div key={plan.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 flex flex-col hover:border-indigo-500/40 transition">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-white text-lg">{plan.name}</h3>
                  <p className="text-xs text-slate-500">{plan.product?.name || 'Subscription Plan'}</p>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  {intervalLabel[plan.billingInterval] || plan.billingInterval}
                </span>
              </div>

              <div className="mb-4">
                <span className="text-3xl font-extrabold text-white">₹{plan.price.toLocaleString('en-IN')}</span>
                <span className="text-sm text-slate-500">/{intervalLabel[plan.billingInterval] || plan.billingInterval}</span>
              </div>

              <ul className="space-y-2 text-sm text-slate-400 mb-6 flex-1">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Billed {intervalLabel[plan.billingInterval] || plan.billingInterval}ly</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Min. quantity: {plan.minQuantity}</li>
                {plan.allowPause && <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Pause allowed</li>}
                {plan.allowRenewal && <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Auto-renewal supported</li>}
                {plan.availableUntil && <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Available until {new Date(plan.availableUntil).toLocaleDateString()}</li>}
              </ul>

              <button onClick={() => handleSubscribe(plan)} disabled={subscribing === plan.id}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2">
                {subscribing === plan.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <><span>Subscribe</span><ArrowRight className="h-4 w-4" /></>}
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-slate-500">Subscriptions are billed automatically per the plan's cycle. Invoices and payment links appear under Billing & Invoices.</p>
    </div>
  );
};
