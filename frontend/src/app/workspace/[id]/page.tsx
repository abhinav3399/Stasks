'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';

type Member = {
  user: { id: string; fullName: string; email: string; avatarUrl?: string | null };
  role: string;
};

type Tag = {
  id: string;
  name: string;
  color?: string | null;
};

type Task = {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate?: string | null;
  assignees: { user: { id: string; fullName: string } }[];
};

type List = {
  id: string;
  name: string;
  tasks: Task[];
};

type Folder = {
  id: string;
  name: string;
  lists: List[];
};

type Space = {
  id: string;
  name: string;
  folders: Folder[];
};

type Workspace = {
  id: string;
  name: string;
  owner: { id: string; fullName: string; email: string };
  members: Member[];
  spaces: Space[];
  tags: Tag[];
};

const statusColors: Record<string, string> = {
  BACKLOG: 'bg-gray-100 text-gray-700',
  TODO: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-700',
  REVIEW: 'bg-purple-100 text-purple-700',
  DONE: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const priorityColors: Record<string, string> = {
  NONE: 'text-gray-400',
  LOW: 'text-blue-500',
  MEDIUM: 'text-yellow-500',
  HIGH: 'text-orange-500',
  URGENT: 'text-red-500',
};

export default function WorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'board' | 'members' | 'settings'>('board');
  const [showNewSpace, setShowNewSpace] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [showNewFolder, setShowNewFolder] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [showNewList, setShowNewList] = useState<string | null>(null);
  const [newListName, setNewListName] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && params.id) {
      api.get<Workspace>(`/workspaces/${params.id}`)
        .then(setWorkspace)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user, params.id]);

  async function createSpace() {
    if (!newSpaceName.trim()) return;
    const space = await api.post<Space>('/spaces', { name: newSpaceName, workspaceId: params.id });
    setWorkspace((prev) => prev ? { ...prev, spaces: [...prev.spaces, space] } : prev);
    setNewSpaceName('');
    setShowNewSpace(false);
  }

  async function createFolder(spaceId: string) {
    if (!newFolderName.trim()) return;
    const folder = await api.post<Folder>('/folders', { name: newFolderName, spaceId });
    setWorkspace((prev) => prev ? {
      ...prev,
      spaces: prev.spaces.map((s) =>
        s.id === spaceId ? { ...s, folders: [...s.folders, folder] } : s
      ),
    } : prev);
    setNewFolderName('');
    setShowNewFolder(null);
  }

  async function createList(folderId: string) {
    if (!newListName.trim()) return;
    const list = await api.post<List>('/lists', { name: newListName, folderId });
    setWorkspace((prev) => prev ? {
      ...prev,
      spaces: prev.spaces.map((s) => ({
        ...s,
        folders: s.folders.map((f) =>
          f.id === folderId ? { ...f, lists: [...f.lists, list] } : f
        ),
      })),
    } : prev);
    setNewListName('');
    setShowNewList(null);
  }

  if (authLoading || loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  if (!workspace) return <div className="flex items-center justify-center min-h-screen">Workspace not found</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm text-blue-600 hover:text-blue-500">&larr; Dashboard</Link>
            <h1 className="text-xl font-bold text-gray-900">{workspace.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            <nav className="flex gap-1">
              <button onClick={() => setActiveTab('board')} className={`px-3 py-1.5 text-sm rounded-md ${activeTab === 'board' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>Board</button>
              <button onClick={() => setActiveTab('members')} className={`px-3 py-1.5 text-sm rounded-md ${activeTab === 'members' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>Members</button>
            </nav>
            <span className="text-sm text-gray-500">{user?.fullName}</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'board' && (
          <div className="space-y-8">
            {workspace.spaces.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-500 mb-4">No spaces yet</p>
                <Button onClick={() => setShowNewSpace(true)}>Create space</Button>
              </div>
            ) : (
              workspace.spaces.map((space) => (
                <div key={space.id} className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">{space.name}</h2>
                    <Button size="sm" variant="outline" onClick={() => { setShowNewFolder(space.id); setShowNewSpace(false); }}>
                      + Folder
                    </Button>
                  </div>

                  {showNewSpace && (
                    <div className="mb-4 flex gap-2">
                      <input type="text" value={newSpaceName} onChange={(e) => setNewSpaceName(e.target.value)}
                        placeholder="Space name" className="flex-1 rounded border border-gray-300 px-3 py-1.5 text-sm"
                        onKeyDown={(e) => e.key === 'Enter' && createSpace()} autoFocus />
                      <Button size="sm" onClick={createSpace}>Add</Button>
                      <Button size="sm" variant="outline" onClick={() => setShowNewSpace(false)}>Cancel</Button>
                    </div>
                  )}

                  {showNewFolder === space.id && (
                    <div className="mb-4 flex gap-2">
                      <input type="text" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)}
                        placeholder="Folder name" className="flex-1 rounded border border-gray-300 px-3 py-1.5 text-sm"
                        onKeyDown={(e) => e.key === 'Enter' && createFolder(space.id)} autoFocus />
                      <Button size="sm" onClick={() => createFolder(space.id)}>Add</Button>
                      <Button size="sm" variant="outline" onClick={() => setShowNewFolder(null)}>Cancel</Button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {space.folders.length === 0 ? (
                      <p className="text-sm text-gray-400 py-2">No folders yet</p>
                    ) : (
                      space.folders.map((folder) => (
                        <div key={folder.id} className="border border-gray-100 rounded-md p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-medium text-gray-800">{folder.name}</h3>
                            <Button size="sm" variant="outline" onClick={() => { setShowNewList(folder.id); setShowNewFolder(null); }}>
                              + List
                            </Button>
                          </div>

                          {showNewList === folder.id && (
                            <div className="mb-3 flex gap-2">
                              <input type="text" value={newListName} onChange={(e) => setNewListName(e.target.value)}
                                placeholder="List name" className="flex-1 rounded border border-gray-300 px-3 py-1.5 text-sm"
                                onKeyDown={(e) => e.key === 'Enter' && createList(folder.id)} autoFocus />
                              <Button size="sm" onClick={() => createList(folder.id)}>Add</Button>
                              <Button size="sm" variant="outline" onClick={() => setShowNewList(null)}>Cancel</Button>
                            </div>
                          )}

                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {folder.lists.map((list) => (
                              <div key={list.id} className="bg-gray-50 rounded p-3">
                                <h4 className="font-medium text-sm text-gray-700 mb-2">{list.name}</h4>
                                <div className="space-y-1.5">
                                  {list.tasks.slice(0, 5).map((task) => (
                                    <Link
                                      key={task.id}
                                      href={`/task/${task.id}`}
                                      className="block bg-white rounded px-2.5 py-2 text-xs border border-gray-200 hover:border-blue-300 transition-colors"
                                    >
                                      <div className="flex items-center gap-1 mb-1">
                                        <span className={`text-xs font-medium ${priorityColors[task.priority] || ''}`}>
                                          {task.priority !== 'NONE' && task.priority}
                                        </span>
                                      </div>
                                      <p className="text-gray-800 font-medium truncate">{task.title}</p>
                                      <div className="flex items-center gap-1 mt-1">
                                        <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${statusColors[task.status] || ''}`}>
                                          {task.status.replace('_', ' ')}
                                        </span>
                                        {task.assignees.length > 0 && (
                                          <span className="text-gray-400 text-[10px]">{task.assignees.length} assignee{task.assignees.length !== 1 && 's'}</span>
                                        )}
                                      </div>
                                    </Link>
                                  ))}
                                  {list.tasks.length > 5 && (
                                    <p className="text-xs text-gray-400 text-center">+{list.tasks.length - 5} more</p>
                                  )}
                                  {list.tasks.length === 0 && (
                                    <p className="text-xs text-gray-400 text-center py-2">No tasks</p>
                                  )}
                                  <Link
                                    href={`/task/new?listId=${list.id}`}
                                    className="block text-xs text-blue-600 hover:text-blue-500 text-center py-1"
                                  >
                                    + Add task
                                  </Link>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}

            {workspace.spaces.length > 0 && (
              <div className="text-center">
                <Button variant="outline" onClick={() => { setShowNewSpace(true); setShowNewFolder(null); }}>+ Add space</Button>
              </div>
            )}

            {showNewSpace && workspace.spaces.length > 0 && (
              <div className="max-w-sm mx-auto flex gap-2">
                <input type="text" value={newSpaceName} onChange={(e) => setNewSpaceName(e.target.value)}
                  placeholder="Space name" className="flex-1 rounded border border-gray-300 px-3 py-1.5 text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && createSpace()} autoFocus />
                <Button size="sm" onClick={createSpace}>Add</Button>
                <Button size="sm" variant="outline" onClick={() => setShowNewSpace(false)}>Cancel</Button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'members' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Members ({workspace.members.length})</h2>
            <div className="space-y-3">
              {workspace.members.map((m) => (
                <div key={m.user.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-medium text-blue-700">
                      {m.user.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{m.user.fullName}{m.user.id === workspace.owner.id && ' (Owner)'}</p>
                      <p className="text-xs text-gray-500">{m.user.email}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    m.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                    m.role === 'MEMBER' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
