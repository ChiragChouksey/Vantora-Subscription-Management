import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Bell, CheckCheck, Loader2, CreditCard, RefreshCw, FileText, AlertTriangle, Headset, User } from 'lucide-react';

const TYPE_ICON: Record<string, any> = {
  PAYMENT: CreditCard, SUBSCRIPTION: RefreshCw, INVOICE: FileText, ALERT: AlertTriangle, SUPPORT: Headset, INFO: Bell, ACCOUNT: User,
};

const timeAgo = (d: string) => {
  const s = Math.floor((Date.now() - +new Date(d)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(d).toLocaleDateString();
};

export const Notifications: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getNotifications();
      setItems(res.notifications || []);
      setUnread(res.unreadCount || 0);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const markAll = async () => {
    await api.markAllNotificationsRead();
    load();
  };

  const markOne = async (id: string) => {
    await api.markNotificationRead(id);
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, read: true } : x)));
    setUnread((u) => Math.max(0, u - 1));
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Bell className="h-6 w-6 text-indigo-400" /> Notifications</h1>
          <p className="text-sm text-slate-400 mt-1">{unread} unread notification{unread === 1 ? '' : 's'}</p>
        </div>
        {unread > 0 && (
          <button onClick={markAll} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 transition inline-flex items-center gap-2">
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-indigo-400" /></div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-500">You're all caught up — no notifications.</div>
      ) : (
        <div className="space-y-2">
          {items.map((n) => {
            const Icon = TYPE_ICON[n.type] || Bell;
            return (
              <button key={n.id} onClick={() => !n.read && markOne(n.id)}
                className={`w-full text-left rounded-2xl border p-4 flex items-start gap-3 transition ${n.read ? 'border-slate-800/60 bg-slate-900/40 opacity-70' : 'border-indigo-500/30 bg-indigo-500/5'}`}>
                <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${n.read ? 'text-slate-500' : 'text-indigo-400'}`} />
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-medium ${n.read ? 'text-slate-400' : 'text-white'}`}>{n.title}</p>
                  {n.body && <p className="text-xs text-slate-500 mt-0.5">{n.body}</p>}
                  <p className="text-[10px] text-slate-600 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.read && <span className="h-2 w-2 rounded-full bg-indigo-400 mt-2 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
