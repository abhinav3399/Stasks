'use client';

import { useEffect, useState, useCallback } from 'react';
import { Clock, LogIn, LogOut, CalendarDays, Timer, CheckCircle2, AlertCircle } from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { api } from '@/lib/api';

type AttendanceRecord = {
  id: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  totalHours: number | null;
  status: string;
};

type AttendanceSummary = {
  today: { totalHours: number; status: string } | null;
  weekTotal: number;
  monthTotal: number;
  records: AttendanceRecord[];
};

export default function AttendancePage() {
  const [data, setData] = useState<AttendanceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [clocking, setClocking] = useState(false);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const records = await api.get<AttendanceRecord[]>(`/attendance/my?date=${today}`);
      const todayRecord = records[0] || null;
      setData({
        today: todayRecord ? { totalHours: todayRecord.totalHours || 0, status: todayRecord.clockOut ? 'CLOCKED_OUT' : 'CLOCKED_IN' } : null,
        weekTotal: 0,
        monthTotal: 0,
        records,
      });
    } catch (e: any) {
      setError(e.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleClock = async (action: 'in' | 'out') => {
    setClocking(true);
    setError('');
    try {
      if (action === 'in') {
        await api.post('/attendance/clock-in', {});
      } else {
        await api.post('/attendance/clock-out', {});
      }
      setLoading(true);
      await fetchData();
    } catch (e: any) {
      setError(e.message);
    }
    setClocking(false);
  };

  const isClockedIn = data?.today?.status === 'CLOCKED_IN';

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />
      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1200px] mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                <Clock size={16} className="text-indigo-500" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Attendance</h1>
                <p className="text-xs text-gray-400 mt-0.5">Time tracking and attendance records</p>
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-5 h-5 border-2 border-gray-200 border-t-indigo-500 rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {/* Clock in/out card */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-gray-900">
                      {isClockedIn ? 'You are clocked in' : 'Ready to start your day?'}
                    </h2>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {isClockedIn ? 'Remember to clock out when you leave.' : 'Tap the button to clock in.'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleClock(isClockedIn ? 'out' : 'in')}
                    disabled={clocking}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                      isClockedIn
                        ? 'bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    } disabled:opacity-60`}
                  >
                    {clocking ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : isClockedIn ? (
                      <LogOut size={16} />
                    ) : (
                      <LogIn size={16} />
                    )}
                    {isClockedIn ? 'Clock Out' : 'Clock In'}
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Timer size={14} className="text-indigo-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Today</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{data?.today?.totalHours?.toFixed(1) || '0.0'}<span className="text-sm font-medium text-gray-400 ml-1">h</span></p>
                  <p className="text-xs text-gray-400 mt-0.5">{data?.today ? (isClockedIn ? 'In progress' : 'Completed') : 'Not clocked in'}</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <CalendarDays size={14} className="text-green-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">This Week</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{data?.weekTotal.toFixed(1) || '0.0'}<span className="text-sm font-medium text-gray-400 ml-1">h</span></p>
                  <p className="text-xs text-gray-400 mt-0.5">Across {data?.records.length || 0} days</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 size={14} className="text-blue-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">This Month</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{data?.monthTotal.toFixed(1) || '0.0'}<span className="text-sm font-medium text-gray-400 ml-1">h</span></p>
                  <p className="text-xs text-gray-400 mt-0.5">Attendance tracking</p>
                </div>
              </div>

              {/* Recent records */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm">
                <div className="px-5 py-3 border-b border-gray-100">
                  <h2 className="text-sm font-semibold text-gray-900">Recent Records</h2>
                </div>
                <div className="divide-y divide-gray-50">
                  {data?.records.length === 0 ? (
                    <div className="px-5 py-8 text-center text-sm text-gray-400">No attendance records found.</div>
                  ) : (
                    data?.records.map((r) => (
                      <div key={r.id} className="flex items-center justify-between px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${r.clockOut ? 'bg-green-400' : 'bg-amber-400'}`} />
                          <div>
                            <p className="text-sm text-gray-700 font-medium">
                              {new Date(r.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </p>
                            <p className="text-[11px] text-gray-400">
                              {new Date(r.clockIn).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                              {r.clockOut ? ` → ${new Date(r.clockOut).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}` : ' (active)'}
                            </p>
                          </div>
                        </div>
                        <span className={`text-sm font-semibold ${r.totalHours && r.totalHours >= 8 ? 'text-green-600' : 'text-gray-600'}`}>
                          {r.totalHours ? `${r.totalHours.toFixed(1)}h` : '—'}
                        </span>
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
