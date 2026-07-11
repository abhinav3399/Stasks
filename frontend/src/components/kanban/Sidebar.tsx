'use client';

import { useEffect, useState } from 'react';
import {
  Search,
  LayoutDashboard,
  ListChecks,
  ClipboardCheck,
  Calendar,
  Users,
  GitBranch,
  Sunset,
  Trophy,
  LifeBuoy,
  ClipboardList,
  Command,
  FileText,
  MessageCircle,
  Download,
  LogOut,
  ChevronDown,
  ChevronRight,
  Settings,
  Shield,
  Folder,
  Hash,
  Lock,
  Loader2,
  Bell,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAppStore } from '@/store/appStore';
import { fetchHierarchies, type HierarchyWorkspace } from '@/actions/workspaceActions';
import { useWebSocket } from '@/components/notifications/WebSocketProvider';

const mainMenu = [
  { icon: LayoutDashboard, label: 'Home', href: '/home' },
  { icon: ListChecks, label: 'Tasks', href: '/dashboard' },
  { icon: ClipboardCheck, label: 'Checklist', href: '/checklist' },
  { icon: Calendar, label: 'Calendar', href: '/calendar' },
  { icon: Bell, label: 'Notifications', href: '/notifications' },
  { icon: Users, label: 'Employees', href: '/employees' },
  { icon: GitBranch, label: 'Org Chart', href: '/org-chart' },
  { icon: Trophy, label: 'Leaderboard', href: '/leaderboard' },
  { icon: LifeBuoy, label: 'Help Tickets', href: '/tickets' },
  { icon: ClipboardList, label: 'Attendance', href: '/attendance' },
  { icon: Shield, label: 'Verification', href: '/verification' },
];

const overviewMenu = [
  { icon: Command, label: 'Command Center', href: '#' },
  { icon: FileText, label: 'Templates', href: '#' },
  { icon: MessageCircle, label: 'WhatsApp', href: '#' },
];

const eodSubItems = [
  { label: 'My EOD', href: '/eod/my' },
  { label: 'Team EOD', href: '/eod/team' },
];

function isActive(href: string, pathname: string) {
  if (href === '#') return false;
  return pathname === href;
}

const iconMap: Record<string, typeof Hash> = {
  Code2: Hash,
  Megaphone: Hash,
  Users: Users,
};

function SpaceIcon({ icon }: { icon: string }) {
  const Icon = iconMap[icon] || Hash;
  return <Icon size={14} className="text-gray-400 shrink-0" />;
}

function ListColorDot({ colorCode }: { colorCode: string }) {
  return <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: colorCode }} />;
}

