'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  X,
  Search,
  Pencil,
  FileText,
  Bell,
  LayoutDashboard,
  ClipboardList,
  ChevronDown,
  Calendar,
  Loader2,
  Check,
  Users,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';

type Tab = 'Task' | 'Doc' | 'Reminder' | 'Whiteboard' | 'Dashboard';

const tabs: { label: Tab; icon: typeof Pencil }[] = [
  { label: 'Task', icon: Pencil },
  { label: 'Doc', icon: FileText },
  { label: 'Reminder', icon: Bell },
  { label: 'Whiteboard', icon: LayoutDashboard },
  { label: 'Dashboard', icon: ClipboardList },
];

const teammateList = [
  { id: '1', name: 'Aachal', initials: 'AC', color: 'bg-blue-500' },
  { id: '2', name: 'Aadarsh', initials: 'AD', color: 'bg-emerald-500' },
  { id: '3', name: 'AADHYA SRIVASTAVA', initials: 'AS', color: 'bg-violet-500' },
  { id: '4', name: 'AAKASH KALURA', initials: 'AK', color: 'bg-orange-500' },
  { id: '5', name: 'AAKASHI', initials: 'AA', color: 'bg-pink-500' },
  { id: '6', name: 'Aarti chauhan', initials: 'AC', color: 'bg-teal-500' },
];

const statusOptions = ['Pending', 'In Progress', 'Review', 'Completed'];
const priorityOptions = ['Low', 'Medium', 'High', 'Urgent'];
const recurrenceOptions = ['Does not repeat', 'Daily', 'Weekly', 'Monthly'];
const departmentOptions = ['All departments', 'HR', 'Engineering', 'Finance', 'Operations'];

type CreateTaskModalProps = {
  open: boolean;
  onClose: () => void;
  onTaskCreated?: (payload: {
    title: string;
    description?: string;
    status: string;
    priority: string;
    dueDate?: string;
    assignees?: { id: string; name: string }[];
  }) => void;
};

