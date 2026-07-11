'use client';

import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from 'react';
import { io, type Socket } from 'socket.io-client';
import { ToastNotification } from './ToastNotification';

type AppNotification = {
  id: string;
  type: string;
  title: string;
  description: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
};

type Toast = {
  id: string;
  type: string;
  title: string;
  description: string;
  link: string | null;
};

type WebSocketContextValue = {
  socket: Socket | null;
  connected: boolean;
  unreadCount: number;
  refreshUnread: () => void;
};

const WS_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';

const WebSocketContext = createContext<WebSocketContextValue>({
  socket: null,
  connected: false,
  unreadCount: 0,
  refreshUnread: () => {},
});

export function useWebSocket() {
  return useContext(WebSocketContext);
}

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const refreshUnread = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch(`${WS_URL}/api/notifications/unread-count`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const count = await res.json();
        setUnreadCount(count);
      }
    } catch {}
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const payload = JSON.parse(atob(token.split('.')[1]));
    const userId = payload.sub;

    const socket = io(WS_URL, {
      query: { userId },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      setConnected(true);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('notification', (data: AppNotification) => {
      if (!data.isRead) {
        setUnreadCount((prev) => prev + 1);
      }
      setToasts((prev) => [
        ...prev,
        {
          id: data.id,
          type: data.type,
          title: data.title,
          description: data.description,
          link: data.link,
        },
      ]);
    });

    socketRef.current = socket;
    refreshUnread();

    return () => {
      socket.disconnect();
    };
  }, [refreshUnread]);

  function dismissToast(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <WebSocketContext.Provider value={{ socket: socketRef.current, connected, unreadCount, refreshUnread }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
        {toasts.map((toast) => (
          <ToastNotification
            key={toast.id}
            toast={toast}
            onDismiss={() => dismissToast(toast.id)}
          />
        ))}
      </div>
    </WebSocketContext.Provider>
  );
}
