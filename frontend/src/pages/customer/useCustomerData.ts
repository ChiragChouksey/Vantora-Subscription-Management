import { useCallback, useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Subscription, Invoice, Payment, Plan } from '../../types';

export const useCustomerData = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [subRes, invRes, payRes, planRes] = await Promise.allSettled([
        api.getSubscriptions(),
        api.getInvoices(),
        api.getPayments(),
        api.getPlans(),
      ]);
      if (subRes.status === 'fulfilled' && subRes.value?.success) setSubscriptions(subRes.value.subscriptions || []);
      if (invRes.status === 'fulfilled' && invRes.value?.success) setInvoices(invRes.value.invoices || []);
      if (payRes.status === 'fulfilled' && payRes.value?.success) setPayments(payRes.value.payments || []);
      if (planRes.status === 'fulfilled' && planRes.value?.success) {
        const now = new Date();
        setPlans((planRes.value.plans || []).filter((p: Plan) => {
          if (!p.active) return false;
          if (p.availableFrom && new Date(p.availableFrom) > now) return false;
          if (p.availableUntil && new Date(p.availableUntil) < now) return false;
          return true;
        }));
      }
    } catch (e: any) {
      setError(e.message || 'Failed to load portal data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { subscriptions, invoices, payments, plans, loading, error, refresh };
};
