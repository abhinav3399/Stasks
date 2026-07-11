'use client';

import { useEffect, useState } from 'react';
import { Shield, CheckCircle2, XCircle, Loader2, ExternalLink, Search, AlertCircle, RefreshCw, Upload } from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { api } from '@/lib/api';
import Link from 'next/link';

type TaskUser = { id: string; fullName: string; avatarUrl: string | null };
type TaskAssignee = { user: TaskUser };
type TaskList = { id: string; name: string };

type VerificationTask = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  verificationStatus: string;
  proofUrl: string | null;
  rejectionReason: string | null;
  updatedAt: string;
  creator: TaskUser | null;
  assignees: TaskAssignee[];
  list: TaskList | null;
};

const STATUS_TABS = [
  { label: 'Rejected', key: 'REJECTED', color: 'text-red-600', bg: 'bg-red-50' },
  { label: 'Verified', key: 'VERIFIED', color: 'text-green-600', bg: 'bg-green-50' },
];

export default function VerificationPage() {
  const [tasks, setTasks] = useState<VerificationTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('REJECTED');
  const [search, setSearch] = useState('');
  const [submittingProof, setSubmittingProof] = useState<string | null>(null);

  const fetchTasks = async () => {
    try {
      const data = await api.get<VerificationTask[]>('/verification/all');
      setTasks(data);
    } catch (e: any) {
      setError(e.message);
    }
    setLoading(false);
  };

  useEffect(() => { fetchTasks(); }, []);

  const handleResubmitWithProof = async (taskId: string) => {
    const url = prompt('Paste proof URL (screenshot link, document, etc.):');
    if (!url || !url.trim()) return;
    setSubmittingProof(taskId);
    try {
      await api.put(`/tasks/${taskId}`, { proofUrl: url.trim(), status: 'DONE' });
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? { ...t, proofUrl: url.trim(), verificationStatus: 'VERIFIED', rejectionReason: null, status: 'DONE' }
            : t
        )
      );
    } catch (e: any) {
      setError(e.message);
    }
    setSubmittingProof(null);
  };

  const filtered = tasks
    .filter((t) => t.verificationStatus === filter)
    .filter((t) =>
      search
        ? t.title.toLowerCase().includes(search.toLowerCase()) ||
          t.creator?.fullName.toLowerCase().includes(search.toLowerCase())
        : true
    );

  const counts = {
    REJECTED: tasks.filter((t) => t.verificationStatus === 'REJECTED').length,
    VERIFIED: tasks.filter((t) => t.verificationStatus === 'VERIFIED').length,
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />
      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1200px] mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                <Shield size={16} className="text-amber-500" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">PC Verification</h1>
                <p className="text-xs text-gray-400 mt-0.5">Auto-checks completed tasks for proof evidence</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-56">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full h-8 pl-8 pr-3 bg-white border border-gray-200/80 rounded-lg text-[11px] outline-none focus:border-amber-400 transition-colors"
                />
              </div>
              <button
                onClick={() => { setLoading(true); fetchTasks(); }}
                className="flex items-center gap-1 text-xs text-gray-600 bg-white border border-gray-200/80 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
              >
                <RefreshCw size={12} />
                Refresh
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          {/* Info banner */}
          <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
            <Shield size={14} />
            PC auto-verification is active. Tasks marked Done without proof evidence are automatically rejected.
          </div>

          {/* Status tabs */}
          <div className="flex items-center gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg border transition-colors ${
                  filter === tab.key
                    ? `${tab.bg} ${tab.color} border-current font-semibold`
                    : 'text-gray-500 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {tab.key === 'VERIFIED' ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                {tab.label}
                <span className="ml-1 text-[10px] font-bold">{counts[tab.key as keyof typeof counts]}</span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={20} className="animate-spin text-gray-400" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-12 text-center">
              <Shield size={48} className="text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400 font-medium">
                {filter === 'REJECTED' ? 'No rejected tasks' : 'No verified tasks'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {filter === 'REJECTED' ? 'Tasks auto-rejected for missing proof will show here.' : ''}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((task) => (
                <div
                  key={task.id}
                  className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all hover:shadow ${
                    task.verificationStatus === 'VERIFIED' ? 'border-green-200/70' : 'border-red-200/70'
                  }`}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {task.verificationStatus === 'VERIFIED' ? (
                            <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                          ) : (
                            <XCircle size={16} className="text-red-500 shrink-0" />
                          )}
                          <Link
                            href={`/task/${task.id}`}
                            className="text-sm font-semibold text-gray-900 hover:text-amber-700 transition-colors truncate"
                          >
                            {task.title}
                          </Link>
                        </div>
                        {task.description && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-400">
                          <span>by {task.creator?.fullName || 'Unknown'}</span>
                          {task.list && <span>in {task.list.name}</span>}
                          <span>{new Date(task.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        </div>

                        {/* Rejection reason */}
                        {task.rejectionReason && (
                          <div className="mt-2 flex items-start gap-1.5 text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">
                            <AlertCircle size={12} className="shrink-0 mt-0.5" />
                            <span>{task.rejectionReason}</span>
                          </div>
                        )}

                        {/* Proof link */}
                        {task.proofUrl && (
                          <a
                            href={task.proofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                          >
                            <ExternalLink size={11} />
                            View Proof
                          </a>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        {task.verificationStatus === 'REJECTED' && (
                          <button
                            onClick={() => handleResubmitWithProof(task.id)}
                            disabled={submittingProof === task.id}
                            className="flex items-center gap-1.5 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 rounded-lg px-4 py-2 transition-colors shadow-sm"
                          >
                            {submittingProof === task.id ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Upload size={13} />
                            )}
                            Attach Proof &amp; Resubmit
                          </button>
                        )}
                        {task.verificationStatus === 'VERIFIED' && (
                          <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-1.5 shrink-0">
                            <CheckCircle2 size={12} />
                            Verified by PC
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
