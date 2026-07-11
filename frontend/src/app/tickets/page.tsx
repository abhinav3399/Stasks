'use client';

import { useEffect, useState } from 'react';
import { LifeBuoy, Plus, Search, MessageSquare, Clock, User, Loader2, AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { api } from '@/lib/api';

type TicketUser = { id: string; fullName: string; email: string; avatarUrl: string | null };

type Ticket = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  createdAt: string;
  creator: TicketUser;
  assignee: TicketUser | null;
};

const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const;
const STATUS_COLORS: Record<string, string> = {
  OPEN: 'bg-red-100 text-red-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  RESOLVED: 'bg-green-100 text-green-700',
  CLOSED: 'bg-gray-100 text-gray-500',
};
const PRIORITY_COLORS: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-600',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  URGENT: 'bg-red-100 text-red-700',
};

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState('MEDIUM');
  const [creating, setCreating] = useState(false);

  const fetchTickets = async () => {
    try {
      const data = await api.get<Ticket[]>('/tickets');
      setTickets(data);
    } catch (e: any) {
      setError(e.message);
    }
    setLoading(false);
  };

  useEffect(() => { fetchTickets(); }, []);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      await api.post('/tickets', { title: newTitle.trim(), description: newDesc.trim() || undefined, priority: newPriority });
      setNewTitle('');
      setNewDesc('');
      setNewPriority('MEDIUM');
      setShowCreate(false);
      setLoading(true);
      await fetchTickets();
    } catch (e: any) {
      setError(e.message);
    }
    setCreating(false);
  };

  const handleStatusChange = async (ticketId: string, status: string) => {
    try {
      await api.put(`/tickets/${ticketId}`, { status });
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t)));
    } catch (e: any) {
      setError(e.message);
    }
  };

  const filtered = tickets.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.creator.fullName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />
      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1400px] mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
                <LifeBuoy size={16} className="text-orange-500" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Help Tickets</h1>
                <p className="text-xs text-gray-400 mt-0.5">{tickets.length} total tickets</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-56">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tickets..."
                  className="w-full h-8 pl-8 pr-3 bg-white border border-gray-200/80 rounded-lg text-[11px] outline-none focus:border-orange-400 transition-colors"
                />
              </div>
              <button
                onClick={() => setShowCreate(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg px-4 py-1.5 shadow-sm transition-colors"
              >
                <Plus size={14} />
                New Ticket
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          {/* Create modal */}
          {showCreate && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => setShowCreate(false)}>
              <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-5" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-sm font-bold text-gray-900 mb-4">Create Ticket</h2>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ticket title *"
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400"
                    autoFocus
                  />
                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Description (optional)"
                    rows={3}
                    className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400 resize-none"
                  />
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                  <div className="flex justify-end gap-2 pt-2">
                    <button onClick={() => setShowCreate(false)} className="text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg px-3 py-1.5 transition-colors">Cancel</button>
                    <button
                      onClick={handleCreate}
                      disabled={creating || !newTitle.trim()}
                      className="text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 rounded-lg px-4 py-1.5 transition-colors flex items-center gap-1"
                    >
                      {creating ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
                      Create
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={20} className="animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {STATUSES.map((status) => {
                const statusTickets = filtered.filter((t) => t.status === status);
                return (
                  <div key={status} className="bg-gray-50/80 rounded-xl border border-gray-200/70">
                    <div className="px-4 py-3 border-b border-gray-200/50">
                      <div className="flex items-center justify-between">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${status === 'OPEN' ? 'text-red-600' : status === 'IN_PROGRESS' ? 'text-amber-600' : status === 'RESOLVED' ? 'text-green-600' : 'text-gray-500'}`}>
                          {status.replace('_', ' ')}
                        </span>
                        <span className="text-xs font-bold text-gray-400">{statusTickets.length}</span>
                      </div>
                    </div>
                    <div className="p-2 space-y-2 max-h-[500px] overflow-y-auto">
                      {statusTickets.map((ticket) => (
                        <div key={ticket.id} className="bg-white rounded-lg border border-gray-200/70 p-3 shadow-sm hover:shadow transition-shadow">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-gray-900 leading-snug">{ticket.title}</p>
                            <ChevronRight size={12} className="text-gray-300 shrink-0 mt-0.5" />
                          </div>
                          {ticket.description && (
                            <p className="text-[10px] text-gray-500 mt-1 line-clamp-2">{ticket.description}</p>
                          )}
                          <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                            <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${PRIORITY_COLORS[ticket.priority]}`}>
                              {ticket.priority}
                            </span>
                            <div className="flex items-center gap-1 text-[9px] text-gray-400">
                              <User size={10} />
                              {ticket.creator.fullName.split(' ')[0]}
                            </div>
                            <div className="flex items-center gap-1 text-[9px] text-gray-400">
                              <Clock size={10} />
                              {new Date(ticket.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </div>
                          </div>
                          {/* Quick status change */}
                          <div className="mt-2 pt-2 border-t border-gray-100">
                            <select
                              value={ticket.status}
                              onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                              className="w-full text-[9px] border border-gray-200 rounded px-1.5 py-1 outline-none"
                            >
                              {STATUSES.map((s) => (
                                <option key={s} value={s}>{s.replace('_', ' ')}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                      {statusTickets.length === 0 && (
                        <div className="text-center py-6 text-[11px] text-gray-400">No tickets</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
