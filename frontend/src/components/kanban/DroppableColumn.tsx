'use client';

import { useDroppable } from '@dnd-kit/core';
import { Plus, Ellipsis } from 'lucide-react';
import { KanbanCard } from './KanbanCard';
import { type AppTask, type TaskColumn } from '@/store/appStore';

type DroppableColumnProps = {
  id: TaskColumn;
  title: string;
  count: number;
  color: string;
  tasks: AppTask[];
  onAddTask?: () => void;
  onTaskClick?: (taskId: string) => void;
};

const FIELD_COLOR_MAP: Record<string, string> = {
  Urgent: 'red',
  High: 'orange',
  Medium: 'amber',
  Low: 'gray',
};

const ID_HASH = ['ST-101', 'ST-102', 'ST-103', 'ST-104', 'ST-105', 'ST-106', 'ST-107', 'ST-108', 'ST-109', 'ST-110'];

function toKanbanCardData(task: AppTask) {
  const index = ID_HASH.indexOf(`ST-${task.id.slice(-3)}`);
  return {
    id: task.id,
    taskKey: `ST-${task.id.slice(-3).toUpperCase()}`,
    title: task.title,
    description: task.description,
    dueDate: task.dueDate,
    customFields: task.tags.map((t) => ({
      label: t.label,
      color: t.variant === 'red' ? 'red' : t.variant === 'yellow' ? 'amber' : 'gray',
    })),
    subtasks: { completed: Math.max(0, index >= 0 ? (index * 3) % 5 : 0), total: 5 },
    trackedTime: index >= 0 && index % 3 === 0 ? `${(index * 7) % 12 + 1}h ${(index * 13) % 60}m` : '',
    assignees: [{ id: task.assignee, name: task.assigneeName || task.assignee }],
  };
}

export function DroppableColumn({ id, title, count, color, tasks, onAddTask, onTaskClick }: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div className="flex-shrink-0 w-[280px] flex flex-col">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${color}`} />
          <h3 className="text-xs font-semibold text-gray-700">{title}</h3>
          <span className="text-[11px] font-medium text-gray-400 bg-gray-100 rounded-md px-1.5 py-0.5">
            {count}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors">
            <Ellipsis size={14} />
          </button>
          <button onClick={onAddTask} className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors">
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`space-y-2.5 flex-1 min-h-[120px] transition-all rounded-lg p-1 -mx-1 ${isOver ? 'bg-emerald-50 ring-2 ring-emerald-300 border-2 border-dashed border-emerald-400 scale-[1.02]' : ''}`}
      >
        {tasks.map((task) => (
          <div key={task.id} onClick={() => onTaskClick?.(task.id)}>
            <KanbanCard task={toKanbanCardData(task)} />
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="flex items-center justify-center py-8 text-xs text-gray-400">
            Drop tasks here
          </div>
        )}
      </div>

      <button
        onClick={onAddTask}
        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 py-2 mt-1 transition-colors"
      >
        <Plus size={14} />
        Add Task
      </button>
    </div>
  );
}
