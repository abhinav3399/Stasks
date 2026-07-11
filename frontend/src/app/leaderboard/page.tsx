'use client';

import { useEffect, useState } from 'react';
import { Trophy, Medal, Clock, CheckCircle2, TrendingUp, Loader2, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { api } from '@/lib/api';

type RankedUser = {
  userId: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  score: number;
  tasksCompleted: number;
  totalHours: number;
  timeEntries: number;
};

type LeaderboardData = {
  period: string;
  generatedAt: string;
  rankings: RankedUser[];
};

const PERIODS = [
  { label: 'Daily', key: 'DAILY' },
  { label: 'Weekly', key: 'WEEKLY' },
  { label: 'Monthly', key: 'MONTHLY' },
];

const MEDAL_COLORS = ['text-amber-400', 'text-gray-400', 'text-orange-600'];

function RankBadge({ rank }: { rank: number }) {
  if (rank <= 3) {
    return <Medal size={18} className={MEDAL_COLORS[rank - 1]} />;
  }
  return <span className="text-xs font-bold text-gray-400 w-[18px] text-center">{rank}</span>;
}

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('WEEKLY');
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      try {
        const result = await api.get<LeaderboardData>(`/leaderboard?period=${period}`);
        setData(result);
      } catch (e: any) {
        setError(e.message);
      }
      setLoading(false);
    }
    fetch();
  }, [period]);

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />
      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1000px] mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                <Trophy size={16} className="text-amber-500" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Leaderboard</h1>
                <p className="text-xs text-gray-400 mt-0.5">Performance rankings and team scores</p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-white border border-gray-200/80 rounded-lg p-0.5">
              {PERIODS.map((p) => (
                <button
                  key={p.key}
                  onClick={() => setPeriod(p.key)}
                  className={`text-xs px-3 py-1.5 rounded-md transition-colors font-medium ${
                    period === p.key ? 'bg-amber-100 text-amber-800' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {p.label}
                </button>
              ))}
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
          ) : !data?.rankings.length ? (
            <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-12 text-center">
              <Trophy size={48} className="text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400 font-medium">No rankings yet</p>
              <p className="text-xs text-gray-400 mt-1">Complete tasks and track time to get on the board.</p>
            </div>
          ) : (
            <>
              {/* Podium */}
              <div className="flex items-end justify-center gap-4 pb-2">
                {[1, 0, 2].map((idx) => {
                  const user = data.rankings[idx];
                  if (!user) return null;
                  const heights = ['h-24', 'h-32', 'h-20'];
                  return (
                    <div key={user.userId} className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white text-sm font-bold shadow-md">
                        {user.fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                      <p className="text-xs font-semibold text-gray-900 text-center">{user.fullName.split(' ')[0]}</p>
                      <div className={`w-20 ${heights[idx]} bg-gradient-to-t from-amber-100 to-amber-50 rounded-t-lg flex items-center justify-center border border-amber-200`}>
                        <span className="text-lg font-bold text-amber-700">{user.score}</span>
                      </div>
                      <Medal size={20} className={MEDAL_COLORS[idx]} />
                    </div>
                  );
                })}
              </div>

              {/* Rankings table */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50/50">
                        <th className="text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3 w-10">Rank</th>
                        <th className="text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Name</th>
                        <th className="text-center text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Score</th>
                        <th className="text-center text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Tasks Done</th>
                        <th className="text-center text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Hours Tracked</th>
                        <th className="text-center text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Sessions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {data.rankings.map((user, i) => (
                        <tr key={user.userId} className={`hover:bg-gray-50/50 transition-colors ${i < 3 ? 'bg-amber-50/30' : ''}`}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <RankBadge rank={i + 1} />
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white text-[9px] font-semibold shrink-0">
                                {user.fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                              </div>
                              <span className="text-xs font-semibold text-gray-900">{user.fullName}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-sm font-bold text-gray-900">{user.score}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <CheckCircle2 size={12} className="text-green-500" />
                              <span className="text-xs font-medium text-gray-700">{user.tasksCompleted}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Clock size={12} className="text-blue-500" />
                              <span className="text-xs font-medium text-gray-700">{user.totalHours.toFixed(1)}h</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-xs text-gray-500">{user.timeEntries}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
