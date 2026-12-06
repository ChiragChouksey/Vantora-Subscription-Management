import React from 'react';
import {
  ArrowLeft, ArrowRight, CheckCircle2, CreditCard, FileText, LineChart,
  ShieldCheck, Sparkles, Users, Zap, RefreshCw, Bell, Globe, Headset,
  BarChart3, KeyRound, MousePointerClick, Building2, Store, GraduationCap,
  Crown, Rocket,
} from 'lucide-react';
import { SceneBackground } from '../../components/SceneBackground';
import { ThemeToggle } from '../../components/ThemeToggle';

export type SitePageKey = 'about' | 'features' | 'solutions' | 'pricing' | 'why';

interface SitePageProps {
  page: SitePageKey;
  onBack: () => void;
  onGetStarted: () => void;
  onSignIn: () => void;
  onContact: () => void;
}

const cardCls = 'rounded-2xl border border-slate-800 bg-slate-900/60 p-6 hover:border-amber-300/30 transition';
const h2Cls = 'text-3xl font-bold text-white';

const featureItems = [
  { icon: RefreshCw, title: 'Subscription Lifecycle', desc: 'Create, activate, pause, resume, renew and cancel subscriptions with full history tracking.' },
  { icon: CreditCard, title: 'Automated Recurring Billing', desc: 'Billing schedules, duplicate invoice prevention, retry handling and billing logs.' },
  { icon: FileText, title: 'Invoice Management', desc: 'PDF invoices, print, tax and discount calculations, paid/pending/overdue tracking.' },
  { icon: LineChart, title: 'Revenue Analytics', desc: 'MRR, ARR, collection trends, churn indicators and financial reports from real data.' },
  { icon: Users, title: 'Customer Self-Service', desc: 'Customers view subscriptions, invoices, receipts and manage their own account.' },
  { icon: Sparkles, title: 'AI Subscription Assistant', desc: 'Ask questions about billing, invoices and subscriptions in plain language.' },
  { icon: Bell, title: 'Notifications', desc: 'Payment, renewal, invoice and account alerts via in-app and email channels.' },
  { icon: ShieldCheck, title: 'Role-Based Security', desc: 'Admin, staff and customer portals with backend-enforced permissions.' },
  { icon: Globe, title: 'Multi-Currency Ready', desc: 'Configurable taxes, discounts and coupons for real billing workflows.' },
  { icon: Headset, title: 'Support Center', desc: 'Quotations, help workflows and direct business contact from one platform.' },
  { icon: BarChart3, title: 'Financial Reports', desc: 'Collections, pending amounts, overdue analysis and exportable insights.' },
  { icon: KeyRound, title: 'Secure Payments', desc: 'Razorpay order creation, signature verification and webhook-ready architecture.' },
];

const solutions = [
  { icon: Building2, title: 'SaaS Companies', desc: 'Manage tiered plans, trials, upgrades and recurring revenue without spreadsheet chaos.' },
  { icon: Store, title: 'Digital Service Providers', desc: 'Automate retainers, project subscriptions and milestone billing for clients.' },
  { icon: Users, title: 'Membership Platforms', desc: 'Handle memberships, renewals, pauses and churn with full visibility.' },
  { icon: Rocket, title: 'Subscription Startups', desc: 'Move fast with automated invoicing, customer portal and revenue dashboards.' },
  { icon: GraduationCap, title: 'Small & Medium Businesses', desc: 'Simple pricing, predictable billing and professional invoices customers trust.' },
];

