import React, { useEffect, useState } from 'react';
import { Search, Mail, Phone, Building2, RefreshCw, X, Save, Loader2 } from 'lucide-react';
import { api } from '../../services/api';

const STATUS_STYLES: Record<string, string> = {
  NEW: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  IN_PROGRESS: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  RESOLVED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  ARCHIVED: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
};

const STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'];
const TYPES = [
  'General Inquiry', 'Product Information', 'Pricing and Plans', 'Technical Support',
  'Business Partnership', 'Sales Inquiry', 'Billing and Payments', 'Other',
];

export const ContactInquiries: React.FC = () => {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params: any = {};
      if (q.trim()) params.q = q.trim();
      if (status) params.status = status;
      if (type) params.inquiryType = type;
      const res = await api.getContactInquiries(params);
      setInquiries(res.inquiries || []);
      setTotal(res.total || 0);
    } catch (e: any) {
      setError(e.message || 'Failed to load inquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const openDetail = async (inq: any) => {
    try {
      const res = await api.getContactInquiry(inq.id);
      setSelected(res.inquiry);
    } catch {
      setSelected(inq);
    }
  };

  const saveUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await api.updateContactInquiry(selected.id, {
        status: selected.status,
        internalNotes: selected.internalNotes,
      });
      setSelected(res.inquiry);
      await load();
    } catch (e: any) {
      alert(e.message || 'Failed to update inquiry.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls = 'px-3 py-2 rounded-lg border border-slate-700 bg-slate-900/60 text-sm text-slate-200 focus:outline-none focus:border-indigo-500';

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Contact Inquiries</h1>
          <p className="text-sm text-slate-400 mt-1">{total} total submission{total === 1 ? '' : 's'} from the public contact form.</p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 transition">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search name, email, subject or reference…" className={`${inputCls} w-full pl-9`} />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); }} className={inputCls}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select value={type} onChange={(e) => { setType(e.target.value); }} className={inputCls}>
          <option value="">All types</option>
          {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button onClick={load} className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition">Apply</button>
      </div>

      {error && <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{error}</div>}

      {/* Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-800">
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">From</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Received</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-500"><Loader2 className="h-5 w-5 animate-spin inline mr-2" />Loading…</td></tr>
              ) : inquiries.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-500">No inquiries found.</td></tr>
              ) : inquiries.map((inq) => (
                <tr key={inq.id} onClick={() => openDetail(inq)} className="border-b border-slate-800/60 hover:bg-slate-800/30 cursor-pointer transition">
                  <td className="px-5 py-3 font-mono text-xs text-indigo-400">{inq.referenceId}</td>
                  <td className="px-5 py-3">
                    <p className="text-slate-200 font-medium">{inq.name}</p>
                    <p className="text-xs text-slate-500">{inq.email}</p>
                  </td>
                  <td className="px-5 py-3 text-slate-300">{inq.inquiryType}</td>
                  <td className="px-5 py-3 text-slate-300 max-w-[220px] truncate">{inq.subject}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold border ${STATUS_STYLES[inq.status] || STATUS_STYLES.NEW}`}>{inq.status.replace('_', ' ')}</span>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">{new Date(inq.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-5 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-indigo-400">{selected.referenceId}</p>
                <h2 className="text-xl font-bold text-white mt-1">{selected.subject}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><X className="h-4 w-4" /></button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-slate-300"><Mail className="h-4 w-4 text-slate-500" /> {selected.name} · {selected.email}</div>
              {selected.phone && <div className="flex items-center gap-2 text-slate-300"><Phone className="h-4 w-4 text-slate-500" /> {selected.phone}</div>}
              {selected.companyName && <div className="flex items-center gap-2 text-slate-300 sm:col-span-2"><Building2 className="h-4 w-4 text-slate-500" /> {selected.companyName}</div>}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">{selected.inquiryType}</p>
              <p className="text-sm text-slate-200 whitespace-pre-wrap">{selected.message}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Status</label>
                <select value={selected.status} onChange={(e) => setSelected({ ...selected, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-sm text-slate-200 focus:outline-none focus:border-indigo-500">
                  {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Internal Notes</label>
                <textarea rows={3} value={selected.internalNotes || ''} onChange={(e) => setSelected({ ...selected, internalNotes: e.target.value })}
                  placeholder="Private notes (not visible to sender)…" className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 resize-none" />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Received: {new Date(selected.createdAt).toLocaleString()}</span>
              {selected.resolvedAt && <span>Resolved: {new Date(selected.resolvedAt).toLocaleString()}</span>}
            </div>

            <button onClick={saveUpdate} disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition disabled:opacity-60">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
