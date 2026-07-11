'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Sparkles, Bell, Globe, Moon, Sun, ChevronDown, LogOut, User, Settings, Clock, Square } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { api } from '@/lib/api';

export function TopNavBar() {
  const currentUser = useAppStore((s) => s.currentUser);
  const notifications = useAppStore((s) => s.notifications);
  const markAllAsRead = useAppStore((s) => s.markAllAsRead);
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [branchOpen, setBranchOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [activeTimer, setActiveTimer] = useState<{ taskId: string; taskTitle: string; startTime: string } | null>(null);
  const [timerElapsed, setTimerElapsed] = useState(0);
  const timerTickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [dark]);

  // Poll for active timer
  useEffect(() => {
    async function poll() {
      try {
        const data = await api.get<{ id: string; startTime: string; task: { id: string; title: string } } | null>('/timer/active');
        if (data) {
          setActiveTimer({ taskId: data.task.id, taskTitle: data.task.title, startTime: data.startTime });
          setTimerElapsed(Math.round((Date.now() - new Date(data.startTime).getTime()) / 1000));
        } else {
          setActiveTimer(null);
          setTimerElapsed(0);
        }
      } catch { /* server not reachable */ }
    }
    poll();
    const interval = setInterval(poll, 10000);
    return () => clearInterval(interval);
  }, []);

  // Tick every second when timer is active
  useEffect(() => {
    if (activeTimer) {
      timerTickRef.current = setInterval(() => {
        setTimerElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => { if (timerTickRef.current) clearInterval(timerTickRef.current); };
  }, [activeTimer]);

  function formatElapsed(sec: number) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  }

  async function handleStopTimer() {
    if (!activeTimer) return;
    try {
      await api.post(`/tasks/${activeTimer.taskId}/timer/stop`, {});
      setActiveTimer(null);
      setTimerElapsed(0);
    } catch { /* ignore */ }
  }

  function handleAction(label: string) {
    alert(`${label} triggered!`);
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-white border-b border-gray-200/80 flex items-center px-5 gap-5">
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-lg font-bold text-gray-900 tracking-tight">STasks</span>

        {/* Workspace dropdown */}
        <div className="relative">
          <button
            onClick={() => setWorkspaceOpen((o) => !o)}
            onBlur={() => setTimeout(() => setWorkspaceOpen(false), 150)}
            className="flex items-center gap-1 text-xs text-gray-600 bg-gray-100/70 rounded-md px-2.5 py-1.5 cursor-pointer hover:bg-gray-200/70 transition-colors"
          >
            Workspace <ChevronDown size={12} />
          </button>
          {workspaceOpen && (
            <div className="absolute top-full mt-1 left-0 w-44 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-50">
              <div className="px-3 py-1.5 text-xs text-gray-900 font-medium hover:bg-gray-50 cursor-pointer">Workspace</div>
              <div className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer">Labs</div>
              <div className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer">Pharmacy</div>
            </div>
          )}
        </div>

        {/* Branch dropdown */}
        <div className="relative">
          <button
            onClick={() => setBranchOpen((o) => !o)}
            onBlur={() => setTimeout(() => setBranchOpen(false), 150)}
            className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100/70 rounded-md px-2.5 py-1.5 cursor-pointer hover:bg-gray-200/70 transition-colors"
          >
            All branches <ChevronDown size={12} />
          </button>
          {branchOpen && (
            <div className="absolute top-full mt-1 left-0 w-44 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-50">
              <div className="px-3 py-1.5 text-xs text-gray-900 font-medium hover:bg-gray-50 cursor-pointer">All branches</div>
              <div className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer">Main Street</div>
              <div className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer">Downtown</div>
              <div className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer">Westside</div>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex justify-center">
        <div className="relative w-full max-w-lg">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search tasks, projects, and more..."
            className="w-full h-9 pl-9 pr-16 bg-gray-100/80 rounded-full text-xs border-none outline-none focus:ring-2 focus:ring-green-500/30 focus:bg-white transition-all placeholder:text-gray-400"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 bg-white border border-gray-200 rounded-md px-1.5 py-0.5 font-mono shadow-[0_1px_1px_rgba(0,0,0,0.04)]">
            ⌘K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors" title="AI Insights" onClick={() => handleAction('AI Insights')}>
          <Sparkles size={16} />
        </button>
        <div className="relative">
          <button
            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors relative"
            title="Notifications"
            onClick={() => setNotifOpen((o) => !o)}
            onBlur={() => setTimeout(() => setNotifOpen(false), 200)}
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[14px] h-3.5 flex items-center justify-center px-0.5">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute top-full mt-2 right-0 w-72 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-50">
              <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100">
                <span className="text-xs font-semibold text-gray-900">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={(e) => { e.stopPropagation(); markAllAsRead(); }}
                    className="text-[10px] text-green-600 hover:text-green-700 font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-3 py-4 text-center text-xs text-gray-400">No notifications</div>
                ) : (
                  notifications.slice(0, 10).map((n) => (
                    <div
                      key={n.id}
                      className={`flex items-start gap-2.5 px-3 py-2.5 hover:bg-gray-50 transition-colors ${!n.isRead ? 'bg-blue-50/40' : ''}`}
                    >
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        n.type === 'alert' ? 'bg-red-50' : n.type === 'success' ? 'bg-green-50' : 'bg-blue-50'
                      }`}>
                        <Bell size={11} className={
                          n.type === 'alert' ? 'text-red-500' : n.type === 'success' ? 'text-green-500' : 'text-blue-500'
                        } />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-900">{n.title}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-2">{n.description}</p>
                      </div>
                      {!n.isRead && <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-1.5" />}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Language dropdown */}
        <div className="relative">
          <button
            onClick={() => setLangOpen((o) => !o)}
            onBlur={() => setTimeout(() => setLangOpen(false), 150)}
            className="flex items-center gap-1 text-xs text-gray-600 bg-gray-100/70 rounded-md px-2 py-1 cursor-pointer hover:bg-gray-200/70 transition-colors"
          >
            <Globe size={12} /> English <ChevronDown size={12} />
          </button>
          {langOpen && (
            <div className="absolute top-full mt-1 right-0 w-36 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-50">
              <div className="px-3 py-1.5 text-xs text-gray-900 font-medium hover:bg-gray-50 cursor-pointer">English</div>
              <div className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer">Hindi</div>
              <div className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer">Marathi</div>
            </div>
          )}
        </div>

        {/* Global Active Timer */}
        {activeTimer && (
          <div className="flex items-center gap-1.5 text-xs bg-green-50 border border-green-200/60 rounded-lg px-2.5 py-1">
            <Clock size={12} className="text-green-600 animate-pulse" />
            <span className="font-mono text-green-700 font-medium">{formatElapsed(timerElapsed)}</span>
            <span className="text-green-600 max-w-[100px] truncate">{activeTimer.taskTitle}</span>
            <button
              onClick={handleStopTimer}
              className="p-0.5 hover:bg-green-100 rounded text-green-500 transition-colors"
              title="Stop timer"
            >
              <Square size={10} />
            </button>
          </div>
        )}

        <button
          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
          title={dark ? 'Light mode' : 'Dark mode'}
          onClick={() => setDark((d) => !d)}
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen((o) => !o)}
            onBlur={() => setTimeout(() => setProfileOpen(false), 150)}
            className="flex items-center gap-2 pl-3 border-l border-gray-200 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-[11px] font-semibold">
              {currentUser.initials}
            </div>
            <div className="text-[11px] leading-tight text-left">
              <p className="font-medium text-gray-900">{currentUser.name}</p>
              <p className="text-gray-400">{currentUser.role}</p>
            </div>
          </button>
          {profileOpen && (
            <div className="absolute top-full mt-1 right-0 w-48 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-50">
              <div className="px-3 py-2 flex items-center gap-2 border-b border-gray-100 mb-1">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-xs font-semibold">
                  {currentUser.initials}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-900">{currentUser.name}</p>
                   <p className="text-[10px] text-gray-400">{currentUser.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer">
                <User size={14} /> Profile
              </div>
              <div
                onClick={() => { setProfileOpen(false); router.push('/settings'); }}
                className="flex items-center gap-2 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer"
              >
                <Settings size={14} /> Settings
              </div>
              <div className="border-t border-gray-100 mt-1 pt-1">
                <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-red-600 hover:bg-gray-50 cursor-pointer">
                  <LogOut size={14} /> Sign out
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
