'use client';

import { useEffect } from 'react';
import { Bell, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import Link from 'next/link';

const typeMeta: Record<string, { icon: typeof Bell; bg: string; color: string; border: string }> = {
  info: { icon: Bell, bg: 'bg-blue-50', color: 'text-blue-600', border: 'border-blue-200' },
  alert: { icon: AlertTriangle, bg: 'bg-red-50', color: 'text-red-500', border: 'border-red-200' },
  success: { icon: CheckCircle2, bg: 'bg-green-50', color: 'text-green-600', border: 'border-green-200' },
};

type ToastData = {
  id: string;
  type: string;
  title: string;
  description: string;
  link: string | null;
};

export function ToastNotification({ toast, onDismiss }: { toast: ToastData; onDismiss: () => void }) {
  const meta = typeMeta[toast.type] || typeMeta.info;
  const Icon = meta.icon;

  useEffect(() => {
    const timer = setTimeout(onDismiss, 6000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const content = (
    <div className={`flex items-start gap-3 p-3 rounded-lg border shadow-lg ${meta.bg} ${meta.border} animate-in slide-in-from-right`}>
      <div className="shrink-0 mt-0.5">
        <Icon size={16} className={meta.color} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-gray-900">{toast.title}</p>
        <p className="text-[11px] text-gray-600 mt-0.5 line-clamp-2">{toast.description}</p>
      </div>
      <button onClick={onDismiss} className="shrink-0 p-0.5 rounded hover:bg-black/5 text-gray-400">
        <X size={12} />
      </button>
    </div>
  );

  if (toast.link) {
    return (
      <Link href={toast.link} onClick={onDismiss} className="block">
        {content}
      </Link>
    );
  }

  return content;
}
