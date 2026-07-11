'use client';

import { useEffect, useState } from 'react';
import {
  Plus,
  X,
  Text,
  Hash,
  List,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import { api } from '@/lib/api';

type CustomFieldDef = {
  id: string;
  name: string;
  type: string;
};

type TaskAssignee = {
  user: { id: string; fullName: string; email: string; avatarUrl: string | null };
};

type TaskTag = {
  tag: { id: string; name: string; color: string | null };
};

type CustomFieldVal = {
  id: string;
  fieldId: string;
  value: string;
};

type TaskRow = {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  assignees: TaskAssignee[];
  tags: TaskTag[];
  customFieldValues: CustomFieldVal[];
};

type ListViewData = {
  tasks: TaskRow[];
  customFields: CustomFieldDef[];
};

const defaultColumns = [
  { key: 'title', label: 'Title', width: 'minmax(180px, 2fr)' },
  { key: 'status', label: 'Status', width: '100px' },
  { key: 'priority', label: 'Priority', width: '90px' },
  { key: 'assignee', label: 'Assignee', width: '120px' },
  { key: 'dueDate', label: 'Due Date', width: '100px' },
];

const typeIcon: Record<string, typeof Text> = {
  TEXT: Text,
  NUMBER: Hash,
  DROPDOWN: List,
  DATE: Calendar,
};

const statusColors: Record<string, string> = {
  TODO: 'bg-gray-100 text-gray-600',
  IN_PROGRESS: 'bg-blue-50 text-blue-700',
  REVIEW: 'bg-violet-50 text-violet-700',
  DONE: 'bg-green-50 text-green-700',
};

const priorityColors: Record<string, string> = {
  NONE: 'text-gray-300',
  LOW: 'text-gray-500',
  MEDIUM: 'text-amber-600',
  HIGH: 'text-orange-600',
  URGENT: 'text-red-600',
};

export function ListView({ listId }: { listId: string | null }) {
  const [data, setData] = useState<ListViewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [columnOpen, setColumnOpen] = useState(false);
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState('TEXT');
  const [editingCell, setEditingCell] = useState<{ taskId: string; fieldId: string } | null>(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    if (!listId) return;
    setLoading(true);
    setError('');
    api.get<ListViewData>(`/lists/${listId}/tasks`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [listId]);

  async function handleAddField() {
    if (!newFieldName.trim() || !listId) return;
    try {
      const field = await api.post<CustomFieldDef>(`/lists/${listId}/custom-fields`, {
        name: newFieldName.trim(),
        type: newFieldType,
      });
      setData((prev) => prev ? { ...prev, customFields: [...prev.customFields, field] } : prev);
      setNewFieldName('');
      setColumnOpen(false);
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleCellBlur(taskId: string, fieldId: string) {
    if (!editingCell) return;
    try {
      await api.post(`/tasks/${taskId}/custom-fields/${fieldId}`, { value: editValue });
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          tasks: prev.tasks.map((t) => {
            if (t.id !== taskId) return t;
            const vals = t.customFieldValues.filter((v) => v.fieldId !== fieldId);
            vals.push({ id: '', fieldId, value: editValue });
            return { ...t, customFieldValues: vals };
          }),
        };
      });
    } catch { /* ignore */ }
    setEditingCell(null);
  }

  function getFieldValue(task: TaskRow, fieldId: string): string {
    return task.customFieldValues.find((v) => v.fieldId === fieldId)?.value ?? '';
  }

  if (!listId) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-sm text-gray-400">Select a list from the sidebar to view tasks.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-5 h-5 border-2 border-gray-200 border-t-green-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-sm text-red-500">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const allColumns = [
    ...defaultColumns,
    ...data.customFields.map((f) => ({
      key: `cf_${f.id}`,
      label: f.name,
      width: '140px',
      fieldId: f.id,
      type: f.type,
    })),
  ];

  return (
    <div>
      {/* Add Column Modal */}
      {columnOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setColumnOpen(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-sm mx-4 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Add Column</h3>
              <button onClick={() => setColumnOpen(false)} className="p-1 hover:bg-gray-100 rounded-md text-gray-400 transition-colors">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-medium text-gray-500 mb-1 block">Field name</label>
                <input
                  type="text"
                  value={newFieldName}
                  onChange={(e) => setNewFieldName(e.target.value)}
                  placeholder="e.g. Story Points"
                  className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors text-slate-900 bg-white placeholder:text-slate-400"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-gray-500 mb-1 block">Type</label>
                <div className="relative">
                  <select
                    value={newFieldType}
                    onChange={(e) => setNewFieldType(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors text-slate-900 bg-white appearance-none"
                  >
                    <option value="TEXT">Text</option>
                    <option value="NUMBER">Number</option>
                    <option value="DROPDOWN">Dropdown</option>
                    <option value="DATE">Date</option>
                  </select>
                  <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button onClick={() => setColumnOpen(false)} className="text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg px-3 py-1.5 transition-colors">
                  Cancel
                </button>
                <button
                  onClick={handleAddField}
                  disabled={!newFieldName.trim()}
                  className="text-xs font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-green-400 rounded-lg px-4 py-1.5 transition-colors shadow-sm"
                >
                  Add column
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] bg-white">
        <div className="min-w-max">
          {/* Header */}
          <div className="flex border-b border-gray-100 bg-gray-50/50">
            {allColumns.map((col) => (
              <div
                key={col.key}
                className="flex items-center gap-1.5 px-3 py-2.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider"
                style={{ width: col.width, minWidth: col.width }}
              >
                {(col as any).fieldId && (
                  <span className="text-gray-300">
                    {(() => {
                      const Icon = typeIcon[(col as any).type as string] || Text;
                      return <Icon size={12} />;
                    })()}
                  </span>
                )}
                {col.label}
              </div>
            ))}
            {/* Add Column Button */}
            <button
              onClick={() => setColumnOpen(true)}
              className="flex items-center gap-1 px-3 py-2.5 text-[11px] text-gray-400 hover:text-green-600 transition-colors shrink-0"
            >
              <Plus size={12} />
              Add Column
            </button>
          </div>

          {/* Rows */}
          {data.tasks.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-gray-400 font-medium">No tasks yet</p>
              <p className="text-xs text-gray-300 mt-1">Create a task to get started.</p>
            </div>
          ) : (
            data.tasks.map((task) => (
              <div key={task.id} className="flex border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                {allColumns.map((col) => {
                  if (col.key === 'title') {
                    return (
                      <div
                        key={col.key}
                        className="flex items-center gap-2 px-3 py-2.5 text-xs text-gray-900 font-medium truncate"
                        style={{ width: col.width, minWidth: col.width }}
                      >
                        {task.title}
                      </div>
                    );
                  }
                  if (col.key === 'status') {
                    return (
                      <div key={col.key} className="flex items-center px-3 py-2.5" style={{ width: col.width, minWidth: col.width }}>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${statusColors[task.status] || 'bg-gray-50 text-gray-500'}`}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>
                    );
                  }
                  if (col.key === 'priority') {
                    return (
                      <div key={col.key} className="flex items-center px-3 py-2.5" style={{ width: col.width, minWidth: col.width }}>
                        <span className={`text-[10px] font-semibold ${priorityColors[task.priority] || 'text-gray-300'}`}>
                          {task.priority}
                        </span>
                      </div>
                    );
                  }
                  if (col.key === 'assignee') {
                    return (
                      <div key={col.key} className="flex items-center px-3 py-2.5" style={{ width: col.width, minWidth: col.width }}>
                        <span className="text-xs text-gray-500 truncate">
                          {task.assignees.map((a) => a.user.fullName).join(', ') || 'Unassigned'}
                        </span>
                      </div>
                    );
                  }
                  if (col.key === 'dueDate') {
                    return (
                      <div key={col.key} className="flex items-center px-3 py-2.5" style={{ width: col.width, minWidth: col.width }}>
                        <span className="text-xs text-gray-500">
                          {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}
                        </span>
                      </div>
                    );
                  }

                  // Custom field column
                  const fieldId = (col as any).fieldId as string;
                  const value = getFieldValue(task, fieldId);
                  const isEditing = editingCell?.taskId === task.id && editingCell?.fieldId === fieldId;

                  return (
                    <div
                      key={col.key}
                      className="flex items-center px-3 py-2.5 cursor-text"
                      style={{ width: col.width, minWidth: col.width }}
                      onClick={() => {
                        setEditingCell({ taskId: task.id, fieldId });
                        setEditValue(value);
                      }}
                    >
                      {isEditing ? (
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => handleCellBlur(task.id, fieldId)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCellBlur(task.id, fieldId);
                            if (e.key === 'Escape') setEditingCell(null);
                          }}
                          className="w-full text-xs border border-green-300 rounded px-1.5 py-0.5 outline-none focus:border-green-400 bg-white text-slate-900"
                          autoFocus
                        />
                      ) : (
                        <span className={`text-xs truncate ${value ? 'text-gray-700' : 'text-gray-300 italic'}`}>
                          {value || '—'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