const plans = [
  {
    name: 'Starter', price: { monthly: '₹999', annual: '₹9,999' }, tagline: 'For solo founders and small teams',
    features: ['Up to 50 customers', '5 subscription plans', 'Automated invoicing', 'Customer portal', 'Email support'],
    cta: 'Start with Starter', highlight: false,
  },
  {
    name: 'Professional', price: { monthly: '₹2,499', annual: '₹24,999' }, tagline: 'For growing subscription businesses',
    features: ['Up to 500 customers', 'Unlimited plans', 'Advanced analytics', 'Coupons & discounts', 'Priority support', 'API access'],
    cta: 'Choose Professional', highlight: true,
  },
  {
    name: 'Business', price: { monthly: '₹5,999', annual: '₹59,999' }, tagline: 'For established revenue teams',
    features: ['Unlimited customers', 'Team seats & roles', 'Custom branding', 'Revenue forecasting', 'Dedicated support'],
    cta: 'Choose Business', highlight: false,
  },
  {
    name: 'Enterprise', price: { monthly: 'Custom', annual: 'Custom' }, tagline: 'For large-scale operations',
    features: ['Everything in Business', 'Custom integrations', 'SLA & onboarding', 'Advanced security controls', 'Account manager'],
    cta: 'Contact Sales', highlight: false,
  },
];

const whyItems = [
  'Centralized subscription management in one workspace',
  'Automated recurring billing that runs without manual work',
  'Complete revenue visibility — MRR, ARR, collections, overdue',
  'Customer self-service reduces support workload',
  'Smart notifications keep everyone informed automatically',
  'Secure, role-based operations your team can trust',
  'Time saved every week on invoices, reminders and reports',
];

const Shell: React.FC<{ children: React.ReactNode } & Omit<SitePageProps, 'page'>> = ({ children, onBack, onGetStarted, onSignIn, onContact }) => (
  <div className="relative min-h-screen bg-slate-950 text-slate-100 overflow-hidden">
    <SceneBackground className="opacity-40" />
    <div className="absolute top-4 right-4 z-20"><ThemeToggle /></div>
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-10">
        <button onClick={onBack} className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </button>
        <div className="flex items-center gap-3">
          <button onClick={onSignIn} className="text-sm text-slate-300 hover:text-white hidden sm:block">Sign In</button>
          <button onClick={onGetStarted} className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-semibold flex items-center gap-2">
            Get Started <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      {children}
      <div className="mt-16 pt-8 border-t border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
        <span>© {new Date().getFullYear()} VANTORA — Simplify. Automate. Grow.</span>
        <div className="flex gap-5">
          <button onClick={onContact} className="hover:text-white transition">Contact</button>
          <a href="mailto:chiragchouksey0809@gmail.com" className="hover:text-white transition">Email</a>
        </div>
      </div>
    </div>
  </div>
);

const Hero: React.FC<{ title: React.ReactNode; subtitle: string }> = ({ title, subtitle }) => (
  <div className="text-center mb-14">
    <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">{title}</h1>
    <p className="text-lg text-slate-400 max-w-2xl mx-auto">{subtitle}</p>
  </div>
);

const FinalCta: React.FC<{ onGetStarted: () => void; onContact: () => void }> = ({ onGetStarted, onContact }) => (
  <div className="mt-16 rounded-3xl border border-amber-300/20 bg-gradient-to-br from-slate-900 to-slate-950 p-10 text-center">
    <Crown className="w-10 h-10 text-amber-300 mx-auto mb-4" />
    <h2 className="text-3xl font-bold">Ready to simplify your subscriptions?</h2>
    <p className="mt-3 text-slate-300 max-w-xl mx-auto">Join businesses that automate billing, get paid on time and understand their revenue.</p>
    <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
      <button onClick={onGetStarted} className="px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold inline-flex items-center gap-2">
        Get Started <ArrowRight className="w-4 h-4" />
      </button>
      <button onClick={onContact} className="px-6 py-3 rounded-2xl border border-slate-700 hover:border-amber-300/50 text-slate-200 font-semibold transition">Talk to us</button>
    </div>
  </div>
);

