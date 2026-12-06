import React, { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { ResetPassword } from './pages/auth/ResetPassword';
import { Landing } from './pages/landing/Landing';
import { Contact } from './pages/marketing/Contact';
import { SitePage, SitePageKey } from './pages/marketing/SitePages';
import { ContactInquiries } from './pages/admin/ContactInquiries';
import { ThemeToggle } from './components/ThemeToggle';
import { SceneBackground } from './components/SceneBackground';
import { AdminDashboard } from './pages/dashboard/AdminDashboard';
import { CustomerPortal } from './pages/dashboard/CustomerPortal';
import { ProductList } from './pages/products/ProductList';
import { PlanList } from './pages/plans/PlanList';
import { QuotationList } from './pages/quotations/QuotationList';
import { SubscriptionList } from './pages/subscriptions/SubscriptionList';
import { InvoiceList } from './pages/invoices/InvoiceList';
import { TaxDiscountManagement } from './pages/taxes/TaxDiscountManagement';
import { PaymentList } from './pages/payments/PaymentList';
import { FinancialReports } from './pages/reports/FinancialReports';
import { UserManagement } from './pages/users/UserManagement';
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { ExplorePlans } from './pages/customer/ExplorePlans';
import { MySubscriptions } from './pages/customer/MySubscriptions';
import { Billing } from './pages/customer/Billing';
import { Support } from './pages/customer/Support';
import { Notifications } from './pages/customer/Notifications';
import { ProfileSettings } from './pages/customer/ProfileSettings';

const AuthBackdrop: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative min-h-screen overflow-hidden">
    <div className="fixed inset-0 pointer-events-none">
      <SceneBackground />
    </div>
    <div className="fixed top-4 right-4 z-50">
      <ThemeToggle />
    </div>
    <div className="relative z-10 min-h-screen">{children}</div>
  </div>
);

