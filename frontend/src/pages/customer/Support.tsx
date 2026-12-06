import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Headset, Plus, Loader2, AlertCircle, Send, MessageSquare } from 'lucide-react';

const CATEGORIES = ['General', 'Billing', 'Subscription', 'Payment', 'Technical', 'Account'];
const STATUS_STYLE: Record<string, string> = {
  OPEN: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  IN_PROGRESS: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  RESOLVED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  CLOSED: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
};

const FAQS = [
  { q: 'How do I pay an invoice?', a: 'Go to Billing & Invoices, find the unpaid invoice and click Pay. You will be redirected to Razorpay\'s secure checkout.' },
  { q: 'How do I pause a subscription?', a: 'Open My Subscriptions, find the active subscription and click Pause. Billing stops until you resume.' },
  { q: 'When will my subscription renew?', a: 'Each subscription shows its next billing date. Invoices are generated automatically on that date.' },
  { q: 'How do I cancel a subscription?', a: 'Open My Subscriptions and click Cancel on the subscription. Cancellation takes effect immediately.' },
  { q: 'Where can I see my payment history?', a: 'Go to Billing & Invoices and switch to the Payments tab.' },
];

export const Support: React.FC = () => {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [reply, setReply] = useState('');
  const [form, setForm] = useState({ subject: '', category: 'General', message: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getTickets();
      setTickets(res.tickets || []);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!form.subject.trim() || !form.message.trim()) { setError('Subject and message are required.'); return; }
    setBusy(true); setError('');
    try {
      await api.createTicket(form);
      setForm({ subject: '', category: 'General', message: '' });
      setShowForm(false);
      load();
    } catch (e: any) {
      setError(e.message || 'Failed to submit ticket.');
    } finally { setBusy(false); }
  };

  const openTicket = async (t: any) => {
    try {
      const res = await api.getTicket(t.id);
      setSelected(res.ticket);
      setReply('');
    } catch { setSelected(t); }
  };

  const sendReply = async () => {
    if (!reply.trim() || !selected) return;
    setBusy(true);
    try {
      await api.replyTicket(selected.id, { message: reply });
      setReply('');
      const res = await api.getTicket(selected.id);
      setSelected(res.ticket);
      load();
    } catch (e: any) { setError(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Headset className="h-6 w-6 text-indigo-400" /> Help & Support</h1>
          <p className="text-sm text-slate-400 mt-1">FAQs, support tickets and direct assistance.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition inline-flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Ticket
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
          <h3 className="font-semibold text-white">Raise a Support Ticket</h3>
          {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center gap-2"><AlertCircle className="h-4 w-4" />{error}</div>}
          <div className="grid sm:grid-cols-2 gap-4">
            <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Subject" className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950/60 text-sm text-white focus:outline-none focus:border-indigo-500" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950/60 text-sm text-white focus:outline-none focus:border-indigo-500">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe your issue in detail…" className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950/60 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none" />
          <button onClick={submit} disabled={busy} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition disabled:opacity-50 inline-flex items-center gap-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Submit Ticket
          </button>
        </div>
      )}

      {/* FAQ */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h3 className="font-semibold text-white mb-3">Frequently Asked Questions</h3>
        <div className="space-y-2">
          {FAQS.map((f, i) => (
            <div key={i} className="rounded-xl border border-slate-800 bg-slate-950/40">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full text-left px-4 py-3 text-sm font-medium text-slate-200 flex items-center justify-between">
                {f.q} <span className="text-slate-500">{openFaq === i ? '−' : '+'}</span>
              </button>
              {openFaq === i && <p className="px-4 pb-3 text-sm text-slate-400">{f.a}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Tickets */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800"><h3 className="font-semibold text-white flex items-center gap-2"><MessageSquare className="h-4 w-4 text-indigo-400" /> My Tickets</h3></div>
        {loading ? (
          <div className="p-8 text-center text-slate-500"><Loader2 className="h-5 w-5 animate-spin inline" /></div>
        ) : tickets.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No support tickets yet.</div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {tickets.map((t) => (
              <button key={t.id} onClick={() => openTicket(t)} className="w-full text-left px-5 py-4 hover:bg-slate-800/30 transition flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{t.subject}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{t.ticketNumber} · {t.category} · {new Date(t.updatedAt).toLocaleDateString()}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${STATUS_STYLE[t.status] || STATUS_STYLE.OPEN}`}>{t.status.replace('_', ' ')}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Ticket detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-indigo-400">{selected.ticketNumber}</p>
                <h3 className="text-lg font-bold text-white mt-1">{selected.subject}</h3>
                <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_STYLE[selected.status] || STATUS_STYLE.OPEN}`}>{selected.status.replace('_', ' ')}</span>
              </div>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-white text-xl leading-none">×</button>
            </div>
            <div className="space-y-3">
              {(selected.replies || []).map((r: any) => (
                <div key={r.id} className={`rounded-xl p-3 text-sm ${r.authorRole === 'CUSTOMER' ? 'bg-indigo-500/10 border border-indigo-500/20 ml-8' : 'bg-slate-800/60 border border-slate-700 mr-8'}`}>
                  <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">{r.authorRole} · {new Date(r.createdAt).toLocaleString()}</p>
                  <p className="text-slate-200 whitespace-pre-wrap">{r.message}</p>
                </div>
              ))}
            </div>
            {selected.status !== 'CLOSED' && (
              <div className="flex gap-2">
                <input value={reply} onChange={(e) => setReply(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendReply()} placeholder="Write a reply…" className="flex-1 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950/60 text-sm text-white focus:outline-none focus:border-indigo-500" />
                <button onClick={sendReply} disabled={busy || !reply.trim()} className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition disabled:opacity-50"><Send className="h-4 w-4" /></button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