export function CreateTaskModal({ open, onClose, onTaskCreated }: CreateTaskModalProps) {
  const [activeTab, setActiveTab] = useState<Tab>('Task');
  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [recurrence, setRecurrence] = useState('Does not repeat');
  const [department, setDepartment] = useState('Department');
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [notifyWhatsApp, setNotifyWhatsApp] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [statusOpen, setStatusOpen] = useState(false);
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [recurrenceOpen, setRecurrenceOpen] = useState(false);
  const [departmentOpen, setDepartmentOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterDept, setFilterDept] = useState('All departments');

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) onClose();
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && open) {
        e.preventDefault();
        handleSubmit();
      }
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, taskName, description, status, priority, dueDate, recurrence, department, selectedAssignees, notifyWhatsApp]);

  function toggleAssignee(id: string) {
    setSelectedAssignees((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }

  const filteredTeammates = teammateList.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  async function handleSubmit() {
    if (!taskName.trim()) {
      setError('Task name is required');
      return;
    }
    setError('');
    setSubmitting(true);

    const payload = {
      taskName: taskName.trim(),
      description,
      status,
      priority,
      dueDate,
      recurrence,
      department,
      assignees: selectedAssignees.map((id) => {
        const t = teammateList.find((m) => m.id === id);
        return t ? { id: t.id, name: t.name } : null;
      }).filter(Boolean),
      notifyWhatsApp,
      source: 'CreateTaskModal',
      createdAt: new Date().toISOString(),
    };

    console.log('[CreateTaskModal] Submitting payload:', payload);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    console.log('[CreateTaskModal] Task created successfully:', payload.taskName);

    if (onTaskCreated) {
      onTaskCreated({
        title: payload.taskName,
        description: payload.description,
        status: payload.status,
        priority: payload.priority,
        dueDate: payload.dueDate,
        assignees: payload.assignees as { id: string; name: string }[] | undefined,
      });
    }

    setSubmitting(false);
    resetForm();
    onClose();
  }

  function resetForm() {
    setTaskName('');
    setDescription('');
    setStatus('Pending');
    setPriority('Medium');
    setDueDate('');
    setRecurrence('Does not repeat');
    setDepartment('Department');
    setSelectedAssignees([]);
    setNotifyWhatsApp(false);
    setSearchQuery('');
    setError('');
  }

  if (!open) return null;

  function Dropdown<T extends string>({
    label,
    value,
    options,
    open,
    onToggle,
    onSelect,
    className,
  }: {
    label: string;
    value: T;
    options: T[];
    open: boolean;
    onToggle: () => void;
    onSelect: (v: T) => void;
    className?: string;
  }) {
    return (
      <div className="relative">
        <button
          onClick={(e) => { e.stopPropagation(); onToggle(); }}
          onBlur={() => setTimeout(() => onToggle(), 120)}
          className={`flex items-center gap-1 text-xs rounded-full px-3 py-1.5 border transition-colors ${className ?? 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
        >
          {label === 'Date' && <Calendar size={12} />}
          {value}
          <ChevronDown size={11} />
        </button>
        {open && (
          <div className="absolute top-full mt-1 left-0 w-44 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-50 max-h-48 overflow-y-auto">
            {options.map((opt) => (
              <button
                key={opt}
                onMouseDown={(e) => { e.preventDefault(); onSelect(opt); }}
                className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${opt === value ? 'text-green-700 bg-green-50 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] pb-8">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-2xl mx-4 flex flex-col max-h-[80vh]">
        {/* Header tabs */}
        <div className="flex items-center border-b border-gray-100 px-5 pt-4 pb-0 shrink-0">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.label;
            return (
              <button
                key={tab.label}
                onClick={() => setActiveTab(tab.label)}
                className={`flex items-center gap-1.5 text-xs px-3 py-2.5 border-b-2 transition-colors ${
                  isActive
                    ? 'text-gray-900 font-semibold border-green-500'
                    : 'text-gray-400 border-transparent hover:text-gray-600'
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
              </button>
            );
          })}
          <button onClick={onClose} className="ml-auto p-1.5 hover:bg-gray-100 rounded-md text-gray-400 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-5 pt-4 pb-3 space-y-4">
          {/* Task name */}
          <div>
            <input
              type="text"
              value={taskName}
              onChange={(e) => { setTaskName(e.target.value); if (error) setError(''); }}
              placeholder="Task name or type / for commands"
              className={`w-full text-sm font-medium text-gray-900 placeholder:text-gray-400 bg-transparent border-b-2 py-2 outline-none transition-colors ${
                error ? 'border-red-300' : 'border-gray-200 focus:border-green-500'
              }`}
              autoFocus
            />
            {error && (
              <div className="flex items-center gap-1 mt-1 text-xs text-red-500">
                <AlertCircle size={12} />
                {error}
              </div>
            )}
          </div>

          {/* Description */}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a description, or write with AI... ✨"
            rows={3}
            className="w-full text-xs text-gray-700 placeholder:text-gray-400 bg-gray-50 rounded-lg px-3 py-2.5 resize-none outline-none focus:ring-2 focus:ring-green-500/30 transition-colors"
          />

          {/* Property dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            <Dropdown
              label="Status"
              value={status}
              options={statusOptions}
              open={statusOpen}
              onToggle={() => { setStatusOpen((o) => !o); setPriorityOpen(false); setRecurrenceOpen(false); setDepartmentOpen(false); }}
              onSelect={(v) => { setStatus(v); setStatusOpen(false); }}
              className="bg-green-50 text-green-700 border-green-200/60 font-medium"
            />
            <Dropdown
              label="Priority"
              value={priority}
              options={priorityOptions}
              open={priorityOpen}
              onToggle={() => { setPriorityOpen((o) => !o); setStatusOpen(false); setRecurrenceOpen(false); setDepartmentOpen(false); }}
              onSelect={(v) => { setPriority(v); setPriorityOpen(false); }}
              className="bg-white border-gray-200 text-gray-600"
            />
            <div className="relative">
              <div className="flex items-center gap-1 text-xs rounded-full px-3 py-1.5 border border-gray-200 text-gray-600 bg-white">
                <Calendar size={12} />
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-28 bg-transparent outline-none text-gray-600 [color-scheme:light]"
                />
              </div>
            </div>
            <Dropdown
              label="Recurrence"
              value={recurrence}
              options={recurrenceOptions}
              open={recurrenceOpen}
              onToggle={() => { setRecurrenceOpen((o) => !o); setStatusOpen(false); setPriorityOpen(false); setDepartmentOpen(false); }}
              onSelect={(v) => { setRecurrence(v); setRecurrenceOpen(false); }}
            />
            <Dropdown
              label="Department"
              value={department}
              options={departmentOptions}
              open={departmentOpen}
              onToggle={() => { setDepartmentOpen((o) => !o); setStatusOpen(false); setPriorityOpen(false); setRecurrenceOpen(false); }}
              onSelect={(v) => { setDepartment(v); setDepartmentOpen(false); }}
            />
          </div>

          {/* Assignees */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Assignees</span>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search teammates..."
                  className="w-full h-8 pl-7 pr-2 bg-gray-50 rounded-md text-[11px] outline-none placeholder:text-gray-400"
                />
              </div>
              <div className="relative">
                <button
                  onClick={() => setFilterOpen((o) => !o)}
                  onBlur={() => setTimeout(() => setFilterOpen(false), 120)}
                  className="flex items-center gap-1 text-[11px] text-gray-500 bg-gray-50 rounded-md px-2.5 py-1.5 hover:bg-gray-100 transition-colors whitespace-nowrap"
                >
                  {filterDept}
                  <ChevronDown size={11} />
                </button>
                {filterOpen && (
                  <div className="absolute top-full mt-1 right-0 w-40 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-50">
                    {departmentOptions.map((opt) => (
                      <button
                        key={opt}
                        onMouseDown={(e) => { e.preventDefault(); setFilterDept(opt); setFilterOpen(false); }}
                        className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${opt === filterDept ? 'text-green-700 bg-green-50 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto pr-1">
              {filteredTeammates.map((t) => {
                const isSelected = selectedAssignees.includes(t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => toggleAssignee(t.id)}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                      isSelected ? 'bg-green-50 ring-1 ring-green-200' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded flex items-center justify-center text-white text-[9px] font-semibold shrink-0 transition-colors ${
                        isSelected ? 'bg-green-500' : t.color
                      }`}
                    >
                      {isSelected ? <Check size={10} /> : t.initials}
                    </div>
                    <div className="text-left min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-gray-900 truncate">{t.name}</p>
                      <p className="text-[10px] text-gray-400">Employee</p>
                    </div>
                  </button>
                );
              })}
              {filteredTeammates.length === 0 && (
                <div className="col-span-2 text-center py-4 text-xs text-gray-400">No teammates found</div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setNotifyWhatsApp((v) => !v)}
              className={`relative w-8 h-4 rounded-full transition-colors ${
                notifyWhatsApp ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-sm transition-transform ${
                  notifyWhatsApp ? 'translate-x-4' : 'translate-x-0.5'
                }`}
              />
            </button>
            <div>
              <div className="flex items-center gap-1 text-xs text-gray-600">
                <MessageCircle size={12} />
                <span className="font-medium">Notify assignees on WhatsApp</span>
              </div>
              <p className="text-[10px] text-gray-400 leading-tight">
                Sends the task from the clinic&apos;s WhatsApp number on create.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <kbd className="hidden sm:inline text-[10px] text-gray-400 bg-gray-50 border border-gray-200 rounded px-1.5 py-0.5 font-mono">
              ⌘↵
            </kbd>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-green-400 transition-colors rounded-lg px-4 py-2 shadow-sm"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Creating...
                </>
              ) : (
                'Create task'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
