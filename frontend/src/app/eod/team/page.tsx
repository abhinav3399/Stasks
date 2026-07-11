'use client';

import { useEffect, useState } from 'react';
import { Users, Clock, Timer, CheckCircle2, Loader2 } from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { api } from '@/lib/api';

type TeamMemberSummary = {
  userId: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  totalSeconds: number;
  totalHours: string;
  entries: number;
  tasks: string[];
};

function formatDuration(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default function TeamEodPage() {
  const [members, setMembers] = useState<TeamMemberSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    async function fetch() {
      try {
        const data = await api.get<TeamMemberSummary[]>(`/eod/team?date=${today}`);
        setMembers(data);
      } catch (e: any) {
        setError(e.message);
      }
      setLoading(false);
    }
    fetch();
  }, [today]);

  const totalTeamSeconds = members.reduce((s, m) => s + m.totalSeconds, 0);
  const totalTasks = members.reduce((s, m) => s + m.tasks.length, 0);

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />
      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1000px] mx-auto space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
              <Users size={16} className="text-orange-500" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Team EOD</h1>
              <p className="text-xs text-gray-400 mt-0.5">Team-wide end-of-day summary for {today}.</p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={20} className="animate-spin text-gray-400" />
            </div>
          ) : error ? (
            <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-8 text-center">
              <p className="text-sm text-red-500">{error}</p>
            </div>
          ) : (
            <>
              {/* Summary cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Users size={14} className="text-orange-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Team Members</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{members.length}</p>
                  <p className="text-xs text-gray-400 mt-0.5">active today</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={14} className="text-green-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Total Time</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{formatDuration(totalTeamSeconds)}</p>
                  <p className="text-xs text-gray-400 mt-0.5">across all members</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 size={14} className="text-blue-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Tasks Tracked</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{totalTasks}</p>
                  <p className="text-xs text-gray-400 mt-0.5">unique tasks with time entries</p>
                </div>
              </div>

              {/* Team breakdown */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm overflow-hidden">
                <div className="px-5 py-3 border-b border-gray-100">
                  <h2 className="text-sm font-semibold text-gray-900">Member Breakdown</h2>
                </div>
                <div className="divide-y divide-gray-50">
                  {members.length === 0 ? (
                    <div className="px-5 py-8 text-center text-sm text-gray-400">No team members have tracked time today.</div>
                  ) : (
                    members.map((m) => (
                      <div key={m.userId} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/50 transition-colors">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                          {m.fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900">{m.fullName}</p>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-[11px] text-gray-400">{m.entries} session{m.entries !== 1 ? 's' : ''}</span>
                            {m.tasks.length > 0 && (
                              <span className="text-[11px] text-gray-400 truncate max-w-[300px]">
                                {m.tasks.join(', ')}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-gray-900">{formatDuration(m.totalSeconds)}</p>
                          <p className="text-[10px] text-gray-400">{m.totalHours}h</p>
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
