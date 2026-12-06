import React, { useState } from 'react';
import { api } from '../../services/api';
import { useCustomerData } from './useCustomerData';
import { Invoice, Payment } from '../../types';
import { Receipt, CreditCard, Printer, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

declare const Razorpay: any;

export const Billing: React.FC = () => {
  const { invoices, payments, loading, refresh } = useCustomerData();
  const [tab, setTab] = useState<'invoices' | 'payments'>('invoices');
  const [payingId, setPayingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const payInvoice = async (invoice: Invoice) => {
    setPayingId(invoice.id);
    setMessage(null);
    try {
      const orderRes = await api.createRazorpayOrder(invoice.id);
      if (!orderRes.success) throw new Error(orderRes.message || 'Failed to create payment order');
      if (typeof Razorpay === 'undefined') {
        setMessage({ ok: false, text: 'Razorpay checkout is not available in this browser.' });
        return;
      }
      const rzp = new Razorpay({
        key: orderRes.keyId,
        amount: orderRes.amountInPaise,
        currency: 'INR',
        name: 'VANTORA',
        description: `Invoice ${invoice.invoiceNumber}`,
        order_id: orderRes.orderId,
        prefill: { name: orderRes.customer?.name, email: orderRes.customer?.email, contact: orderRes.customer?.phone },
        theme: { color: '#6366f1' },
        handler: async (response: any) => {
          try {
            const verify = await api.verifyRazorpayPayment({
              invoiceId: invoice.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setMessage(verify.success
              ? { ok: true, text: `Payment verified! Invoice ${invoice.invoiceNumber} is PAID.` }
              : { ok: false, text: `Verification failed: ${verify.message}` });
            refresh();
          } finally {
            setPayingId(null);
          }
        },
        modal: { ondismiss: () => setPayingId(null) },
      });
      rzp.open();
    } catch (e: any) {
      setMessage({ ok: false, text: e.message || 'Payment failed.' });
      setPayingId(null);
    }
  };

  if (loading) return <div className="flex justify-center py-24"><div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>;

  const payStatus = (p: Payment) => p.status === 'SUCCESS' ? 'text-emerald-400' : p.status === 'FAILED' ? 'text-red-400' : 'text-amber-400';

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Receipt className="h-6 w-6 text-indigo-400" /> Billing & Invoices</h1>
        <p className="text-sm text-slate-400 mt-1">All your invoices, payment history and settlements.</p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl border text-sm flex items-center gap-2 ${message.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'}`}>
          {message.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />} {message.text}
        </div>
      )}

      <div className="flex gap-2">
        {(['invoices', 'payments'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-xl text-sm font-semibold transition capitalize ${tab === t ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>{t}</button>
        ))}
      </div>

      {tab === 'invoices' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider">
                <tr><th className="py-3 px-4">Invoice #</th><th className="py-3 px-4">Billing Date</th><th className="py-3 px-4">Due Date</th><th className="py-3 px-4">Total</th><th className="py-3 px-4">Tax / Disc.</th><th className="py-3 px-4">Status</th><th className="py-3 px-4 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {invoices.length === 0 ? (
                  <tr><td colSpan={7} className="py-8 text-center text-slate-500">No invoices yet.</td></tr>
                ) : invoices.map((inv) => {
                  const isPaid = inv.status === 'PAID';
                  const overdue = inv.status !== 'PAID' && inv.status !== 'CANCELLED' && new Date(inv.dueDate) < new Date();
                  return (
                    <tr key={inv.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-white">{inv.invoiceNumber}</td>
                      <td className="py-3.5 px-4">{new Date(inv.billingDate).toLocaleDateString()}</td>
                      <td className={`py-3.5 px-4 ${overdue ? 'text-red-400 font-bold' : ''}`}>{new Date(inv.dueDate).toLocaleDateString()}{overdue && <span className="ml-1 text-[9px] uppercase px-1 py-0.5 rounded bg-red-950 text-red-400">Overdue</span>}</td>
                      <td className="py-3.5 px-4 font-bold text-white">₹{inv.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td className="py-3.5 px-4 text-slate-400">₹{inv.taxAmount.toLocaleString('en-IN')} / ₹{inv.discountAmount.toLocaleString('en-IN')}</td>
                      <td className="py-3.5 px-4"><span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isPaid ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : overdue ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30'}`}>{inv.status}</span></td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button onClick={() => window.print()} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition" title="Print"><Printer className="w-3.5 h-3.5" /></button>
                        {!isPaid && inv.status !== 'CANCELLED' && (
                          <button onClick={() => payInvoice(inv)} disabled={payingId === inv.id} className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition disabled:opacity-50 inline-flex items-center gap-1">
                            {payingId === inv.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CreditCard className="w-3 h-3" />} Pay
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider">
                <tr><th className="py-3 px-4">Payment #</th><th className="py-3 px-4">Date</th><th className="py-3 px-4">Amount</th><th className="py-3 px-4">Method</th><th className="py-3 px-4">Status</th><th className="py-3 px-4">Reference</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {payments.length === 0 ? (
                  <tr><td colSpan={6} className="py-8 text-center text-slate-500">No payments yet.</td></tr>
                ) : payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-white">{p.paymentNumber}</td>
                    <td className="py-3.5 px-4">{new Date(p.transactionDate).toLocaleDateString()}</td>
                    <td className="py-3.5 px-4 font-bold text-white">₹{p.amount.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-4">{p.method}</td>
                    <td className={`py-3.5 px-4 font-semibold ${payStatus(p)}`}>{p.status}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-500 text-[10px]">{p.razorpayPaymentId || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
