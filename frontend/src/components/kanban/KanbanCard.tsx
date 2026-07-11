'use client';

import { useDraggable } from '@dnd-kit/core';
import {
  Ellipsis,
  Calendar,
  Clock,
  ListTodo,
  AlertCircle,
} from 'lucide-react';

type Assignee = {
  id: string;
  name: string;
};

type CustomField = {
  label: string;
  color: string;
};

type SubtaskMeta = {
  completed: number;
  total: number;
};

type TaskData = {
  id: string;
  taskKey: string;
  title: string;
  description?: string;
  dueDate?: string;
  customFields: CustomField[];
  subtasks: SubtaskMeta;
  trackedTime: string;
  assignees: Assignee[];
};

type KanbanCardProps = {
  task: TaskData;
  isOverlay?: boolean;
};

function AssigneeStack({ assignees }: { assignees: Assignee[] }) {
  const visible = assignees.slice(0, 3);
  const overflow = assignees.length - 3;

  return (
    <div className="flex items-center -space-x-1.5">
      {visible.map((a) => {
        const initials = a.name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2);
        const hue = (a.id.charCodeAt(0) * 37 + a.id.charCodeAt(1 || 0) * 13) % 360;
        return (
          <div
            key={a.id}
            title={a.name}
            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-semibold ring-2 ring-white shrink-0"
            style={{
              background: `linear-gradient(135deg, hsl(${hue}, 65%, 55%), hsl(${hue + 30}, 60%, 45%))`,
            }}
          >
            {initials}
          </div>
        );
      })}
      {overflow > 0 && (
        <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[9px] font-semibold text-gray-500 ring-2 ring-white shrink-0">
          +{overflow}
        </div>
      )}
    </div>
  );
}

function getDueDateStatus(dateStr?: string): 'normal' | 'soon' | 'overdue' | 'none' {
  if (!dateStr) return 'none';
  const now = new Date();
  const due = new Date(dateStr);
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / 86400000);
  if (diffDays < 0) return 'overdue';
  if (diffDays <= 2) return 'soon';
  return 'normal';
}

function formatDueDate(dateStr?: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const FIELD_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  red: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200/40' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200/40' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200/40' },
  green: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200/40' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200/40' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200/40' },
  pink: { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200/40' },
  gray: { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200/40' },
};

function getFieldStyle(color: string) {
  return FIELD_COLORS[color] || { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200/40' };
}

export function KanbanCard({ task, isOverlay = false }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  const dragStyle: React.CSSProperties = isOverlay || isDragging
    ? {
        transform: isOverlay ? 'rotate(3deg) scale(1.02)' : transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        zIndex: 50,
        opacity: 0.95,
        boxShadow: '0 8px 30px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
        position: 'relative' as const,
      }
    : {};

  const dueStatus = getDueDateStatus(task.dueDate);
  const subtaskPct = task.subtasks.total > 0
    ? Math.round((task.subtasks.completed / task.subtasks.total) * 100)
    : 0;

  return (
    <div
      ref={setNodeRef}
      style={dragStyle}
      {...listeners}
      {...attributes}
      className={`
        group bg-white rounded-lg border shadow-sm transition-all
        ${isOverlay ? 'border-indigo-300/70' : isDragging ? 'border-indigo-300/70' : 'border-gray-200/70'}
        ${!isOverlay && !isDragging ? 'hover:shadow-md hover:border-gray-300 cursor-grab active:cursor-grabbing' : 'cursor-grabbing'}
      `}
    >
      <div className="p-3 space-y-2.5">
        {/* ── Header: taskKey + actions ── */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono font-medium text-gray-400 tracking-tight select-none">
            {task.taskKey}
          </span>
          <button
            className="p-0.5 rounded text-gray-300 hover:text-gray-500 hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100"
            onClick={(e) => { e.stopPropagation(); }}
            aria-label="More actions"
          >
            <Ellipsis size={14} />
          </button>
        </div>

        {/* ── Title ── */}
        <p className="text-sm font-semibold text-gray-900 leading-snug">{task.title}</p>

        {/* ── Description (truncated) ── */}
        {task.description && (
          <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{task.description}</p>
        )}

        {/* ── Custom Fields / Tags ── */}
        {task.customFields.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {task.customFields.map((field, i) => {
              const s = getFieldStyle(field.color);
              return (
                <span
                  key={`${field.label}-${i}`}
                  className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${s.bg} ${s.text} ${s.border}`}
                >
                  {field.label}
                </span>
              );
            })}
          </div>
        )}

        {/* ── Metrics Row ── */}
        {(task.subtasks.total > 0 || task.trackedTime) && (
          <div className="flex items-center gap-3">
            {task.subtasks.total > 0 && (
              <div className="flex items-center gap-1 text-[11px] text-gray-500">
                <ListTodo size={12} className="text-gray-400" />
                <span>{task.subtasks.completed}/{task.subtasks.total}</span>
                <div className="w-12 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all"
                    style={{ width: `${subtaskPct}%` }}
                  />
                </div>
              </div>
            )}
            {task.trackedTime && (
              <div className="flex items-center gap-1 text-[11px] text-gray-500">
                <Clock size={12} className="text-gray-400" />
                <span>{task.trackedTime}</span>
              </div>
            )}
          </div>
        )}

        {/* ── Footer: Due Date + Assignees ── */}
        <div className="flex items-center justify-between pt-0.5">
          {/* Due Date */}
          <div
            className={`
              flex items-center gap-1 text-[11px] font-medium
              ${dueStatus === 'overdue' ? 'text-red-600' : dueStatus === 'soon' ? 'text-amber-600' : 'text-gray-400'}
            `}
          >
            {dueStatus !== 'none' && (
              <>
                {dueStatus === 'overdue' ? (
                  <AlertCircle size={12} />
                ) : (
                  <Calendar size={12} />
                )}
                <span>{formatDueDate(task.dueDate)}</span>
                {dueStatus === 'overdue' && (
                  <span className="text-[10px] font-semibold">Overdue</span>
                )}
              </>
            )}
          </div>

          {/* Assignees */}
          {task.assignees.length > 0 && <AssigneeStack assignees={task.assignees} />}
        </div>
      </div>
    </div>
  );
}
