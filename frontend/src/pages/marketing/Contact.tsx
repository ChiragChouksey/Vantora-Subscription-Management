import React, { useState } from 'react';
import { ArrowLeft, Mail, Phone, MapPin, Clock, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../../services/api';
import { SceneBackground } from '../../components/SceneBackground';
import { ThemeToggle } from '../../components/ThemeToggle';

interface ContactProps {
  onBack: () => void;
}

const INQUIRY_TYPES = [
  'General Inquiry',
  'Product Information',
  'Pricing and Plans',
  'Technical Support',
  'Business Partnership',
  'Sales Inquiry',
  'Billing and Payments',
  'Other',
];

const inputCls =
  'w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-900/60 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition';
const labelCls = 'block text-sm font-medium text-slate-300 mb-1.5';

export const Contact: React.FC<ContactProps> = ({ onBack }) => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    inquiryType: '',
    subject: '',
    message: '',
    consent: false,
    website: '', // honeypot
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ referenceId?: string; duplicate?: boolean } | null>(null);
  const [serverError, setServerError] = useState('');

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target instanceof HTMLInputElement && e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: '' }));
  };

  const validate = (): boolean => {
    const er: Record<string, string> = {};
    if (!form.name.trim()) er.name = 'Name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er.email = 'Valid email is required';
    if (!form.inquiryType) er.inquiryType = 'Select an inquiry type';
    if (!form.subject.trim()) er.subject = 'Subject is required';
    if (!form.message.trim()) er.message = 'Message is required';
    if (!form.consent) er.consent = 'Please accept the privacy policy';
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.submitContact({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        companyName: form.companyName.trim() || undefined,
        inquiryType: form.inquiryType,
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website,
      });
      setSuccess({ referenceId: res?.inquiry?.referenceId, duplicate: res?.duplicate });
    } catch (err: any) {
      setServerError(err.message || 'Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    { icon: Mail, title: 'Email', value: 'chiragchouksey0809@gmail.com', href: 'mailto:chiragchouksey0809@gmail.com' },
    { icon: Phone, title: 'Phone', value: '+91 9665267463', href: 'tel:+919665267463' },
    { icon: MapPin, title: 'Location', value: 'Pune, Maharashtra, India', href: undefined },
    { icon: Clock, title: 'Business Hours', value: 'Monday – Friday, 10 AM – 6 PM IST', href: undefined },
  ];

  return (
    <div className="relative min-h-screen bg-bg text-slate-100 overflow-hidden">
      <SceneBackground className="opacity-50" />
      <div className="absolute top-4 right-4 z-20"><ThemeToggle /></div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <button onClick={onBack} className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </button>

        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
            Let's Talk About <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">Your Business.</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Have questions about Vantora, need assistance, or looking to explore a business partnership? We're here to help. Get in touch with our team.
          </p>
        </div>

        {/* Contact cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {cards.map((c) => (
            <div key={c.title} className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur p-5 hover:border-indigo-500/40 transition">
              <c.icon className="h-6 w-6 text-indigo-400 mb-3" />
              <p className="text-xs uppercase tracking-wider text-slate-500 mb-1">{c.title}</p>
              {c.href ? (
                <a href={c.href} className="text-sm font-medium text-slate-200 hover:text-indigo-400 transition break-words">{c.value}</a>
              ) : (
                <p className="text-sm font-medium text-slate-200">{c.value}</p>
              )}
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="max-w-3xl mx-auto rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur p-6 sm:p-8">
          {success ? (
            <div className="text-center py-10">
              <CheckCircle2 className="h-14 w-14 text-emerald-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Message Sent</h2>
              <p className="text-slate-400 mb-2">
                {success.duplicate
                  ? 'We already received this inquiry — our team will respond soon.'
                  : "Thank you! Your inquiry has been submitted. We'll get back to you during business hours."}
              </p>
              {success.referenceId && (
                <p className="text-sm text-indigo-400 font-mono mb-6">Reference: {success.referenceId}</p>
              )}
              <button onClick={() => { setSuccess(null); setForm({ name: '', email: '', phone: '', companyName: '', inquiryType: '', subject: '', message: '', consent: false, website: '' }); }}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition">
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Full Name *</label>
                  <input className={inputCls} value={form.name} onChange={set('name')} placeholder="Your full name" />
                  {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className={labelCls}>Business Email *</label>
                  <input type="email" className={inputCls} value={form.email} onChange={set('email')} placeholder="you@company.com" />
                  {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className={labelCls}>Phone Number (optional)</label>
                  <input className={inputCls} value={form.phone} onChange={set('phone')} placeholder="+91 ..." />
                </div>
                <div>
                  <label className={labelCls}>Company Name (optional)</label>
                  <input className={inputCls} value={form.companyName} onChange={set('companyName')} placeholder="Your company" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Inquiry Type *</label>
                  <select className={inputCls} value={form.inquiryType} onChange={set('inquiryType')}>
                    <option value="">Select type…</option>
                    {INQUIRY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {errors.inquiryType && <p className="text-xs text-red-400 mt-1">{errors.inquiryType}</p>}
                </div>
                <div>
                  <label className={labelCls}>Subject *</label>
                  <input className={inputCls} value={form.subject} onChange={set('subject')} placeholder="How can we help?" />
                  {errors.subject && <p className="text-xs text-red-400 mt-1">{errors.subject}</p>}
                </div>
              </div>

              <div>
                <label className={labelCls}>Message *</label>
                <textarea rows={6} className={`${inputCls} resize-none`} value={form.message} onChange={set('message')} placeholder="Tell us about your requirements…" />
                {errors.message && <p className="text-xs text-red-400 mt-1">{errors.message}</p>}
              </div>

              {/* Honeypot — hidden from real users */}
              <input type="text" name="website" value={form.website} onChange={set('website')} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={form.consent} onChange={set('consent')} className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-900 text-indigo-600 focus:ring-indigo-500" />
                <span className="text-sm text-slate-400">
                  I agree to the processing of my data as described in the Privacy Policy. *
                </span>
              </label>
              {errors.consent && <p className="text-xs text-red-400 -mt-3">{errors.consent}</p>}

              {serverError && (
                <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                  <AlertCircle className="h-4 w-4 shrink-0" /> {serverError}
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-indigo-900/40 transition disabled:opacity-60">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {loading ? 'Sending…' : 'Submit Message'}
              </button>
              <p className="text-xs text-slate-500">Support is available Monday–Friday, 10 AM–6 PM IST. We typically respond within one business day.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

