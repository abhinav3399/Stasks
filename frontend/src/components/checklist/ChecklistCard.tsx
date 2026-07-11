'use client';

import { useState, useCallback } from 'react';
import { ChevronDown, ChevronRight, Plus, Loader2 } from 'lucide-react';
import { ProgressBar } from './ProgressBar';
import { ChecklistItemRow } from './ChecklistItemRow';

type ChecklistItem = {
  id: string;
  taskText: string;
  isCompleted: boolean;
  priority: 'Low' | 'Medium' | 'High';
  completedAt?: string | null;
  completedBy?: string | null;
  position: number;
};

type ChecklistCardProps = {
  id: string;
  title: string;
  description?: string | null;
  items: ChecklistItem[];
  assignees?: { initials: string; name: string }[];
  onToggleItem: (checklistId: string, itemId: string, completed: boolean) => Promise<void>;
  onDeleteItem: (checklistId: string, itemId: string) => Promise<void>;
  onAddItem: (checklistId: string, text: string) => Promise<void>;
};

export function ChecklistCard({
  id,
  title,
  description,
  items,
  assignees = [],
  onToggleItem,
  onDeleteItem,
  onAddItem,
}: ChecklistCardProps) {
  const [expanded, setExpanded] = useState(true);
  const [newItemText, setNewItemText] = useState('');
  const [adding, setAdding] = useState(false);

  const completedCount = items.filter((i) => i.isCompleted).length;

  const handleToggle = useCallback(async (itemId: string, completed: boolean) => {
    await onToggleItem(id, itemId, completed);
  }, [id, onToggleItem]);

  const handleDelete = useCallback(async (itemId: string) => {
    await onDeleteItem(id, itemId);
  }, [id, onDeleteItem]);

  const handleAdd = useCallback(async () => {
    if (!newItemText.trim()) return;
    setAdding(true);
    try {
      await onAddItem(id, newItemText.trim());
      setNewItemText('');
    } finally {
      setAdding(false);
    }
  }, [id, newItemText, onAddItem]);

  return (
    <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
      >
        {expanded ? <ChevronDown size={15} className="text-gray-400 shrink-0" /> : <ChevronRight size={15} className="text-gray-400 shrink-0" />}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-gray-900 truncate">{title}</h3>
            <ProgressBar completed={completedCount} total={items.length} />
          </div>
          {description && <p className="text-[11px] text-gray-400 mt-0.5 truncate">{description}</p>}
        </div>
        {assignees.length > 0 && (
          <div className="flex items-center -space-x-1.5 shrink-0">
            {assignees.slice(0, 4).map((a, i) => (
              <div
                key={i}
                className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-[9px] font-semibold ring-2 ring-white"
                title={a.name}
              >
                {a.initials}
              </div>
            ))}
          </div>
        )}
      </button>

      {/* Expanded body */}
      {expanded && (
        <div className="border-t border-gray-100 px-3 pb-3">
          {/* Quick add */}
          <div className="flex items-center gap-2 px-3 py-2.5">
            <Plus size={13} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAdd(); } }}
              placeholder="+ Add new item to this checklist... (Press Enter to save)"
              className="flex-1 text-xs bg-transparent outline-none placeholder:text-gray-400"
              disabled={adding}
            />
            {adding && <Loader2 size={13} className="animate-spin text-gray-400" />}
          </div>

          {/* Items */}
          {items.length === 0 && !newItemText && (
            <p className="text-[11px] text-gray-400 text-center py-4">No items yet. Add one above.</p>
          )}
          <div className="space-y-0.5">
            {[...items]
              .sort((a, b) => a.position - b.position)
              .map((item) => (
                <ChecklistItemRow
                  key={item.id}
                  {...item}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                />
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