export const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [authView, setAuthView] = useState<
    'landing' | 'portal-select' | 'login' | 'customer-login' | 'staff-login' | 'admin-login' | 'register' | 'forgot-password' | 'reset-password' | 'contact' | SitePageKey
  >('landing');
  const [resetToken, setResetToken] = useState<string>('');
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('resetToken');
    const view = params.get('authView');

    if (token && view === 'reset-password') {
      setResetToken(token);
      setAuthView('reset-password');
      const cleanUrl = `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Unauthenticated auth screens
  if (!user) {
    if (authView === 'landing') {
      return (
        <Landing
          onGetStarted={() => setAuthView('register')}
          onSignIn={() => setAuthView('portal-select')}
          onContact={() => setAuthView('contact')}
          onPage={(p) => setAuthView(p)}
        />
      );
    }

    if (authView === 'portal-select' || authView === 'login') {
      return (
        <AuthBackdrop>
        <div className="min-h-screen bg-transparent flex flex-col items-center justify-center px-4">
          <h1 className="text-3xl font-bold text-white mb-3">
            VANTORA
          </h1>

          <p className="text-slate-400 mb-10">
            Select your login portal
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-4xl">
            {[
              { role: 'CUSTOMER', title: 'Customer Portal', description: 'Manage subscriptions and invoices.', view: 'customer-login' },
              { role: 'STAFF', title: 'Staff Portal', description: 'Access assigned business operations.', view: 'staff-login' },
              { role: 'ADMIN', title: 'Admin Portal', description: 'Manage the VANTORA platform.', view: 'admin-login' }
            ].map((item) => (
              <button
                key={item.role}
                onClick={() => setAuthView(item.view as any)}
                className="bg-slate-900 border border-slate-800 hover:border-purple-500 rounded-2xl p-7 text-left transition"
              >
                <h2 className="text-xl font-semibold text-white mb-3">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-400">
                  {item.description}
                </p>
                <span className="text-purple-400 text-sm mt-6 block">
                  Continue →
                </span>
              </button>
            ))}
          </div>
        </div>
        </AuthBackdrop>
      );
    }

    if (authView === 'contact') {
      return <Contact onBack={() => setAuthView('landing')} />;
    }
    if (['about', 'features', 'solutions', 'pricing', 'why'].includes(authView)) {
      return (
        <SitePage
          page={authView as SitePageKey}
          onBack={() => setAuthView('landing')}
          onGetStarted={() => setAuthView('register')}
          onSignIn={() => setAuthView('portal-select')}
          onContact={() => setAuthView('contact')}
        />
      );
    }
    if (authView === 'register') {
      return <AuthBackdrop><Register onNavigate={(v) => setAuthView(v as any)} /></AuthBackdrop>;
    }
    if (authView === 'forgot-password') {
      return (
        <AuthBackdrop>
        <ForgotPassword
          onNavigate={(v, token) => {
            if (token) setResetToken(token);
            setAuthView(v as any);
          }}
        />
        </AuthBackdrop>
      );
    }
    if (authView === 'reset-password') {
      return <AuthBackdrop><ResetPassword token={resetToken} onNavigate={(v) => setAuthView(v as any)} /></AuthBackdrop>;
    }
    if (authView === 'customer-login') {
      return (
        <AuthBackdrop>
        <Login
          portal="CUSTOMER"
          onNavigate={(v) => setAuthView(v as any)}
        />
        </AuthBackdrop>
      );
    }

    if (authView === 'staff-login') {
      return (
        <AuthBackdrop>
        <Login
          portal="STAFF"
          onNavigate={(v) => setAuthView(v as any)}
        />
        </AuthBackdrop>
      );
    }

    if (authView === 'admin-login') {
      return (
        <AuthBackdrop>
        <Login
          portal="ADMIN"
          onNavigate={(v) => setAuthView(v as any)}
        />
        </AuthBackdrop>
      );
    }

    return null;
  }

  // Default customer to their portal
  const effectiveTab = user.role === 'CUSTOMER' && currentTab === 'dashboard' ? 'customer-portal' : currentTab;

  const renderActiveTab = () => {
    switch (effectiveTab) {
      case 'dashboard':
        return <AdminDashboard onNavigateTab={setCurrentTab} />;
      case 'products':
        return <ProductList />;
      case 'plans':
        return <PlanList />;
      case 'quotations':
        return <QuotationList />;
      case 'subscriptions':
        return <SubscriptionList />;
      case 'invoices':
        return <InvoiceList />;
      case 'taxes-discounts':
        return <TaxDiscountManagement />;
      case 'payments':
        return <PaymentList />;
      case 'reports':
        return <FinancialReports />;
      case 'users':
        return <UserManagement />;
      case 'contact-inquiries':
        return <ContactInquiries />;
      case 'customer-portal':
        return <CustomerDashboard onNavigateTab={setCurrentTab} />;
      case 'customer-plans':
        return <ExplorePlans />;
      case 'customer-subscriptions':
        return <MySubscriptions />;
      case 'customer-invoices':
        return <Billing />;
      case 'customer-support':
        return <Support />;
      case 'customer-notifications':
        return <Notifications />;
      case 'customer-profile':
        return <ProfileSettings />;
      case 'customer-profile':
        return (
          <div className="p-8 max-w-3xl mx-auto space-y-6">
            <h2 className="text-xl font-bold text-white">Company Profile & Account Details</h2>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-500 font-semibold block mb-1">Company / Organization</span>
                  <p className="text-white font-bold text-sm">{user.companyName || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block mb-1">Account Administrator</span>
                  <p className="text-white font-bold text-sm">{user.name}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                <div>
                  <span className="text-slate-500 font-semibold block mb-1">Primary Email</span>
                  <p className="text-purple-400 font-mono">{user.email}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block mb-1">Phone</span>
                  <p className="text-white">{user.phone || '—'}</p>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return <AdminDashboard onNavigateTab={setCurrentTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Fixed Sidebar */}
      <Sidebar currentTab={effectiveTab} setCurrentTab={setCurrentTab} />

      {/* Main Content Area */}
      <div className="flex-1 ml-72 flex flex-col min-h-screen">
        <Header currentTab={effectiveTab} onRefresh={() => setRefreshKey((k) => k + 1)} />
        <main className="flex-1 pb-16" key={refreshKey}>
          {renderActiveTab()}
        </main>
      </div>
    </div>
  );
};

export default AppContent;
