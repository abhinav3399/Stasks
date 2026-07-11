'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Filter,
  FileText,
  Circle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { ChecklistCard } from '@/components/checklist/ChecklistCard';
import { Modal } from '@/components/ui/Modal';
import { api } from '@/lib/api';

type ChecklistItem = {
  id: string;
  taskText: string;
  isCompleted: boolean;
  priority: 'Low' | 'Medium' | 'High';
  completedAt?: string | null;
  completedBy?: string | null;
  position: number;
};

type Checklist = {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  items: ChecklistItem[];
  assignees?: { initials: string; name: string }[];
  createdById: string;
};

const tabOptions = [
  { label: 'My Checklists', key: 'my' },
  { label: 'Team Checklists', key: 'team' },
  { label: 'Global Templates', key: 'templates' },
  { label: 'Archived', key: 'archived' },
] as const;

type TabKey = (typeof tabOptions)[number]['key'];

async function apiGet<T>(url: string): Promise<T> {
  try {
    return await api.get<T>(url);
  } catch {
    return [] as unknown as T;
  }
}

export default function ChecklistPage() {
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('my');
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const fetchChecklists = useCallback(async () => {
    try {
      const data = await apiGet<Checklist[]>('/checklists');
      if (Array.isArray(data) && data.length > 0) {
        setChecklists(data);
      } else {
        setChecklists([]);
      }
    } catch {
      setChecklists([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchChecklists(); }, [fetchChecklists]);

  const currentUserId = 'user-1';

  const filtered = checklists.filter((cl) => {
    if (activeTab === 'my') return cl.createdById === currentUserId && cl.status === 'Active';
    if (activeTab === 'team') return cl.createdById !== currentUserId && cl.status === 'Active';
    if (activeTab === 'templates') return cl.status === 'Template';
    if (activeTab === 'archived') return cl.status === 'Archived';
    return false;
  });

  const handleToggleItem = useCallback(async (checklistId: string, itemId: string, completed: boolean) => {
    setChecklists((prev) =>
      prev.map((cl) =>
        cl.id === checklistId
          ? { ...cl, items: cl.items.map((i) => (i.id === itemId ? { ...i, isCompleted: completed, completedAt: completed ? new Date().toISOString() : null, completedBy: completed ? 'You' : null } : i)) }
          : cl
      )
    );
    try {
      await api.put(`/checklists/${checklistId}/items/${itemId}`, { isCompleted: completed });
    } catch { /* local only */ }
  }, []);

  const handleDeleteItem = useCallback(async (checklistId: string, itemId: string) => {
    setChecklists((prev) => prev.map((cl) => (cl.id === checklistId ? { ...cl, items: cl.items.filter((i) => i.id !== itemId) } : cl)));
    try {
      await api.delete(`/checklists/${checklistId}/items/${itemId}`);
    } catch { /* local only */ }
  }, []);

  const handleAddItem = useCallback(async (checklistId: string, text: string) => {
    const maxPos = Math.max(0, ...(checklists.find((c) => c.id === checklistId)?.items.map((i) => i.position) || [0]));
    const newItem = { id: `ci-${Date.now()}`, taskText: text, isCompleted: false, priority: 'Medium' as const, position: maxPos + 1 };
    setChecklists((prev) => prev.map((cl) => (cl.id === checklistId ? { ...cl, items: [...cl.items, newItem] } : cl)));
    try {
      await api.post(`/checklists/${checklistId}/items`, { taskText: text, position: maxPos + 1 });
    } catch { /* local only */ }
  }, [checklists]);

  const handleCreate = useCallback(async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const created = await api.post<Checklist>('/checklists', { title: newTitle.trim(), description: '' });
      setChecklists((prev) => [{ ...created, items: [] }, ...prev]);
      setNewTitle('');
      setCreateOpen(false);
    } catch {
      // Fallback: local creation
      const local: Checklist = { id: `cl-${Date.now()}`, title: newTitle.trim(), description: '', status: 'Active', createdById: currentUserId, assignees: [], items: [] };
      setChecklists((prev) => [local, ...prev]);
      setNewTitle('');
      setCreateOpen(false);
    }
    setCreating(false);
  }, [newTitle, currentUserId]);

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Checklist">
        <div className="space-y-3">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Checklist title..."
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <input
            type="text"
            placeholder="Description (optional)"
            className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400"
          />
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setCreateOpen(false)} className="text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg px-3 py-1.5 transition-colors">Cancel</button>
            <button
              onClick={handleCreate}
              disabled={creating || !newTitle.trim()}
              className="text-xs font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-green-400 rounded-lg px-4 py-1.5 transition-colors flex items-center gap-1"
            >
              {creating ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
              Create
            </button>
          </div>
        </div>
      </Modal>

      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1200px] mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-gray-900">Checklists</h1>
                <span className="flex items-center gap-1 text-[10px] text-green-600 font-medium">
                  <Circle size={6} className="fill-green-500" />
                  {checklists.length > 0 ? 'Connected' : 'Ready'}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {checklists.reduce((s, cl) => s + cl.items.filter((i) => i.isCompleted).length, 0)} of{' '}
                {checklists.reduce((s, cl) => s + cl.items.length, 0)} items completed across{' '}
                {checklists.filter((c) => c.status === 'Active').length} active checklists
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 text-xs text-gray-600 bg-white border border-gray-200/80 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors font-medium">
                <Filter size={13} />
                Filter
              </button>
              <button className="flex items-center gap-1.5 text-xs text-gray-600 bg-white border border-gray-200/80 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors font-medium">
                <FileText size={13} />
                Manage Templates
              </button>
              <button
                onClick={() => setCreateOpen(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 transition-colors rounded-lg px-4 py-1.5 shadow-sm"
              >
                <Plus size={14} />
                Create Checklist
              </button>
            </div>
          </div>

          <div className="flex items-center gap-0.5 border-b border-gray-200">
            {tabOptions.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`text-xs px-3 py-2 border-b-2 transition-colors ${
                    isActive ? 'text-gray-900 font-semibold border-green-500' : 'text-gray-400 border-transparent hover:text-gray-600'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={20} className="animate-spin text-gray-400" />
            </div>
          ) : error ? (
            <div className="text-center py-16 text-sm text-red-500">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <CheckCircle2 size={32} className="text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400 font-medium">No checklists here yet</p>
              <p className="text-xs text-gray-400 mt-1">Create one to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((cl) => (
                <ChecklistCard
                  key={cl.id}
                  id={cl.id}
                  title={cl.title}
                  description={cl.description}
                  items={cl.items}
                  assignees={cl.assignees}
                  onToggleItem={handleToggleItem}
                  onDeleteItem={handleDeleteItem}
                  onAddItem={handleAddItem}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
