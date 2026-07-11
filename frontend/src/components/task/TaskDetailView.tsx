'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useTaskRealtime } from '@/hooks/useTaskRealtime';
import {
  ChevronDown,
  Star,
  Maximize2,
  X,
  Sparkles,
  CheckCircle2,
  Calendar,
  Clock,
  Play,
  Square,
  Timer,
  Tag,
  Shield,
  AlertCircle,
  Upload,
  Paperclip,
  Smile,
  Mic,
  Send,
  AtSign,
  Plus,
  Bell,
  Filter,
  Search,
  MessageSquare,
  UserPlus,
  Link2,
  ListChecks,
  FileText,
  CircleDot,
} from 'lucide-react';

type TagType = { tag: { id: string; name: string; color?: string | null } };
type AssigneeType = { user: { id: string; fullName: string; email: string; avatarUrl?: string | null } };

type CommentType = {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; fullName: string; avatarUrl?: string | null };
};

type ActivityType = {
  id: string;
  action: string;
  createdAt: string;
  user: { id: string; fullName: string; avatarUrl?: string | null };
};

type TaskType = {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  priority: string;
  verificationStatus?: string;
  proofUrl?: string | null;
  rejectionReason?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  createdAt: string;
  list?: { id: string; name: string; folderId?: string; folder?: { id: string; name: string; space?: { id: string; name: string } } };
  creator?: { id: string; fullName: string };
  assignees: AssigneeType[];
  tags: TagType[];
  comments: CommentType[];
  activity?: ActivityType[];
};

type TaskDetailViewProps = {
  taskId: string;
};

