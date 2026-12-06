import React from 'react';
import { ArrowRight, CheckCircle2, CreditCard, FileText, LineChart, ShieldCheck, Sparkles, Users, Zap } from 'lucide-react';
import { ThemeToggle } from '../../components/ThemeToggle';
import { SceneBackground } from '../../components/SceneBackground';

interface LandingProps {
  onGetStarted: () => void;
  onSignIn: () => void;
  onContact: () => void;
  onPage: (page: 'about' | 'features' | 'solutions' | 'pricing' | 'why') => void;
}

const features = [
  { icon: RefreshCwIcon, title: 'Subscription Management', desc: 'Create, pause, resume, renew and close subscriptions with complete lifecycle control.' },
  { icon: CreditCard, title: 'Automated Billing', desc: 'Recurring invoices, billing schedules, retry handling and duplicate prevention.' },
  { icon: FileText, title: 'Invoice Management', desc: 'Generate, send, track and download invoices with tax and discount support.' },
  { icon: LineChart, title: 'Revenue Analytics', desc: 'MRR, ARR, collections, overdue invoices and growth trends in one dashboard.' },
  { icon: Users, title: 'Customer Portal', desc: 'Customers manage subscriptions, payments and invoices through self-service.' },
  { icon: Sparkles, title: 'AI Assistant', desc: 'Get instant answers about billing, invoices, subscriptions and account activity.' },
];

function RefreshCwIcon(props: any) {
  return <Zap {...props} />;
}

const steps = [
  { title: 'Create your workspace', desc: 'Register your business and set up products, plans and customers.' },
  { title: 'Automate billing', desc: 'VANTORA generates invoices and payment reminders on schedule.' },
  { title: 'Grow revenue', desc: 'Track collections, reduce churn and understand what drives growth.' },
];

export const Landing: React.FC<LandingProps> = ({ onGetStarted, onSignIn, onContact, onPage }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-slate-950/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300 to-yellow-600 flex items-center justify-center text-slate-950 font-black">V</div>
            <div>
              <div className="font-bold tracking-wide">VANTORA</div>
              <div className="text-[10px] text-slate-400 -mt-1">Simplify. Automate. Grow.</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <button onClick={() => onPage('about')} className="hover:text-white">About</button>
            <button onClick={() => onPage('features')} className="hover:text-white">Features</button>
            <button onClick={() => onPage('solutions')} className="hover:text-white">Solutions</button>
            <button onClick={() => onPage('pricing')} className="hover:text-white">Pricing</button>
            <button onClick={() => onPage('why')} className="hover:text-white">Why Vantora</button>
            <button onClick={onContact} className="hover:text-white">Contact</button>
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button onClick={onSignIn} className="text-sm text-slate-300 hover:text-white">Sign In</button>
            <button onClick={onGetStarted} className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-semibold flex items-center gap-2">
              Get Started <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(251,191,36,0.12),transparent_40%),radial-gradient(circle_at_80%_10%,rgba(148,163,184,0.10),transparent_35%)]" />
          <SceneBackground />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-400/30 bg-amber-400/10 text-amber-200 text-xs mb-6">
                <Sparkles className="w-3.5 h-3.5" /> Subscription Management, Billing & Revenue Intelligence
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Take Control of Every <span className="text-amber-300">Subscription</span>.
              </h1>
              <p className="mt-6 text-lg text-slate-300 max-w-xl">
                Manage recurring subscriptions, automate billing, track payments and understand your business revenue — all from one intelligent platform.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button onClick={onGetStarted} className="px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold flex items-center justify-center gap-2">
                  Get Started <ArrowRight className="w-4 h-4" />
                </button>
                <a href="#features" className="px-6 py-3 rounded-2xl border border-slate-700 hover:border-amber-300/60 text-slate-200 flex items-center justify-center">
                  Explore Features
                </a>
              </div>
              <div className="mt-8 flex items-center gap-6 text-xs text-slate-400">
                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-300" /> Secure payments</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-300" /> Automated billing</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-300" /> Role-based access</span>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/70 backdrop-blur p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <div className="text-xs text-slate-400">Monthly Recurring Revenue</div>
                    <div className="text-3xl font-bold text-amber-300">₹4.8L</div>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold">+18.2%</div>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-5">
                  {[
                    ['Active subs', '1,284'],
                    ['Invoices paid', '96%'],
                    ['Overdue', '₹12K'],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3">
                      <div className="text-[10px] text-slate-500">{k}</div>
                      <div className="text-sm font-bold text-white mt-1">{v}</div>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  {['Invoice #INV-2041 paid', 'Subscription renewed · Pro Plan', 'Payment failed · retry scheduled'].map((x, i) => (
                    <div key={x} className="flex items-center justify-between text-xs rounded-xl bg-slate-950/60 border border-slate-800 px-3 py-2">
                      <span className="text-slate-300">{x}</span>
                      <span className={i === 2 ? 'text-amber-300' : 'text-slate-500'}>{i === 2 ? 'Action' : 'Done'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-20 border-t border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold">Everything revenue operations needs</h2>
              <p className="mt-3 text-slate-400">From first subscription to renewal, payment and analytics — VANTORA keeps your business moving.</p>
            </div>
            <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {features.map((f) => (
                <div key={f.title} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 hover:border-amber-300/40 transition">
                  <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-300/20 flex items-center justify-center text-amber-300 mb-4">
                    <f.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="py-20 bg-slate-900/40 border-y border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold">How it works</h2>
            <div className="mt-10 grid md:grid-cols-3 gap-6">
              {steps.map((s, i) => (
                <div key={s.title} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-6">
                  <div className="text-amber-300 font-bold text-sm mb-3">0{i + 1}</div>
                  <h3 className="font-semibold text-lg">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-400">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="why" className="py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 rounded-3xl border border-amber-300/20 bg-gradient-to-br from-slate-900 to-slate-950 p-10 text-center">
            <ShieldCheck className="w-10 h-10 text-amber-300 mx-auto mb-4" />
            <h2 className="text-3xl font-bold">Why choose VANTORA?</h2>
            <p className="mt-3 text-slate-300 max-w-2xl mx-auto">Secure role-based access, real payment verification, automated billing and revenue intelligence — built for serious subscription businesses.</p>
            <button onClick={onGetStarted} className="mt-6 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold inline-flex items-center gap-2">
              Start free <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      <footer id="contact" className="border-t border-slate-800/70 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-400 flex items-center justify-center text-slate-950 font-black">V</div>
            <span className="font-semibold text-slate-200">VANTORA</span>
          </div>
          <div>Simplify. Automate. Grow.</div>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <a href="mailto:chiragchouksey0809@gmail.com" className="hover:text-white transition">chiragchouksey0809@gmail.com</a>
            <span className="hidden sm:inline text-slate-600">•</span>
            <a href="tel:+919665267463" className="hover:text-white transition">+91 9665267463</a>
            <span className="hidden sm:inline text-slate-600">•</span>
            <span>Pune, India</span>
          </div>
          <div>© {new Date().getFullYear()} VANTORA. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
};
