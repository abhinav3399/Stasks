'use client';

import { useState } from 'react';
import { GripVertical, Trash2, Check } from 'lucide-react';

type Priority = 'Low' | 'Medium' | 'High';

type ChecklistItemRowProps = {
  id: string;
  taskText: string;
  isCompleted: boolean;
  priority: Priority;
  completedAt?: string | null;
  completedBy?: string | null;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
};

const priorityStyles: Record<Priority, string> = {
  Low: 'bg-blue-50 text-blue-600',
  Medium: 'bg-sky-50 text-sky-600',
  High: 'bg-orange-50 text-orange-600',
};

export function ChecklistItemRow({
  id,
  taskText,
  isCompleted,
  priority,
  completedAt,
  completedBy,
  onToggle,
  onDelete,
}: ChecklistItemRowProps) {
  const [showMeta, setShowMeta] = useState(false);

  function formatTime(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
      ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  return (
    <div
      className="group flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
      onMouseEnter={() => setShowMeta(true)}
      onMouseLeave={() => setShowMeta(false)}
    >
      {/* Drag handle */}
      <div className="text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing transition-colors opacity-0 group-hover:opacity-100">
        <GripVertical size={14} />
      </div>

      {/* Checkbox */}
      <button
        onClick={() => onToggle(id, !isCompleted)}
        className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
          isCompleted
            ? 'bg-green-500 border-green-500 text-white scale-105'
            : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        {isCompleted && <Check size={10} strokeWidth={3} />}
      </button>

      {/* Text */}
      <span
        className={`flex-1 text-xs transition-colors ${
          isCompleted ? 'line-through text-gray-400' : 'text-gray-800'
        }`}
      >
        {taskText}
      </span>

      {/* Priority badge */}
      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${priorityStyles[priority]} opacity-70`}>
        {priority}
      </span>

      {/* Meta tooltip */}
      {isCompleted && showMeta && completedAt && (
        <span className="text-[10px] text-gray-400 bg-white border border-gray-200 rounded px-1.5 py-0.5 shadow-sm whitespace-nowrap">
          {completedBy ? `Completed by ${completedBy} ` : ''}{formatTime(completedAt)}
        </span>
      )}

      {/* Delete */}
      <button
        onClick={() => onDelete(id)}
        className="p-1 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}