const statusOptions = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];
const priorityOptions = ['NONE', 'LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export function TaskDetailView({ taskId }: TaskDetailViewProps) {
  const router = useRouter();
  const [task, setTask] = useState<TaskType | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [commentText, setCommentText] = useState('');
  const [statusOpen, setStatusOpen] = useState(false);
  const [savingTitle, setSavingTitle] = useState(false);
  const [sendingComment, setSendingComment] = useState(false);
  const commentEndRef = useRef<HTMLDivElement>(null);

  const fetchTask = useCallback(async () => {
    if (!taskId) return;
    try {
      const data = await api.get<TaskType>(`/tasks/${taskId}`);
      setTask(data);
      setTitle(data.title);
      setDescription(data.description || '');
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => { fetchTask(); }, [fetchTask]);

  const handleRealtimeActivity = useCallback((act: { id: string; action: string; createdAt: string; userId: string }) => {
    setTask((prev) => {
      if (!prev) return prev;
      const entry: ActivityType = {
        id: act.id,
        action: act.action,
        createdAt: act.createdAt,
        user: { id: act.userId, fullName: 'Someone' },
      };
      return { ...prev, activity: [entry, ...(prev.activity || [])] };
    });
  }, []);

  const handleRealtimeComment = useCallback((c: { id: string; content: string; createdAt: string; authorId: string }) => {
    setTask((prev) => {
      if (!prev) return prev;
      const entry: CommentType = {
        id: c.id,
        content: c.content,
        createdAt: c.createdAt,
        author: { id: c.authorId, fullName: 'Someone' },
      };
      return { ...prev, comments: [...prev.comments, entry] };
    });
    setTimeout(() => commentEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, []);

  const handleRealtimeTaskUpdate = useCallback((t: { id: string; title: string; status: string }) => {
    setTask((prev) => {
      if (!prev) return prev;
      return { ...prev, title: t.title, status: t.status };
    });
    setTitle(t.title);
  }, []);

  useTaskRealtime({
    taskId,
    onActivityInsert: handleRealtimeActivity,
    onCommentInsert: handleRealtimeComment,
    onTaskUpdate: handleRealtimeTaskUpdate,
  });

  async function saveTitle() {
    if (!title.trim() || title === task?.title) return;
    setSavingTitle(true);
    try {
      const updated = await api.put<TaskType>(`/tasks/${taskId}`, { title });
      setTask(updated);
    } catch { /* ignore */ } finally {
      setSavingTitle(false);
    }
  }

  async function updateStatus(status: string) {
    const updated = await api.put<TaskType>(`/tasks/${taskId}`, { status });
    setTask(updated);
    setStatusOpen(false);
  }

  async function submitComment() {
    if (!commentText.trim()) return;
    setSendingComment(true);
    try {
      const comment = await api.post<CommentType>('/comments', { content: commentText, taskId });
      setTask((prev) => prev ? { ...prev, comments: [...prev.comments, comment] } : prev);
      setCommentText('');
      setTimeout(() => commentEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch { /* ignore */ } finally {
      setSendingComment(false);
    }
  }

  function formatDate(iso?: string | null) {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatDateTime(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
      ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <Clock size={16} className="animate-spin" />
          Loading task...
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400 text-sm">Task not found</p>
      </div>
    );
  }

  const statusLabel = task.status.replace('_', ' ');

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* ===== TOP HEADER ===== */}
      <header className="flex items-center justify-between px-5 h-12 border-b border-gray-200 shrink-0">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span className="text-gray-600 font-medium cursor-pointer hover:text-gray-800"
            onClick={() => router.push('/home')}>
            STasks
          </span>
          <span>/</span>
          <span className="text-gray-600 font-medium cursor-pointer hover:text-gray-800"
            onClick={() => task.list?.folder?.space?.name && router.push('/dashboard')}>
            {task.list?.name || 'Tasks'}
          </span>
          {task.list?.folder?.space?.name && (
            <>
              <span>/</span>
              <span>{task.list.folder.space.name}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">Created {formatDate(task.createdAt)}</span>
          <button className="text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md px-3 py-1 font-medium transition-colors">
            Share
          </button>
          <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors">
            <Star size={15} />
          </button>
          <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors">
            <Maximize2 size={15} />
          </button>
          <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors"
            onClick={() => router.push('/dashboard')}>
            <X size={15} />
          </button>
        </div>
      </header>

      {/* ===== BODY: SPLIT LAYOUT ===== */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT COLUMN ~65% */}
        <div className="flex-1 overflow-y-auto border-r border-gray-200">
          <div className="max-w-3xl mx-auto p-6 space-y-6">

            {/* Type chip */}
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[11px] font-medium text-gray-600 bg-gray-100 rounded-md px-2 py-1">
                <FileText size={12} />
                Task
                <ChevronDown size={10} />
              </span>
            </div>

            {/* Title */}
            <div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={saveTitle}
                onKeyDown={(e) => e.key === 'Enter' && saveTitle()}
                className="w-full text-xl font-bold text-gray-900 bg-transparent border-none outline-none placeholder:text-gray-300"
                placeholder="Task title"
              />
              {savingTitle && <span className="text-[10px] text-gray-400">Saving...</span>}
            </div>

            {/* AI Banner */}
            <div className="flex items-center gap-2 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200/50 rounded-lg px-4 py-2.5">
              <Sparkles size={16} className="text-purple-500 shrink-0" />
              <p className="text-xs text-gray-600">
                Ask <strong>Brain²</strong> for a presentation, document or prototype
              </p>
            </div>

            {/* Metadata grid */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              {/* Status */}
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">Status</span>
                <div className="relative">
                  <button
                    onClick={() => setStatusOpen((o) => !o)}
                    onBlur={() => setTimeout(() => setStatusOpen(false), 120)}
                    className="flex items-center gap-1.5 text-xs text-gray-700 bg-gray-50 rounded-md px-2.5 py-1.5 hover:bg-gray-100 transition-colors"
                  >
                    <CircleDot size={12} className={task.status === 'DONE' ? 'text-green-500' : 'text-amber-400'} />
                    {statusLabel}
                    <ChevronDown size={10} />
                  </button>
                  {statusOpen && (
                    <div className="absolute top-full mt-1 left-0 w-40 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-50">
                      {statusOptions.map((opt) => (
                        <button
                          key={opt}
                          onMouseDown={(e) => { e.preventDefault(); updateStatus(opt); }}
                          className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${opt === task.status ? 'text-green-700 bg-green-50 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                          {opt.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {task.status !== 'DONE' && (
                  <button
                    onClick={() => updateStatus('DONE')}
                    className="flex items-center gap-1 mt-1.5 text-[11px] text-green-600 hover:text-green-700 font-medium"
                  >
                    <CheckCircle2 size={12} />
                    Mark Complete
                  </button>
                )}
              </div>

              {/* Assignees */}
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">Assignees</span>
                <div className="flex items-center gap-1">
                  {task.assignees.length > 0 ? task.assignees.slice(0, 3).map((a) => (
                    <div
                      key={a.user.id}
                      className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-[9px] font-semibold ring-2 ring-white"
                      title={a.user.fullName}
                    >
                      {a.user.fullName.charAt(0)}
                    </div>
                  )) : (
                    <span className="text-xs text-gray-400">Unassigned</span>
                  )}
                  {task.assignees.length > 3 && (
                    <span className="text-[10px] text-gray-400 ml-1">+{task.assignees.length - 3}</span>
                  )}
                </div>
              </div>

              {/* Dates */}
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">Dates</span>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Calendar size={12} />
                  {task.startDate ? formatDate(task.startDate) : 'Start'} &rarr; {task.dueDate ? formatDate(task.dueDate) : 'Due'}
                </div>
              </div>

              {/* Priority */}
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">Priority</span>
                <span className="text-xs text-gray-400">{task.priority === 'NONE' ? '—' : task.priority}</span>
              </div>

              {/* Verification Status */}
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">PC Verification</span>
                {task.verificationStatus === 'VERIFIED' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 rounded-md px-2 py-1">
                    <CheckCircle2 size={12} />
                    Verified
                  </span>
                ) : task.verificationStatus === 'REJECTED' ? (
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 rounded-md px-2 py-1">
                      <AlertCircle size={12} />
                      Rejected
                    </span>
                    {task.rejectionReason && (
                      <p className="text-[10px] text-red-600">{task.rejectionReason}</p>
                    )}
                    <button
                      onClick={async () => {
                        const url = prompt('Paste proof URL (screenshot, document, etc.):');
                        if (url && url.trim()) {
                          await api.put(`/tasks/${taskId}`, { proofUrl: url.trim(), status: 'DONE' });
                          const updated = await api.get<TaskType>(`/tasks/${taskId}`);
                          setTask(updated);
                        }
                      }}
                      className="flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-md px-2 py-1 transition-colors"
                    >
                      <Upload size={11} />
                      Attach Proof & Resubmit
                    </button>
                    {task.proofUrl && (
                      <a href={task.proofUrl} target="_blank" rel="noopener noreferrer" className="block text-[10px] text-blue-600 hover:underline">
                        View proof →
                      </a>
                    )}
                  </div>
                ) : (
                  <span className="text-xs text-gray-400">—</span>
                )}
              </div>

              {/* Track time */}
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">Track time</span>
                <TimeTracker taskId={taskId} />
              </div>

              {/* Tags */}
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">Tags</span>
                <div className="flex flex-wrap gap-1">
                  {task.tags.length > 0 ? task.tags.map((t) => (
                    <span key={t.tag.id} className="text-[10px] font-medium px-1.5 py-0.5 rounded" style={{ backgroundColor: t.tag.color || '#e5e7eb', color: '#374151' }}>
                      {t.tag.name}
                    </span>
                  )) : (
                    <span className="text-xs text-gray-400">—</span>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-2">Description</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={async () => {
                  if (description !== (task.description || '')) {
                    await api.put(`/tasks/${taskId}`, { description }).catch(() => {});
                  }
                }}
                placeholder="Add description, or write with AI"
                rows={4}
                className="w-full text-sm text-gray-700 bg-transparent border border-gray-200 rounded-lg px-3 py-2.5 resize-none outline-none focus:border-gray-300 placeholder:text-gray-300 transition-colors"
              />
            </div>

            {/* Quick Actions */}
            <div className="space-y-0.5">
              {[
                { icon: Plus, label: 'Add fields' },
                { icon: ListChecks, label: 'Add subtask' },
                { icon: Link2, label: 'Relate items' },
                { icon: CheckCircle2, label: 'Create checklist' },
                { icon: Paperclip, label: 'Attach file' },
              ].map((action) => (
                <button
                  key={action.label}
                  className="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-50 w-full px-2 py-1.5 rounded transition-colors"
                >
                  <action.icon size={14} />
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN ~35% */}
        <div className="w-[380px] shrink-0 flex flex-col bg-gray-50/50">
          {/* Activity header */}
          <div className="flex items-center justify-between px-4 h-11 border-b border-gray-200 shrink-0">
            <h2 className="text-xs font-semibold text-gray-700">Activity</h2>
            <div className="flex items-center gap-1">
              <button className="p-1 hover:bg-gray-200 rounded text-gray-400 transition-colors"><Search size={13} /></button>
              <button className="p-1 hover:bg-gray-200 rounded text-gray-400 transition-colors"><Bell size={13} /></button>
              <button className="p-1 hover:bg-gray-200 rounded text-gray-400 transition-colors"><Filter size={13} /></button>
            </div>
          </div>

          {/* Activity feed */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
            {/* Activity logs */}
            {(task.activity || []).map((act) => (
              <div key={act.id} className="flex items-start gap-2.5">
                <CircleDot size={6} className="text-gray-300 mt-1.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-600">
                    <span className="font-medium text-gray-800">{act.user.fullName}</span>{' '}
                    {act.action}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{formatDateTime(act.createdAt)}</p>
                </div>
              </div>
            ))}

            {/* Created activity (default) */}
            <div className="flex items-start gap-2.5">
              <CircleDot size={6} className="text-gray-300 mt-1.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-600">
                  <span className="font-medium text-gray-800">{task.creator?.fullName || 'You'}</span>{' '}
                  created this task
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5">{formatDateTime(task.createdAt)}</p>
              </div>
            </div>

            {/* Comments */}
            {task.comments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-2.5 pl-4">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-[9px] font-semibold shrink-0 ring-2 ring-white">
                  {comment.author.fullName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-800">{comment.author.fullName}</span>
                    <span className="text-[10px] text-gray-400">{formatDateTime(comment.createdAt)}</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5 whitespace-pre-wrap">{comment.content}</p>
                </div>
              </div>
            ))}
            <div ref={commentEndRef} />
          </div>

          {/* Comment input */}
          <div className="border-t border-gray-200 px-3 py-2.5 shrink-0 bg-white">
            <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200 focus-within:border-gray-300 transition-colors">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    submitComment();
                  }
                }}
                placeholder="Mention @Brain to create, find, ask anything"
                className="flex-1 text-xs bg-transparent outline-none placeholder:text-gray-400"
              />
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-0.5">
                <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors"><Plus size={13} /></button>
                <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors"><Sparkles size={13} /></button>
                <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors"><AtSign size={13} /></button>
                <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors"><Paperclip size={13} /></button>
                <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors"><Smile size={13} /></button>
                <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors"><Mic size={13} /></button>
              </div>
              <button
                onClick={submitComment}
                disabled={sendingComment || !commentText.trim()}
                className="p-1.5 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 rounded-md text-white transition-colors"
              >
                <Send size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type TimeEntryType = {
  id: string;
  startTime: string;
  endTime: string | null;
  durationSeconds: number;
  user: { id: string; fullName: string; avatarUrl?: string | null };
};

function TimeTracker({ taskId }: { taskId: string }) {
  const [entries, setEntries] = useState<TimeEntryType[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchEntries = useCallback(async () => {
    try {
      const data = await api.get<TimeEntryType[]>(`/tasks/${taskId}/time-entries`);
      setEntries(data);
      const running = data.find((e) => !e.endTime);
      if (running) {
        setActiveId(running.id);
        setElapsed(Math.round((Date.now() - new Date(running.startTime).getTime()) / 1000));
      }
    } catch { /* ignore */ }
  }, [taskId]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  useEffect(() => {
    if (activeId) {
      tickRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, [activeId]);

  function formatElapsed(sec: number) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  }

  function formatDuration(sec: number) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  }

  async function handleStart() {
    setLoading(true);
    try {
      await api.post(`/tasks/${taskId}/timer/start`, {});
      await fetchEntries();
    } catch (e: any) {
      alert(e.message);
    }
    setLoading(false);
  }

  async function handleStop() {
    setLoading(true);
    try {
      await api.post(`/tasks/${taskId}/timer/stop`, {});
      setActiveId(null);
      setElapsed(0);
      await fetchEntries();
    } catch (e: any) {
      alert(e.message);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-2">
      {activeId ? (
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-green-700 bg-green-50 rounded-md px-2 py-1">
            {formatElapsed(elapsed)}
          </span>
          <button
            onClick={handleStop}
            disabled={loading}
            className="flex items-center gap-1 text-xs text-red-600 bg-red-50 hover:bg-red-100 rounded-md px-2 py-1 transition-colors disabled:opacity-50"
          >
            <Square size={10} />
            Stop
          </button>
        </div>
      ) : (
        <button
          onClick={handleStart}
          disabled={loading}
          className="flex items-center gap-1 text-xs text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-md px-2.5 py-1 transition-colors disabled:opacity-50"
        >
          <Play size={12} />
          Start
        </button>
      )}
      {entries.length > 0 && (
        <div className="space-y-0.5">
          {entries.slice(0, 5).map((e) => (
            <div key={e.id} className="flex items-center justify-between text-[11px] text-gray-500">
              <span className="truncate">{e.user.fullName}</span>
              <span>{e.endTime ? formatDuration(e.durationSeconds) : 'running'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
