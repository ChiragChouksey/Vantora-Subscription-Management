import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCustomerData } from './useCustomerData';
import { Repeat, Receipt, CreditCard, Clock, AlertTriangle, ArrowRight, Sparkles } from 'lucide-react';

interface Props { onNavigateTab: (tab: string) => void; }

const statusColor: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  PAUSED: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  CONFIRMED: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  DRAFT: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  QUOTATION: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  CLOSED: 'bg-slate-600/15 text-slate-400 border-slate-600/30',
};

export const CustomerDashboard: React.FC<Props> = ({ onNavigateTab }) => {
  const { user } = useAuth();
  const { subscriptions, invoices, payments, loading } = useCustomerData();

  const activeSubs = subscriptions.filter((s) => s.status === 'ACTIVE');
  const pendingInvoices = invoices.filter((i) => i.status !== 'PAID' && i.status !== 'CANCELLED');
  const overdue = pendingInvoices.filter((i) => new Date(i.dueDate) < new Date());
  const upcoming = [...activeSubs].sort((a, b) => +new Date(a.nextBillingDate) - +new Date(b.nextBillingDate)).slice(0, 4);
  const recentPayments = [...payments].sort((a, b) => +new Date(b.transactionDate) - +new Date(a.transactionDate)).slice(0, 5);
  const totalSpent = payments.filter((p) => p.status === 'SUCCESS').reduce((s, p) => s + p.amount, 0);
  const pendingAmount = pendingInvoices.reduce((s, i) => s + i.totalAmount, 0);

  const stats = [
    { label: 'Active Subscriptions', value: activeSubs.length, icon: Repeat, tab: 'customer-subscriptions', color: 'text-emerald-400' },
    { label: 'Pending Payments', value: `₹${pendingAmount.toLocaleString('en-IN')}`, icon: CreditCard, tab: 'customer-invoices', color: 'text-amber-400' },
    { label: 'Overdue Invoices', value: overdue.length, icon: AlertTriangle, tab: 'customer-invoices', color: 'text-red-400' },
    { label: 'Total Spent', value: `₹${totalSpent.toLocaleString('en-IN')}`, icon: Receipt, tab: 'customer-invoices', color: 'text-indigo-400' },
  ];

  const quickActions = [
    { label: 'Explore Plans', tab: 'customer-plans', icon: Sparkles },
    { label: 'My Subscriptions', tab: 'customer-subscriptions', icon: Repeat },
    { label: 'View Invoices', tab: 'customer-invoices', icon: Receipt },
    { label: 'Get Support', tab: 'customer-support', icon: Clock },
  ];

  if (loading) return <div className="flex justify-center py-24"><div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>;

  const isNew = subscriptions.length === 0 && invoices.length === 0;

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Welcome */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-purple-950/40 via-slate-900 to-indigo-950/40 p-6">
        <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-sm text-slate-400 mt-1">Here's what's happening with your subscriptions and billing today.</p>
      </div>

      {isNew && (
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-8 text-center">
          <Sparkles className="h-10 w-10 text-indigo-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white">No subscriptions yet</h2>
          <p className="text-sm text-slate-400 mt-1 mb-5">Explore our plans and activate your first subscription in minutes.</p>
          <button onClick={() => onNavigateTab('customer-plans')} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition inline-flex items-center gap-2">
            Explore Plans <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <button key={s.label} onClick={() => onNavigateTab(s.tab)} className="text-left rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-purple-500/40 transition">
            <s.icon className={`h-5 w-5 ${s.color} mb-3`} />
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickActions.map((a) => (
          <button key={a.tab} onClick={() => onNavigateTab(a.tab)} className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm font-medium text-slate-300 hover:border-indigo-500/40 hover:text-white transition">
            <a.icon className="h-4 w-4 text-indigo-400" /> {a.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming renewals */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Clock className="h-4 w-4 text-amber-400" /> Upcoming Renewals</h3>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-500">No active subscriptions.</p>
          ) : (
            <div className="space-y-3">
              {upcoming.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl bg-slate-950/60 border border-slate-800/70 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-white">{s.plan?.name || s.subscriptionNumber}</p>
                    <p className="text-xs text-slate-500">₹{s.totalAmount.toLocaleString('en-IN')}/{s.billingInterval.toLowerCase()}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColor[s.status] || statusColor.DRAFT}`}>
                    {new Date(s.nextBillingDate).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent payments */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><CreditCard className="h-4 w-4 text-emerald-400" /> Recent Payments</h3>
          {recentPayments.length === 0 ? (
            <p className="text-sm text-slate-500">No payments yet.</p>
          ) : (
            <div className="space-y-3">
              {recentPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl bg-slate-950/60 border border-slate-800/70 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-white">{p.paymentNumber}</p>
                    <p className="text-xs text-slate-500">{new Date(p.transactionDate).toLocaleDateString()} · {p.method}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">₹{p.amount.toLocaleString('en-IN')}</p>
                    <span className={`text-[10px] font-bold ${p.status === 'SUCCESS' ? 'text-emerald-400' : p.status === 'FAILED' ? 'text-red-400' : 'text-amber-400'}`}>{p.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