export function Sidebar() {
  const currentUser = useAppStore((s) => s.currentUser);
  const pathname = usePathname();
  const { unreadCount } = useWebSocket();
  const [eodOpen, setEodOpen] = useState(false);
  const [hierarchies, setHierarchies] = useState<HierarchyWorkspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedWorkspaces, setExpandedWorkspaces] = useState<Set<string>>(new Set());
  const [expandedSpaces, setExpandedSpaces] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchHierarchies()
      .then((data) => {
        setHierarchies(data);
        if (data.length > 0) {
          setExpandedWorkspaces(new Set([data[0].id]));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function toggleWorkspace(id: string) {
    setExpandedWorkspaces((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSpace(id: string) {
    setExpandedSpaces((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const isEodActive = pathname.startsWith('/eod/');

  return (
    <aside className="fixed top-14 left-0 z-40 w-56 h-[calc(100vh-3.5rem)] bg-white border-r border-gray-200/80 flex flex-col">
      <div className="px-4 pt-3 pb-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-gray-800">Workspace</span>
          <ChevronDown size={12} className="text-gray-400" />
        </div>
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search pages..."
            className="w-full h-7 pl-7 pr-2 bg-gray-100/80 rounded-md text-[11px] outline-none placeholder:text-gray-400"
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
        {/* ── Dynamic Hierarchy ── */}
        {loading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 size={14} className="text-gray-300 animate-spin" />
          </div>
        ) : hierarchies.length > 0 ? (
          <>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-2 pt-2 pb-1">
              Workspaces
            </p>
            {hierarchies.map((ws) => {
              const wsActive = expandedWorkspaces.has(ws.id);
              return (
                <div key={ws.id}>
                  <button
                    onClick={() => toggleWorkspace(ws.id)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Folder size={14} className="text-gray-400 shrink-0" />
                    <span className="flex-1 text-left truncate font-medium">{ws.name}</span>
                    {wsActive ? <ChevronDown size={11} className="text-gray-400 shrink-0" /> : <ChevronRight size={11} className="text-gray-400 shrink-0" />}
                  </button>
                  {wsActive && (
                    <div className="ml-3 mt-0.5 space-y-0.5">
                      {ws.spaces.map((space) => {
                        const spActive = expandedSpaces.has(space.id);
                        return (
                          <div key={space.id}>
                            <button
                              onClick={() => toggleSpace(space.id)}
                              className="w-full flex items-center gap-2 px-2.5 py-1 rounded-md text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                              <SpaceIcon icon={space.icon} />
                              <span className="flex-1 text-left truncate">{space.name}</span>
                              {space.isPrivate && <Lock size={10} className="text-gray-300 shrink-0" />}
                              {spActive ? <ChevronDown size={10} className="text-gray-300 shrink-0" /> : <ChevronRight size={10} className="text-gray-300 shrink-0" />}
                            </button>
                            {spActive && (
                              <div className="ml-4 mt-0.5 space-y-0.5">
                                {space.lists.length === 0 ? (
                                  <p className="text-[10px] text-gray-300 px-2.5 py-1 italic">No lists</p>
                                ) : (
                                  space.lists.map((list) => (
                                    <Link
                                      key={list.id}
                                      href={`/dashboard?list=${list.id}`}
                                      className="group flex items-center gap-2 px-2.5 py-1 rounded-md text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
                                    >
                                      <ListColorDot colorCode={list.colorCode} />
                                      <span className="flex-1 truncate">{list.name}</span>
                                      <span className="text-[10px] text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {list._count.tasks}
                                      </span>
                                    </Link>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      <div className="ml-2.5 border-l border-dashed border-gray-200 pl-2.5 py-0.5">
                        <button className="flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors w-full">
                          <span className="text-gray-300">+</span>
                          <span>New Space</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="border-t border-gray-100 my-2" />
          </>
        ) : null}

        {/* ── Static Menu ── */}
        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-2 pt-2 pb-1">Menu</p>
        {mainMenu.map((item) => {
          const active = isActive(item.href, pathname);
          const isNotification = item.label === 'Notifications';
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                active
                  ? 'bg-gray-100 text-gray-900 font-medium border-l-2 border-green-500 ml-0'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800 ml-0.5 border-l-2 border-transparent'
              }`}
            >
              <item.icon size={15} className={active ? 'text-green-600' : 'text-gray-400'} />
              <span className="flex-1">{item.label}</span>
              {isNotification && unreadCount > 0 && (
                <span className="text-[10px] font-bold text-white bg-blue-500 rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          );
        })}

        {/* EOD collapsible */}
        <div>
          <button
            onClick={() => setEodOpen((o) => !o)}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
              isEodActive
                ? 'bg-gray-100 text-gray-900 font-medium border-l-2 border-green-500 ml-0'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800 ml-0.5 border-l-2 border-transparent'
            }`}
          >
            <Sunset size={15} className={isEodActive ? 'text-green-600' : 'text-gray-400'} />
            <span className="flex-1 text-left">EOD</span>
            {eodOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
          {eodOpen && (
            <div className="ml-6 mt-0.5 space-y-0.5">
              {eodSubItems.map((sub) => {
                const subActive = isActive(sub.href, pathname);
                return (
                  <Link
                    key={sub.label}
                    href={sub.href}
                    className={`flex items-center gap-2 px-2.5 py-1 rounded-md text-xs transition-colors ${
                      subActive
                        ? 'bg-gray-50 text-gray-900 font-medium'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {sub.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-2 pt-4 pb-1">Overview</p>
        {overviewMenu.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-md text-xs text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition-colors ml-0.5 border-l-2 border-transparent"
          >
            <item.icon size={15} className="text-gray-400" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-gray-200/80 px-3 py-2.5 space-y-2">
        <Link
          href="/settings"
          className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
            pathname.startsWith('/settings')
              ? 'bg-gray-100 text-gray-900 font-medium'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
          }`}
        >
          <Settings size={15} className={pathname.startsWith('/settings') ? 'text-green-600' : 'text-gray-400'} />
          Settings
        </Link>
        <button className="w-full flex items-center justify-center gap-2 text-xs text-gray-600 bg-gray-100/70 hover:bg-gray-200/70 rounded-lg py-2 transition-colors font-medium">
          <Download size={14} />
          Install app
        </button>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-[9px] font-semibold">
              {currentUser.initials}
            </div>
            <div className="text-[11px] leading-tight">
              <p className="font-medium text-gray-900">{currentUser.name}</p>
              <p className="text-gray-400">{currentUser.role}</p>
            </div>
          </div>
          <button className="p-1 hover:bg-gray-100 rounded-md text-gray-400 transition-colors">
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
