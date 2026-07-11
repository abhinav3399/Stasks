'use client';

import { Calendar } from 'lucide-react';

type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';

const priorityStyles: Record<Priority, string> = {
  Low: 'bg-blue-50 text-blue-600 border-blue-200/50',
  Medium: 'bg-sky-50 text-sky-600 border-sky-200/50',
  High: 'bg-orange-50 text-orange-600 border-orange-200/50',
  Urgent: 'bg-red-50 text-red-600 border-red-200/50',
};

type Tag = { label: string; variant?: 'default' | 'yellow' | 'red' };

type TaskCardProps = {
  title: string;
  priority: Priority;
  date: string;
  tags: Tag[];
  assignee: string;
};

export function TaskCard({ title, priority, date, tags, assignee }: TaskCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-3 space-y-2.5 hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:border-gray-300/70 transition-all cursor-pointer group">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-gray-900 leading-snug flex-1">{title}</p>
        <span
          className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0 ${priorityStyles[priority]}`}
        >
          {priority}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => {
          const variantStyles = {
            default: 'bg-gray-100 text-gray-500',
            yellow: 'bg-yellow-50 text-yellow-700 border border-yellow-200/50',
            red: 'bg-red-50 text-red-600 border border-red-200/50',
          };
          return (
            <span
              key={tag.label}
              className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${variantStyles[tag.variant ?? 'default']}`}
            >
              {tag.label}
            </span>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-gray-400">
          <Calendar size={11} />
          <span className="text-[10px]">{date}</span>
        </div>
        <div
          className="w-5 h-5 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-[8px] font-semibold ring-2 ring-white shadow-sm"
          title={assignee}
        >
          {assignee.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
        </div>
      </div>
    </div>
  );
}
