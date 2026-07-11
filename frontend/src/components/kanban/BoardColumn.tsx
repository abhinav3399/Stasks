'use client';

import { Plus, Ellipsis } from 'lucide-react';
import { TaskCard } from './TaskCard';

type Column = {
  id: string;
  title: string;
  count: number;
  color: string;
  tasks: {
    title: string;
    priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    date: string;
    tags: { label: string; variant?: 'default' | 'yellow' | 'red' }[];
    assignee: string;
  }[];
};

type BoardColumnProps = {
  column: Column;
};

export function BoardColumn({ column }: BoardColumnProps) {
  return (
    <div className="flex-shrink-0 w-[260px] flex flex-col">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${column.color}`} />
          <h3 className="text-xs font-semibold text-gray-700">{column.title}</h3>
          <span className="text-[11px] font-medium text-gray-400 bg-gray-100 rounded-md px-1.5 py-0.5">
            {column.count}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors">
            <Ellipsis size={14} />
          </button>
          <button className="p-1 hover:bg-gray-100 rounded text-gray-400 transition-colors">
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="space-y-2 flex-1">
        {column.tasks.map((task, i) => (
          <TaskCard key={i} {...task} />
        ))}
      </div>

      <button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 py-2 mt-1 transition-colors">
        <Plus size={14} />
        Add Task
      </button>
    </div>
  );
}