export const SitePage: React.FC<SitePageProps> = (props) => {
  const { page } = props;
  const shell = (children: React.ReactNode) => <Shell {...props}>{children}</Shell>;

  if (page === 'about') {
    return shell(
      <>
        <Hero
          title={<>About <span className="text-amber-300">VANTORA</span></>}
          subtitle="VANTORA is a subscription management, recurring billing and revenue intelligence platform built for modern businesses."
        />
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className={cardCls}>
            <h2 className={h2Cls}>Our Mission</h2>
            <p className="mt-3 text-slate-400 leading-relaxed">Help businesses simplify subscriptions, automate recurring billing and gain complete visibility into their revenue operations — so they can focus on growth, not paperwork.</p>
          </div>
          <div className={cardCls}>
            <h2 className={h2Cls}>Our Vision</h2>
            <p className="mt-3 text-slate-400 leading-relaxed">To become the most trusted platform for subscription-first businesses — combining automation, payments, analytics and intelligent assistance in one elegant workspace.</p>
          </div>
          <div className={cardCls}>
            <h2 className={h2Cls}>Problems We Solve</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              {['Manual invoicing and payment follow-ups', 'Scattered spreadsheets and missed renewals', 'No visibility into MRR, churn or collections', 'Customers repeatedly asking for invoice copies'].map((p) => (
                <li key={p} className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-amber-300 mt-0.5 shrink-0" />{p}</li>
              ))}
            </ul>
          </div>
          <div className={cardCls}>
            <h2 className={h2Cls}>Our Values</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              {['Reliability — billing must never silently fail', 'Transparency — real data, real reports', 'Security — role-based, verified, private', 'Simplicity — powerful but easy to use'].map((v) => (
                <li key={v} className="flex items-start gap-2"><Zap className="h-4 w-4 text-amber-300 mt-0.5 shrink-0" />{v}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className={cardCls}>
          <h2 className={h2Cls}>Roadmap</h2>
          <div className="mt-6 grid sm:grid-cols-3 gap-4">
            {[
              { t: 'Now', d: 'Core billing, invoices, payments, analytics, customer portal' },
              { t: 'Next', d: 'AI assistant, notifications, advanced team workflows' },
              { t: 'Future', d: 'Multi-currency, marketplace add-ons, enterprise controls' },
            ].map((r) => (
              <div key={r.t} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="font-semibold text-amber-300 text-sm">{r.t}</p>
                <p className="text-sm text-slate-400 mt-1">{r.d}</p>
              </div>
            ))}
          </div>
        </div>
        <FinalCta onGetStarted={props.onGetStarted} onContact={props.onContact} />
      </>
    );
  }

  if (page === 'features') {
    return shell(
      <>
        <Hero
          title={<>Everything your subscriptions <span className="text-amber-300">need</span></>}
          subtitle="From first invoice to advanced revenue intelligence — one platform for the entire subscription lifecycle."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featureItems.map((f) => (
            <div key={f.title} className={cardCls}>
              <f.icon className="h-6 w-6 text-amber-300 mb-3" />
              <h3 className="font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
        <FinalCta onGetStarted={props.onGetStarted} onContact={props.onContact} />
      </>
    );
  }

  if (page === 'solutions') {
    return shell(
      <>
        <Hero
          title={<>Built for <span className="text-amber-300">subscription businesses</span></>}
          subtitle="Whatever you sell on a recurring basis, VANTORA keeps billing, payments and reporting running smoothly."
        />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {solutions.map((s) => (
            <div key={s.title} className={cardCls}>
              <s.icon className="h-7 w-7 text-amber-300 mb-3" />
              <h3 className="font-semibold text-lg text-white">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{s.desc}</p>
            </div>
          ))}
          <div className={`${cardCls} flex flex-col justify-center border-amber-300/20 bg-gradient-to-br from-amber-300/5 to-transparent`}>
            <MousePointerClick className="h-6 w-6 text-amber-300 mb-3" />
            <h3 className="font-semibold text-white">Not sure if it fits?</h3>
            <p className="mt-2 text-sm text-slate-400">Tell us about your business and we'll recommend the right setup.</p>
            <button onClick={props.onContact} className="mt-4 text-sm text-amber-300 hover:text-amber-200 font-semibold inline-flex items-center gap-1">
              Contact us <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <FinalCta onGetStarted={props.onGetStarted} onContact={props.onContact} />
      </>
    );
  }

  if (page === 'pricing') {
    const [annual, setAnnual] = React.useState(true);
    return shell(
      <>
        <Hero
          title={<>Simple, <span className="text-amber-300">transparent pricing</span></>}
          subtitle="Choose a plan that fits your business. Upgrade, downgrade or add team seats as you grow. All prices in INR, billed via Razorpay."
        />
        <div className="flex items-center justify-center gap-3 mb-10">
          <span className={`text-sm ${!annual ? 'text-white font-semibold' : 'text-slate-500'}`}>Monthly</span>
          <button onClick={() => setAnnual((a) => !a)} className="relative w-14 h-7 rounded-full bg-slate-800 border border-slate-700 transition">
            <span className={`absolute top-1 w-5 h-5 rounded-full bg-amber-400 transition-all ${annual ? 'left-8' : 'left-1'}`} />
          </button>
          <span className={`text-sm ${annual ? 'text-white font-semibold' : 'text-slate-500'}`}>Annual <span className="text-emerald-400 text-xs">save ~17%</span></span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {plans.map((p) => (
            <div key={p.name} className={`${cardCls} flex flex-col ${p.highlight ? 'border-amber-300/50 ring-1 ring-amber-300/30' : ''}`}>
              {p.highlight && <span className="self-start text-[11px] font-bold uppercase tracking-wider text-slate-950 bg-amber-400 px-2 py-0.5 rounded-md mb-3">Most Popular</span>}
              <h3 className="text-xl font-bold text-white">{p.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{p.tagline}</p>
              <p className="mt-4 text-3xl font-extrabold text-white">{p.price[annual ? 'annual' : 'monthly']}<span className="text-sm font-normal text-slate-500">/{p.price.monthly === 'Custom' ? '' : annual ? 'yr' : 'mo'}</span></p>
              <ul className="mt-5 space-y-2.5 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-400"><CheckCircle2 className="h-4 w-4 text-amber-300 mt-0.5 shrink-0" />{f}</li>
                ))}
              </ul>
              <button onClick={p.name === 'Enterprise' ? props.onContact : props.onGetStarted}
                className={`mt-6 w-full py-2.5 rounded-xl text-sm font-semibold transition ${p.highlight ? 'bg-amber-400 hover:bg-amber-300 text-slate-950' : 'border border-slate-700 hover:border-amber-300/50 text-slate-200'}`}>
                {p.cta}
              </button>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-slate-500">Prices are indicative and configurable by the platform admin. Taxes may apply. Cancel anytime.</p>
        <FinalCta onGetStarted={props.onGetStarted} onContact={props.onContact} />
      </>
    );
  }

  // why
  return shell(
    <>
      <Hero
        title={<>Why choose <span className="text-amber-300">VANTORA</span></>}
        subtitle="Everything subscription businesses need — automated, visible and secure — in one premium platform."
      />
      <div className="grid md:grid-cols-2 gap-5 mb-10">
        {whyItems.map((w) => (
          <div key={w} className={`${cardCls} flex items-start gap-3`}>
            <CheckCircle2 className="h-5 w-5 text-amber-300 mt-0.5 shrink-0" />
            <p className="text-slate-300">{w}</p>
          </div>
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-5">
        {[
          { icon: Zap, t: 'Automation First', d: 'Billing, reminders and reports run on schedule — not on memory.' },
          { icon: BarChart3, t: 'Real Analytics', d: 'Every number comes from your actual records. No inflated demos.' },
          { icon: ShieldCheck, t: 'Enterprise Security', d: 'JWT auth, RBAC, verified payments and tenant-safe data.' },
        ].map((x) => (
          <div key={x.t} className={cardCls}>
            <x.icon className="h-6 w-6 text-amber-300 mb-3" />
            <h3 className="font-semibold text-white">{x.t}</h3>
            <p className="mt-2 text-sm text-slate-400">{x.d}</p>
          </div>
        ))}
      </div>
      <FinalCta onGetStarted={props.onGetStarted} onContact={props.onContact} />
    </>
  );
};
