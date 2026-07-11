'use client';

import { useEffect, useState } from 'react';
import { Sunset, Clock, CheckCircle2, Timer } from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { api } from '@/lib/api';

type TaskBreakdown = {
  taskId: string;
  taskTitle: string;
  seconds: number;
  entries: number;
};

type EodSummary = {
  date: string;
  totalSeconds: number;
  totalHours: string;
  totalTasksCompleted: number;
  taskBreakdown: TaskBreakdown[];
};

function formatDuration(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default function MyEodPage() {
  const [summary, setSummary] = useState<EodSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    async function fetch() {
      try {
        const data = await api.get<EodSummary>(`/eod/my?date=${today}`);
        setSummary(data);
      } catch (e: any) {
        setError(e.message);
      }
      setLoading(false);
    }
    fetch();
  }, [today]);

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />
      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[900px] mx-auto space-y-5">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
              <Sunset size={16} className="text-orange-500" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">My EOD</h1>
              <p className="text-xs text-gray-400 mt-0.5">Your end-of-day summary for {today}.</p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-5 h-5 border-2 border-gray-200 border-t-green-500 rounded-full animate-spin" />
            </div>
          ) : error ? (
            <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-8 text-center">
              <p className="text-sm text-red-500">{error}</p>
            </div>
          ) : !summary ? (
            <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-8 text-center">
              <Sunset size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400 font-medium">No data for today</p>
              <p className="text-xs text-gray-400 mt-1">Track time on tasks to see your EOD summary here.</p>
            </div>
          ) : (
            <>
              {/* Summary cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={14} className="text-green-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Total Time</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{summary.totalHours}h</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDuration(summary.totalSeconds)} tracked</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 size={14} className="text-blue-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Completed</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{summary.totalTasksCompleted}</p>
                  <p className="text-xs text-gray-400 mt-0.5">tasks done today</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Timer size={14} className="text-amber-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Tasks Tracked</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{summary.taskBreakdown.length}</p>
                  <p className="text-xs text-gray-400 mt-0.5">tasks with time entries</p>
                </div>
              </div>

              {/* Task breakdown */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <div className="px-5 py-3 border-b border-gray-100">
                  <h2 className="text-sm font-semibold text-gray-900">Time Breakdown by Task</h2>
                </div>
                <div className="divide-y divide-gray-50">
                  {summary.taskBreakdown.length === 0 ? (
                    <div className="px-5 py-8 text-center text-sm text-gray-400">No time entries for today.</div>
                  ) : (
                    summary.taskBreakdown.map((t) => (
                      <div key={t.taskId} className="flex items-center justify-between px-5 py-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" />
                          <span className="text-sm text-gray-700 truncate">{t.taskTitle}</span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs text-gray-400">{t.entries} session{t.entries > 1 ? 's' : ''}</span>
                          <span className="text-sm font-medium text-gray-900">{formatDuration(t.seconds)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
