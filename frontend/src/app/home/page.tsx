'use client';

import { useState, useMemo } from 'react';
import {
  Sparkles,
  Calendar,
  ArrowRight,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ListChecks,
  LifeBuoy,
  Award,
  Bell,
  Plus,
  FileText,
  Trophy,
  UserPlus,
  ShieldAlert,
  Users,
  ClipboardCheck,
  Search,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { CreateTaskModal } from '@/components/kanban/CreateTaskModal';
import { useAppStore } from '@/store/appStore';
import { useShallow } from 'zustand/react/shallow';

const quickActions = [
  { label: 'New task', icon: Plus, color: 'bg-green-50 text-green-600' },
  { label: 'Mark attendance', icon: UserPlus, color: 'bg-green-50 text-green-600' },
  { label: 'Apply for leave', icon: FileText, color: 'bg-blue-50 text-blue-600' },
  { label: 'New help ticket', icon: ShieldAlert, color: 'bg-orange-50 text-orange-600' },
  { label: 'My checklist', icon: ClipboardCheck, color: 'bg-purple-50 text-purple-600' },
  { label: 'Leaderboard', icon: Trophy, color: 'bg-red-50 text-red-600' },
];

const notifTypeMeta: Record<string, { icon: typeof Bell; bg: string; color: string }> = {
  info: { icon: Bell, bg: 'bg-blue-50', color: 'text-blue-600' },
  alert: { icon: AlertTriangle, bg: 'bg-red-50', color: 'text-red-500' },
  success: { icon: CheckCircle2, bg: 'bg-green-50', color: 'text-green-600' },
};

export default function HomePage() {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const tasks = useAppStore((s) => s.tasks);
  const addTask = useAppStore((s) => s.addTask);
  const leaderboard = useAppStore((s) => s.leaderboard);
  const notifications = useAppStore((s) => s.notifications);
  const markAsRead = useAppStore((s) => s.markAsRead);
  const markAllAsRead = useAppStore((s) => s.markAllAsRead);
  const kpiData = useAppStore(useShallow((s) => s.getKpiData()));

  const [performerTab, setPerformerTab] = useState<'top' | 'bottom'>('top');
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [attendanceOpen, setAttendanceOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);

  const kpiCards = useMemo(() => [
    {
      label: 'Total Tasks',
      value: kpiData.total.toLocaleString(),
      subtext: `${kpiData.total > 0 ? Math.round((kpiData.completed / kpiData.total) * 100) : 0}% completion rate`,
      icon: ListChecks,
      iconBg: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      label: 'Completed',
      value: kpiData.completed.toLocaleString(),
      subtext: '',
      icon: CheckCircle2,
      iconBg: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      label: 'In Progress',
      value: kpiData.inProgress.toLocaleString(),
      subtext: '',
      icon: Clock,
      iconBg: 'bg-gray-100',
      iconColor: 'text-gray-500',
    },
    {
      label: 'Overdue',
      value: kpiData.overdue.toLocaleString(),
      subtext: '',
      icon: AlertTriangle,
      iconBg: 'bg-red-50',
      iconColor: 'text-red-500',
    },
  ], [kpiData]);

  const recentTasks = useMemo(() =>
    tasks
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map((t) => ({
        title: t.title,
        status: {
          label: t.status,
          color: t.column === 'pending' ? 'bg-gray-400' : t.column === 'in-progress' ? 'bg-blue-500' : t.column === 'review' ? 'bg-violet-500' : 'bg-green-500',
        },
        priority: t.priority,
        tag: t.tags[0]?.label || 'General',
        updated: t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '',
        avatar: t.assignee.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
      })),
    [tasks]
  );

  const sortedLeaderboard = useMemo(() =>
    [...leaderboard].sort((a, b) => b.score - a.score),
    [leaderboard]
  );

  const performers = useMemo(() => {
    if (performerTab === 'top') {
      return sortedLeaderboard.slice(0, 3);
    }
    return [...sortedLeaderboard].reverse().slice(0, 3);
  }, [performerTab, sortedLeaderboard]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const todayDate = useMemo(() =>
    new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' }),
    []
  );

  const todayShort = useMemo(() =>
    new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    []
  );

  const sortedNotifications = useMemo(() =>
    [...notifications].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    [notifications]
  );

  function openQuickAction(label: string) {
    switch (label) {
      case 'New task':
        setCreateTaskOpen(true);
        break;
      case 'My checklist':
        router.push('/checklist');
        break;
      case 'Leaderboard':
        router.push('/leaderboard');
        break;
      case 'Mark attendance':
        setAttendanceOpen(true);
        break;
      case 'Apply for leave':
        setLeaveOpen(true);
        break;
      case 'New help ticket':
        setTicketOpen(true);
        break;
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />

      <CreateTaskModal
        open={createTaskOpen}
        onClose={() => setCreateTaskOpen(false)}
        onTaskCreated={(payload) => addTask(payload)}
      />

      {/* Attendance Modal */}
      {attendanceOpen && (
        <AttendanceModal onClose={() => setAttendanceOpen(false)} />
      )}

      {/* Leave Modal */}
      {leaveOpen && (
        <LeaveModal onClose={() => setLeaveOpen(false)} />
      )}

      {/* Help Ticket Modal */}
      {ticketOpen && (
        <TicketModal onClose={() => setTicketOpen(false)} />
      )}

      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1440px] mx-auto space-y-5">

          {/* Header & Welcome */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                <Sparkles size={12} className="text-green-500" />
                <span>{todayDate}</span>
                <span className="text-green-500">•</span>
                <span className="text-green-600 font-medium">Live</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900 leading-tight">
                {greeting}, {currentUser.name}
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                A calm view of work in flight, deadlines on the horizon, and what your team is shipping.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => router.push('/calendar')}
                className="flex items-center gap-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200/80 rounded-lg px-3.5 py-2 hover:bg-gray-50 transition-colors"
              >
                <Calendar size={14} />
                View calendar
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 transition-colors rounded-lg px-4 py-2 shadow-sm"
              >
                Open task board
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-4 gap-4">
            {kpiCards.map((card) => (
              <div
                key={card.label}
                className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-4 flex items-start gap-3"
              >
                <div className={`w-9 h-9 rounded-lg ${card.iconBg} flex items-center justify-center shrink-0`}>
                  <card.icon size={16} className={card.iconColor} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">{card.label}</p>
                  <p className="text-lg font-bold text-gray-900 leading-none">{card.value}</p>
                  {card.subtext && (
                    <p className="text-[11px] text-gray-400 mt-0.5">{card.subtext}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Main Grid: 65/35 split */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-5">

            {/* LEFT COLUMN */}
            <div className="space-y-5">

              {/* Recent Tasks */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Clock size={15} className="text-gray-400" />
                  <h2 className="text-sm font-semibold text-gray-900">Recent Tasks</h2>
                </div>
                <div className="space-y-0">
                  {recentTasks.length === 0 ? (
                    <div className="py-6 text-center">
                      <p className="text-xs text-gray-400">No tasks yet. Create one to get started.</p>
                    </div>
                  ) : (
                    recentTasks.map((task, i) => (
                      <div key={i}>
                        <div className="flex items-center gap-3 py-2.5">
                          <div className={`w-2 h-2 rounded-full ${task.status.color} shrink-0`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-900 truncate">{task.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-medium text-sky-600 bg-sky-50 rounded px-1 py-0.5">
                                {task.priority}
                              </span>
                              <span className="text-[10px] font-medium text-pink-600 bg-pink-50 rounded px-1 py-0.5">
                                {task.tag}
                              </span>
                              <span className="text-[10px] text-gray-400">{task.updated}</span>
                            </div>
                          </div>
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-[9px] font-semibold shrink-0">
                            {task.avatar}
                          </div>
                        </div>
                        {i < recentTasks.length - 1 && <div className="border-b border-gray-100" />}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Recent Help Tickets */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <LifeBuoy size={15} className="text-green-600" />
                    <h2 className="text-sm font-semibold text-gray-900">Recent help tickets</h2>
                  </div>
                  <button onClick={() => router.push('/tickets')} className="text-xs text-green-600 hover:text-green-700 font-medium">
                    View all
                  </button>
                </div>
                <div className="space-y-0">
                  {notifications.length > 0 && (
                    <div className="py-4 text-center">
                      <p className="text-xs text-gray-400">No recent tickets</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Top Performers */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Award size={15} className="text-gray-400" />
                    <h2 className="text-sm font-semibold text-gray-900">Top performers</h2>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-medium text-gray-500 bg-gray-100 rounded-md p-0.5">
                    <button
                      onClick={() => setPerformerTab('top')}
                      className={`px-2 py-0.5 rounded transition-colors ${performerTab === 'top' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      Top
                    </button>
                    <button
                      onClick={() => setPerformerTab('bottom')}
                      className={`px-2 py-0.5 rounded transition-colors ${performerTab === 'bottom' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      Bottom
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  {performers.map((p) => (
                    <div key={p.userId} className="flex items-center gap-3">
                      <span className="text-xs font-medium text-gray-600 w-20 shrink-0">{p.name}</span>
                      <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full"
                          style={{ width: `${p.score}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-gray-500 w-6 text-right">{p.score}</span>
                    </div>
                  ))}
                  {performers.length === 0 && (
                    <div className="py-4 text-center">
                      <p className="text-xs text-gray-400">No performer data yet</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-5">

              {/* Quick Actions */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-5">
                <h2 className="text-sm font-semibold text-gray-900 mb-3">Quick actions</h2>
                <div className="grid grid-cols-3 gap-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => openQuickAction(action.label)}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200"
                    >
                      <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center`}>
                        <action.icon size={16} />
                      </div>
                      <span className="text-[10px] text-gray-500 text-center leading-tight">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Today's Agenda */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar size={15} className="text-gray-400" />
                    <h2 className="text-sm font-semibold text-gray-900">Today&apos;s agenda</h2>
                  </div>
                  <span className="text-[11px] text-gray-400">{todayShort}</span>
                </div>
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mb-3">
                    <Calendar size={24} className="text-gray-300" />
                  </div>
                  <p className="text-sm font-semibold text-gray-500">Nothing scheduled today</p>
                  <p className="text-xs text-gray-400 mt-1">A clear day &mdash; enjoy it.</p>
                </div>
              </div>

              {/* Notifications */}
              <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Bell size={15} className="text-gray-400" />
                    <h2 className="text-sm font-semibold text-gray-900">Notifications</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    {notifications.some((n) => !n.isRead) && (
                      <button
                        onClick={markAllAsRead}
                        className="text-[10px] text-green-600 hover:text-green-700 font-medium"
                      >
                        Mark all read
                      </button>
                    )}
                    <button onClick={() => router.push('/notifications')} className="text-[10px] text-green-600 hover:text-green-700 font-medium">
                      View all
                    </button>
                  </div>
                </div>
                <div className="space-y-0">
                  {sortedNotifications.length === 0 ? (
                    <div className="py-6 text-center">
                      <p className="text-xs text-gray-400">No notifications yet</p>
                    </div>
                  ) : (
                    sortedNotifications.map((notif) => {
                      const meta = notifTypeMeta[notif.type] || notifTypeMeta.info;
                      const Icon = meta.icon;
                      const time = new Date(notif.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
                      return (
                        <div key={notif.id} className="flex gap-3 py-2.5 group">
                          {!notif.isRead && <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-1.5" />}
                          <div className={`w-8 h-8 rounded-lg ${meta.bg} flex items-center justify-center shrink-0 ${notif.isRead ? 'ml-[18px]' : ''}`}>
                            <Icon size={14} className={meta.color} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className={`text-xs ${notif.isRead ? 'font-medium text-gray-600' : 'font-semibold text-gray-900'}`}>
                                {notif.title}
                              </p>
                              <div className="flex items-center gap-1 shrink-0">
                                <span className="text-[10px] text-gray-400">{time}</span>
                                {!notif.isRead && (
                                  <button
                                    onClick={() => markAsRead(notif.id)}
                                    className="p-0.5 rounded hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-gray-600"
                                  >
                                    <X size={11} />
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{notif.description}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

// ── Attendance Modal ──
function AttendanceModal({ onClose }: { onClose: () => void }) {
  const [note, setNote] = useState('');

  function handleSubmit() {
    console.log('[Attendance] Marked:', { note: note.trim(), timestamp: new Date().toISOString() });
    setNote('');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-md mx-4 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900">Mark Attendance</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-md text-gray-400 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="space-y-3">
          <p className="text-xs text-gray-500">Record your presence for today.</p>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)..."
            className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors text-slate-900 bg-white placeholder:text-slate-400"
            autoFocus
          />
          <div className="flex items-center justify-end gap-2 pt-1">
            <button onClick={onClose} className="text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg px-3 py-1.5 transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg px-4 py-1.5 transition-colors shadow-sm"
            >
              Clock in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Leave Modal ──
function LeaveModal({ onClose }: { onClose: () => void }) {
  const [reason, setReason] = useState('');

  function handleSubmit() {
    console.log('[Leave] Applied:', { reason: reason.trim(), timestamp: new Date().toISOString() });
    setReason('');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-md mx-4 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900">Apply for Leave</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-md text-gray-400 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="space-y-3">
          <p className="text-xs text-gray-500">Submit a leave request for approval.</p>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason for leave..."
            rows={3}
            className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors text-slate-900 bg-white placeholder:text-slate-400 resize-none"
            autoFocus
          />
          <div className="flex items-center justify-end gap-2 pt-1">
            <button onClick={onClose} className="text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg px-3 py-1.5 transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!reason.trim()}
              className="text-xs font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-green-400 rounded-lg px-4 py-1.5 transition-colors shadow-sm"
            >
              Submit request
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Ticket Modal ──
function TicketModal({ onClose }: { onClose: () => void }) {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  function handleSubmit() {
    console.log('[Ticket] Created:', { subject: subject.trim(), description: description.trim(), timestamp: new Date().toISOString() });
    setSubject('');
    setDescription('');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-md mx-4 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900">New Help Ticket</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-md text-gray-400 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="space-y-3">
          <p className="text-xs text-gray-500">Describe the issue you need help with.</p>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject..."
            className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors text-slate-900 bg-white placeholder:text-slate-400"
            autoFocus
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue in detail..."
            rows={3}
            className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors text-slate-900 bg-white placeholder:text-slate-400 resize-none"
          />
          <div className="flex items-center justify-end gap-2 pt-1">
            <button onClick={onClose} className="text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg px-3 py-1.5 transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!subject.trim()}
              className="text-xs font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-green-400 rounded-lg px-4 py-1.5 transition-colors shadow-sm"
            >
              Submit ticket
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
