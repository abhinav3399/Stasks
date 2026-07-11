'use client';

import { Suspense, useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  Settings2,
  ToggleLeft,
  ToggleRight,
  LayoutGrid,
  Columns3,
  List,
  Table,
  Map,
  CalendarDays,
  Hash,
  Loader2,
} from 'lucide-react';
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useSearchParams } from 'next/navigation';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { Banner } from '@/components/kanban/Banner';
import { DroppableColumn } from '@/components/kanban/DroppableColumn';
import { ListView } from '@/components/kanban/ListView';
import { Modal } from '@/components/ui/Modal';
import { CreateTaskModal } from '@/components/kanban/CreateTaskModal';
import { ProofModal } from '@/components/kanban/ProofModal';
import { useAppStore, type AppTask, type TaskColumn, type TaskStatus } from '@/store/appStore';

const columnMeta: { id: TaskColumn; title: string; color: string }[] = [
  { id: 'pending', title: 'Pending', color: 'bg-amber-400' },
  { id: 'in-progress', title: 'In Progress', color: 'bg-blue-500' },
  { id: 'review', title: 'Review', color: 'bg-violet-500' },
  { id: 'completed', title: 'Completed', color: 'bg-green-500' },
];

const viewTabsData = [
  { icon: LayoutGrid, label: 'Spaces' },
  { icon: Hash, label: 'Channel' },
  { icon: Map, label: 'Overview' },
  { icon: CalendarDays, label: 'Calendar' },
  { icon: Columns3, label: 'Board' },
  { icon: List, label: 'List' },
  { icon: Table, label: 'Table' },
];

const filterChipsData = [
  { label: 'All', count: null as number | null, color: 'green' as const },
  { label: 'My tasks', count: null, color: null },
  { label: 'Overdue', count: null, color: 'red' as const },
  { label: 'Due this week', count: null, color: null },
  { label: 'High', count: null, color: null },
  { label: 'Urgent', count: null, color: null },
  { label: 'My Assigned', count: null, color: null },
  { label: 'Unassigned', count: null, color: null },
];

