'use client';

import { useEffect, useState } from 'react';
import { Users, Search, Building2, Briefcase, Mail, Loader2, UserPlus, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { Skeleton } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';

type Employee = {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  createdAt: string;
  workspaceMemberships: { role: string; workspace: { id: string; name: string } }[];
};

type Workspace = {
  id: string;
  name: string;
  slug: string;
  owner?: { id: string; fullName: string; email: string; avatarUrl: string | null };
  _count?: { members: number; spaces: number };
};

type Tab = 'directory' | 'create';

export default function EmployeesPage() {
  const [tab, setTab] = useState<Tab>('directory');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [workspaceId, setWorkspaceId] = useState('');
  const [role, setRole] = useState('MEMBER');
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  useEffect(() => {
    async function fetch() {
      try {
        const [empData, wsData] = await Promise.all([
          api.get<Employee[]>('/users/all'),
          api.get<Workspace[]>('/workspaces'),
        ]);
        setEmployees(empData);
        setWorkspaces(wsData);
        if (wsData.length > 0) setWorkspaceId(wsData[0].id);
      } catch (e: any) {
        setError(e.message);
      }
      setLoading(false);
    }
    fetch();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError('');
    setCreateSuccess('');
    setCreating(true);
    try {
      const created = await api.post<Employee>('/users', { fullName, email, password, workspaceId, role });
      setCreateSuccess(`Employee "${created.fullName}" created successfully!`);
      setFullName('');
      setEmail('');
      setPassword('');
      setRole('MEMBER');
      setEmployees((prev) => [...prev, created]);
    } catch (e: any) {
      setCreateError(e.message);
    }
    setCreating(false);
  }

  function resetCreateForm() {
    setFullName('');
    setEmail('');
    setPassword('');
    setRole('MEMBER');
    setCreateError('');
    setCreateSuccess('');
  }

  const filtered = employees.filter((e) =>
    e.fullName.toLowerCase().includes(search.toLowerCase()) ||
    e.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />
      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1200px] mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <Users size={16} className="text-blue-500" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Employees</h1>
                <p className="text-xs text-gray-400 mt-0.5">{employees.length} team members</p>
              </div>
            </div>
          </div>

          <div className="flex items-center border-b border-gray-200 gap-0">
            <button
              onClick={() => { setTab('directory'); resetCreateForm(); }}
              className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                tab === 'directory'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Users size={14} />
                Directory
              </div>
            </button>
            <button
              onClick={() => setTab('create')}
              className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                tab === 'create'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <UserPlus size={14} />
                Create Employee
              </div>
            </button>
          </div>

          {tab === 'directory' && (
            <>
              <div className="flex items-center justify-end">
                <div className="relative w-64">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full h-9 pl-9 pr-3 bg-white border border-gray-200/80 rounded-lg text-xs outline-none focus:border-blue-400 transition-colors placeholder:text-gray-400"
                  />
                </div>
              </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-5 space-y-3">
                  <div className="flex items-center gap-3.5">
                    <Skeleton className="w-11 h-11 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                  <Skeleton className="h-px w-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-8 text-center">
              <AlertCircle size={24} className="text-red-300 mx-auto mb-2" />
              <p className="text-sm text-red-500 mb-3">{error}</p>
              <button onClick={() => window.location.reload()} className="text-xs font-medium text-emerald-600 hover:text-emerald-700 transition-colors">
                Try again
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((emp) => (
                    <div key={emp.id} className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-5 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                          {emp.fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{emp.fullName}</p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Mail size={11} className="text-gray-400 shrink-0" />
                            <span className="text-[11px] text-gray-500 truncate">{emp.email}</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5">
                        {emp.workspaceMemberships.map((wm, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <Building2 size={12} className="text-gray-400 shrink-0" />
                            <span className="text-[11px] text-gray-600">{wm.workspace.name}</span>
                            <span className="text-[9px] font-medium uppercase text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">
                              {wm.role}
                            </span>
                          </div>
                        ))}
                        <div className="flex items-center gap-2">
                          <Briefcase size={12} className="text-gray-400 shrink-0" />
                          <span className="text-[11px] text-gray-500">Joined {new Date(emp.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filtered.length === 0 && (
                    <div className="col-span-full text-center py-16 text-sm text-gray-400">
                      No employees match your search
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {tab === 'create' && (
            <div className="bg-white rounded-xl border border-gray-200/70 shadow-sm p-6 max-w-lg">
              <h2 className="text-sm font-semibold text-gray-900 mb-1">Add New Employee</h2>
              <p className="text-xs text-gray-400 mb-5">Create a new user and assign them to a workspace.</p>

              {createSuccess && (
                <div className="mb-4 flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                  <CheckCircle size={14} />
                  {createSuccess}
                </div>
              )}

              {createError && (
                <div className="mb-4 flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  <AlertCircle size={14} />
                  {createError}
                </div>
              )}

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jane Smith"
                    className="w-full h-9 px-3 bg-white border border-gray-200/80 rounded-lg text-xs outline-none focus:border-blue-400 transition-colors placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. jane@company.com"
                    className="w-full h-9 px-3 bg-white border border-gray-200/80 rounded-lg text-xs outline-none focus:border-blue-400 transition-colors placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      className="w-full h-9 pl-3 pr-9 bg-white border border-gray-200/80 rounded-lg text-xs outline-none focus:border-blue-400 transition-colors placeholder:text-gray-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Workspace</label>
                  <select
                    required
                    value={workspaceId}
                    onChange={(e) => setWorkspaceId(e.target.value)}
                    className="w-full h-9 px-3 bg-white border border-gray-200/80 rounded-lg text-xs outline-none focus:border-blue-400 transition-colors"
                  >
                    <option value="" disabled>Select workspace</option>
                    {workspaces.map((ws) => (
                      <option key={ws.id} value={ws.id}>{ws.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full h-9 px-3 bg-white border border-gray-200/80 rounded-lg text-xs outline-none focus:border-blue-400 transition-colors"
                  >
                    <option value="MEMBER">Member</option>
                    <option value="ADMIN">Admin</option>
                    <option value="OWNER">Owner</option>
                  </select>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex items-center gap-1.5 h-9 px-4 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white text-xs font-medium rounded-lg transition-colors"
                  >
                    {creating ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                    {creating ? 'Creating...' : 'Create Employee'}
                  </button>
                  <button
                    type="button"
                    onClick={resetCreateForm}
                    className="h-9 px-4 border border-gray-200/80 text-gray-500 hover:text-gray-700 text-xs font-medium rounded-lg transition-colors"
                  >
                    Clear
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
