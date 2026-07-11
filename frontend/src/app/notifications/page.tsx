'use client';

import { useEffect, useState, useCallback } from 'react';
import { Bell, AlertTriangle, CheckCircle2, ArrowLeft, X, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { api } from '@/lib/api';
import { useWebSocket } from '@/components/notifications/WebSocketProvider';

type Notification = {
  id: string;
  type: string;
  title: string;
  description: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
};

const typeMeta: Record<string, { icon: typeof Bell; bg: string; color: string }> = {
  info: { icon: Bell, bg: 'bg-blue-50', color: 'text-blue-600' },
  alert: { icon: AlertTriangle, bg: 'bg-red-50', color: 'text-red-500' },
  success: { icon: CheckCircle2, bg: 'bg-green-50', color: 'text-green-600' },
};

export default function NotificationsPage() {
  const router = useRouter();
  const { refreshUnread } = useWebSocket();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await api.get<Notification[]>('/notifications');
      setNotifications(data);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  async function markAsRead(id: string) {
    try {
      await api.patch(`/notifications/${id}/read`, {});
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      refreshUnread();
    } catch {}
  }

  async function markAllAsRead() {
    try {
      await api.post('/notifications/read-all', {});
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      refreshUnread();
    } catch {}
  }

  const sorted = [...notifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />
      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[900px] mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.back()}
                className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Notifications</h1>
                <p className="text-xs text-gray-400 mt-0.5">{unread} unread</p>
              </div>
            </div>
            {unread > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs font-medium text-green-600 hover:text-green-700 transition-colors"
              >
                Mark all as read
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={20} className="animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] divide-y divide-gray-100">
              {sorted.length === 0 ? (
                <div className="py-12 text-center">
                  <Bell size={32} className="text-gray-200 mx-auto mb-3" />
                  <p className="text-sm text-gray-400 font-medium">No notifications</p>
                </div>
              ) : (
                sorted.map((notif) => {
                  const meta = typeMeta[notif.type] || typeMeta.info;
                  const Icon = meta.icon;
                  const time = new Date(notif.createdAt).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  });

                  const content = (
                    <div
                      className={`flex items-start gap-3 px-5 py-4 transition-colors cursor-pointer ${
                        !notif.isRead ? 'bg-blue-50/30' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg ${meta.bg} flex items-center justify-center shrink-0`}
                      >
                        <Icon size={16} className={meta.color} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-sm ${
                              notif.isRead ? 'font-medium text-gray-600' : 'font-semibold text-gray-900'
                            }`}
                          >
                            {notif.title}
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[11px] text-gray-400">{time}</span>
                            {!notif.isRead && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markAsRead(notif.id);
                                }}
                                className="p-0.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                              >
                                <X size={12} />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{notif.description}</p>
                      </div>
                      {!notif.isRead && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-2" />}
                    </div>
                  );

                  return notif.link ? (
                    <Link key={notif.id} href={notif.link}>
                      {content}
                    </Link>
                  ) : (
                    <div key={notif.id}>{content}</div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