function DashboardContent() {
  const tasks = useAppStore((s) => s.tasks);
  const addTask = useAppStore((s) => s.addTask);
  const updateTaskStatus = useAppStore((s) => s.updateTaskStatus);
  const addProofToTask = useAppStore((s) => s.addProofToTask);
  const runAiAuditor = useAppStore((s) => s.runAiAuditor);
  const verifyTask = useAppStore((s) => s.verifyTask);

  const searchParams = useSearchParams();
  const listId = searchParams.get('list');
  const [activeTab, setActiveTab] = useState('Board');
  const [activeFilter, setActiveFilter] = useState('All');
  const [meMode, setMeMode] = useState(false);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [modal, setModal] = useState<{ open: boolean; title: string; action: string }>({
    open: false, title: '', action: '',
  });
  const [proofModal, setProofModal] = useState<{ open: boolean; task: AppTask | null }>({
    open: false, task: null,
  });
  const [auditLoading, setAuditLoading] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  function handleHeaderAction(label: string) {
    if (label === 'New task') {
      setCreateTaskOpen(true);
    } else {
      setModal({ open: true, title: label, action: label });
    }
  }

  function handleTaskCreated(payload: { title: string; description?: string; status: string; priority: string; dueDate?: string; assignees?: { id: string; name: string }[] }) {
    addTask(payload);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const taskId = active.id as string;
    const targetColumn = over.id as TaskColumn;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.column === targetColumn) return;

    if (targetColumn === 'review' && task.column === 'in-progress') {
      openProofModal(task);
      return;
    }
    if (targetColumn === 'completed' && task.column === 'review') {
      handleVerifyTask(task);
      return;
    }
    updateTaskStatus(taskId, targetColumn);
  }

  function openProofModal(task: AppTask) {
    setProofModal({ open: true, task });
  }

  async function handleProofSubmit(proofUrl: string) {
    const task = proofModal.task;
    if (!task) return;
    addProofToTask(task.id, proofUrl);
    setProofModal({ open: false, task: null });
    setAuditLoading(task.id);
    await runAiAuditor(task.id);
    setAuditLoading(null);
    if (task.column === 'in-progress') {
      updateTaskStatus(task.id, 'review');
    }
  }

  function handleVerifyTask(task: AppTask) {
    if (task.aiScore !== undefined && task.aiScore < 70) {
      alert('This task failed AI audit (score: ' + task.aiScore + '%). It has been moved back to Pending for rework.');
      return;
    }
    verifyTask(task.id);
  }

  const filteredTasks = useMemo(() => {
    let filtered = [...tasks];
    if (activeFilter === 'High') {
      filtered = filtered.filter((t) => t.priority === 'High' || t.priority === 'Urgent');
    } else if (activeFilter === 'Urgent') {
      filtered = filtered.filter((t) => t.priority === 'Urgent');
    } else if (activeFilter === 'Overdue') {
      filtered = filtered.filter((t) => {
        if (!t.date) return false;
        const day = parseInt(t.date.replace('Jul ', ''), 10);
        return day < 9;
      });
    } else if (activeFilter === 'My tasks') {
      filtered = filtered.filter((t) => t.assignee === 'Alex Chen' || t.assigneeName === 'Alex Chen');
    } else if (activeFilter === 'Unassigned') {
      filtered = filtered.filter((t) => t.assignee === 'Unassigned');
    }
    return filtered;
  }, [tasks, activeFilter]);

  const overdueCount = tasks.filter((t) => {
    if (!t.date) return false;
    const day = parseInt(t.date.replace('Jul ', ''), 10);
    return day < 9;
  }).length;

  const displayColumns = useMemo(() =>
    columnMeta.map((col) => ({
      ...col,
      tasks: filteredTasks.filter((t) => t.column === col.id),
    }))
  , [filteredTasks]);

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <TopNavBar />
      <Sidebar />

      <CreateTaskModal open={createTaskOpen} onClose={() => setCreateTaskOpen(false)} onTaskCreated={handleTaskCreated} />

      <ProofModal
        open={proofModal.open}
        taskTitle={proofModal.task?.title || ''}
        onClose={() => setProofModal({ open: false, task: null })}
        onSubmit={handleProofSubmit}
      />

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, title: '', action: '' })}
        title={modal.title}
      >
        <div className="text-center py-6">
          <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-3">
            <Plus size={24} className="text-green-600" />
          </div>
          <p className="text-sm text-gray-600">
            <strong>{modal.action}</strong> flow would open here.
          </p>
          <p className="text-xs text-gray-400 mt-1">This is a placeholder modal for the prototype.</p>
        </div>
      </Modal>

      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-5 max-w-[1600px]">
          <Banner />

          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-lg font-bold text-gray-900">Tasks</h1>
              <p className="text-xs text-gray-400 mt-0.5">
                Drag cards between columns to update their status.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {['Statuses', 'Import', 'Bulk assign', 'Templates', 'Export'].map((label) => (
                <button
                  key={label}
                  onClick={() => handleHeaderAction(label)}
                  className="text-xs text-gray-600 bg-white border border-gray-200/80 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors font-medium"
                >
                  {label}
                </button>
              ))}
              <button
                onClick={() => handleHeaderAction('New task')}
                className="text-xs font-medium text-white bg-green-600 hover:bg-green-700 transition-colors rounded-lg px-4 py-1.5 shadow-sm flex items-center gap-1.5"
              >
                <Plus size={14} />
                New task
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-0.5">
              {viewTabsData.map((tab) => (
                <button
                  key={tab.label}
                  onClick={() => setActiveTab(tab.label)}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md transition-colors ${
                    activeTab === tab.label
                      ? 'bg-gray-800 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/60'
                  }`}
                >
                  <tab.icon size={14} />
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button className="p-1.5 hover:bg-gray-100/60 rounded-md text-gray-400 transition-colors">
                <Search size={15} />
              </button>
              <button onClick={() => handleHeaderAction('Filter')} className="flex items-center gap-1.5 text-xs text-gray-600 bg-white border border-gray-200/80 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors font-medium">
                <Filter size={13} />
                Filter
              </button>
              <button onClick={() => handleHeaderAction('View')} className="flex items-center gap-1.5 text-xs text-gray-600 bg-white border border-gray-200/80 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors font-medium">
                <Settings2 size={13} />
                View
              </button>
              <button
                onClick={() => setMeMode((m) => !m)}
                className={`flex items-center gap-1.5 text-xs border rounded-lg px-3 py-1.5 transition-colors font-medium ${
                  meMode
                    ? 'text-green-700 bg-green-50 border-green-200/60'
                    : 'text-gray-600 bg-white border-gray-200/80 hover:bg-gray-50'
                }`}
              >
                {meMode ? <ToggleRight size={13} /> : <ToggleLeft size={13} />}
                Me mode
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 mb-4 pb-1 overflow-x-auto">
            {filterChipsData.map((chip) => {
              const isActive = activeFilter === chip.label;
              const count = chip.label === 'Overdue' ? overdueCount : chip.count;
              return (
                <button
                  key={chip.label}
                  onClick={() => setActiveFilter(chip.label)}
                  className={`flex items-center gap-1 text-xs whitespace-nowrap rounded-full px-3 py-1.5 transition-colors font-medium ${
                    isActive
                      ? 'bg-green-50 text-green-700 border border-green-200/60'
                      : 'bg-white text-gray-600 border border-gray-200/80 hover:border-gray-300'
                  }`}
                >
                  {chip.label}
                  {count !== null && (
                    <span
                      className={`text-[10px] font-bold rounded-full px-1.5 py-0.5 ${
                        isActive
                          ? 'bg-green-100 text-green-700'
                          : chip.color === 'red'
                            ? 'bg-red-50 text-red-600'
                            : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {(activeTab === 'List' || activeTab === 'Table') ? (
            <ListView listId={listId} />
          ) : activeTab === 'Board' ? (
            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
              <div className="flex gap-4 overflow-x-auto pb-4">
                {displayColumns.map((col) => (
                  <DroppableColumn
                    key={col.id}
                    id={col.id}
                    title={col.title}
                    count={col.tasks.length}
                    color={col.color}
                    tasks={col.tasks.map((t) => ({
                      ...t,
                      status: t.status as TaskStatus,
                    }))}
                    onAddTask={() => handleHeaderAction('New task')}
                    onTaskClick={(taskId) => {
                      const task = tasks.find((t) => t.id === taskId);
                      if (!task) return;
                      if (task.column === 'in-progress' && auditLoading === task.id) {
                        return;
                      }
                      if (task.column === 'review' && !task.proofUrl) {
                        openProofModal(task);
                      } else if (task.column === 'review' && task.proofUrl) {
                        handleVerifyTask(task);
                      }
                    }}
                  />
                ))}
              </div>
            </DndContext>
          ) : (
            <div className="flex items-center justify-center py-16">
              <p className="text-sm text-gray-400">
                {activeTab} view is not implemented yet.
              </p>
            </div>
          )}

          {auditLoading && (
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
              <Loader2 size={14} className="animate-spin" />
              AI Auditor is reviewing proof of work...
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function KanbanPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><div className="w-6 h-6 border-2 border-gray-200 border-t-green-500 rounded-full animate-spin" /></div>}>
      <DashboardContent />
    </Suspense>
  );
}
