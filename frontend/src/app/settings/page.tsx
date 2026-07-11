'use client';

import { useState, useEffect } from 'react';
import {
  Settings,
  User,
  Building2,
  Bot,
  SlidersHorizontal,
  Shield,
  KeyRound,
  Search,
  ChevronDown,
  Loader2,
  Mail,
  Globe,
  Bell,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  Clock,
  Moon,
  Sun,
} from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { getCredentialsData, type CredentialEmployee, type CredentialsSummary } from '@/actions/getCredentialsData';

type SettingsTab = 'Profile' | 'Workspace' | 'Task Bot' | 'Preferences' | 'Security' | 'Credentials';

const settingsTabs: { label: SettingsTab; icon: typeof User }[] = [
  { label: 'Profile', icon: User },
  { label: 'Workspace', icon: Building2 },
  { label: 'Task Bot', icon: Bot },
  { label: 'Preferences', icon: SlidersHorizontal },
  { label: 'Security', icon: Shield },
  { label: 'Credentials', icon: KeyRound },
];

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return 'Never';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return '1d ago';
  return `${days}d ago`;
}

function KpiCard({ label, value, borderColor }: { label: string; value: number; borderColor: string }) {
  return (
    <div className={`bg-white rounded-xl border ${borderColor} shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-4 flex items-center gap-3`}>
      <div>
        <p className="text-xs text-gray-500 mb-0.5">{label}</p>
        <p className="text-xl font-bold text-gray-900">{value.toLocaleString()}</p>
      </div>
    </div>
  );
}

function FilterDropdown({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        className="flex items-center gap-1 text-xs text-gray-600 bg-white border border-gray-200/80 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors whitespace-nowrap"
      >
        {value || label}
        <ChevronDown size={11} />
      </button>
      {open && (
        <div className="absolute top-full mt-1 left-0 w-44 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-50 max-h-48 overflow-y-auto">
          {options.map((opt) => (
            <button
              key={opt}
              onMouseDown={(e) => { e.preventDefault(); onChange(opt); setOpen(false); }}
              className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${opt === value ? 'text-green-700 bg-green-50 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CredentialsTable({ employees }: { employees: CredentialEmployee[] }) {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All depts');
  const [branchFilter, setBranchFilter] = useState('All branches');
  const [roleFilter, setRoleFilter] = useState('All roles');
  const [passwordFilter, setPasswordFilter] = useState('All passwords');
  const [loginFilter, setLoginFilter] = useState('All login');

  const depts = [...new Set(employees.map((e) => e.department))];
  const branches = [...new Set(employees.map((e) => e.branch))];
  const roles = [...new Set(employees.map((e) => e.role))];

  const filtered = employees.filter((e) => {
    if (search && !e.name.toLowerCase().includes(search.toLowerCase()) && !e.email.toLowerCase().includes(search.toLowerCase()) && !e.empId.toLowerCase().includes(search.toLowerCase())) return false;
    if (deptFilter !== 'All depts' && e.department !== deptFilter) return false;
    if (branchFilter !== 'All branches' && e.branch !== branchFilter) return false;
    if (roleFilter !== 'All roles' && e.role !== roleFilter) return false;
    if (passwordFilter !== 'All passwords' && e.passwordStatus !== passwordFilter) return false;
    if (loginFilter === 'Never logged in' && e.lastLoginAt) return false;
    if (loginFilter === 'Logged in' && !e.lastLoginAt) return false;
    return true;
  });

  return (
    <div>
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or emp ID..."
            className="w-full h-8 pl-7 pr-2 bg-white border border-gray-200/80 rounded-lg text-[11px] outline-none focus:border-green-400 transition-colors placeholder:text-gray-400"
          />
        </div>
        <FilterDropdown label="All depts" options={['All depts', ...depts]} value={deptFilter} onChange={setDeptFilter} />
        <FilterDropdown label="All branches" options={['All branches', ...branches]} value={branchFilter} onChange={setBranchFilter} />
        <FilterDropdown label="All roles" options={['All roles', ...roles]} value={roleFilter} onChange={setRoleFilter} />
        <FilterDropdown label="All passwords" options={['All passwords', 'Set', 'Change pending']} value={passwordFilter} onChange={setPasswordFilter} />
        <FilterDropdown label="All login" options={['All login', 'Logged in', 'Never logged in']} value={loginFilter} onChange={setLoginFilter} />
      </div>

      <div className="bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3 w-10">#</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Employee</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Emp ID</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Login</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Branch / Dept</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Password</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3">Last Login</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((emp, i) => (
                <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-[9px] font-semibold shrink-0">
                        {emp.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-900">{emp.name}</p>
                        <span className="text-[9px] font-medium text-gray-400 uppercase tracking-wider bg-gray-50 px-1.5 py-0.5 rounded">Employee</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 font-mono text-[11px]">{emp.empId}</td>
                  <td className="px-4 py-3 text-gray-600 text-[11px]">{emp.email}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs">{emp.branch}</span>
                    <span className="text-[10px] text-gray-400 ml-1">· {emp.department}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full ${emp.passwordStatus === 'Set' ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>
                      {emp.passwordStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-[11px]">{timeAgo(emp.lastLoginAt)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-xs">No matching employees found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SettingField({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between py-3">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-gray-900">{label}</p>
        {desc && <p className="text-[11px] text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <div className="w-64 shrink-0">{children}</div>
    </div>
  );
}

function ProfileTab() {
  const [saved, setSaved] = useState(false);
  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };
  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-lg font-bold">AT</div>
        <div>
          <p className="text-sm font-bold text-gray-900">Alex Turner</p>
          <p className="text-xs text-gray-400">alex@stasks.io</p>
        </div>
        <button className="text-[10px] font-medium text-green-600 bg-green-50 hover:bg-green-100 rounded-lg px-3 py-1 transition-colors ml-auto">Change Photo</button>
      </div>
      <div className="divide-y divide-gray-100">
        <SettingField label="Full Name" desc="Your display name across the platform">
          <input type="text" defaultValue="Alex Turner" className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400" />
        </SettingField>
        <SettingField label="Email Address" desc="Used for login and notifications">
          <div className="flex items-center gap-2">
            <input type="email" defaultValue="alex@stasks.io" className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400" />
            <span className="text-[10px] font-medium text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">Verified</span>
          </div>
        </SettingField>
        <SettingField label="Phone Number" desc="Optional. Used for 2FA backup.">
          <input type="tel" placeholder="+1 (555) 000-0000" className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400" />
        </SettingField>
        <SettingField label="Timezone" desc="Affects all date/time displays">
          <select className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400">
            <option>UTC (Coordinated Universal Time)</option>
            <option>America/New_York (EST)</option>
            <option>America/Chicago (CST)</option>
            <option>America/Denver (MST)</option>
            <option>America/Los_Angeles (PST)</option>
            <option>Asia/Kolkata (IST)</option>
          </select>
        </SettingField>
      </div>
      <button onClick={handleSave} className="mt-4 flex items-center gap-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg px-4 py-2 transition-colors">
        {saved ? <><CheckCircle2 size={14} /> Saved</> : <><Save size={14} /> Save Changes</>}
      </button>
    </div>
  );
}

function WorkspaceTab() {
  return (
    <div className="max-w-2xl">
      <div className="divide-y divide-gray-100">
        <SettingField label="Workspace Name" desc="STasks Corporate">
          <input type="text" defaultValue="STasks Corporate" className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400" />
        </SettingField>
        <SettingField label="Slug" desc="URL identifier for your workspace">
          <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
            <Globe size={12} />
            <span>stasks-corporate</span>
          </div>
        </SettingField>
        <SettingField label="Default Member Role" desc="Role assigned when inviting new members">
          <select className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400">
            <option>MEMBER</option>
            <option>ADMIN</option>
            <option>VIEWER</option>
          </select>
        </SettingField>
        <SettingField label="Workspace Logo" desc="Appears in sidebar and branding">
          <button className="text-xs text-gray-600 bg-white border border-gray-200/80 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors">Upload Logo</button>
        </SettingField>
      </div>
      <div className="mt-5 p-4 bg-red-50 border border-red-200 rounded-xl">
        <p className="text-xs font-semibold text-red-700">Danger Zone</p>
        <p className="text-[11px] text-red-600 mt-1">Deleting the workspace is permanent and cannot be undone.</p>
        <button className="mt-2 text-xs font-medium text-red-700 bg-white border border-red-300 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-colors">Delete Workspace</button>
      </div>
    </div>
  );
}

function TaskBotTab() {
  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-2 mb-4">
        <Bot size={20} className="text-gray-500" />
        <div>
          <p className="text-sm font-bold text-gray-900">Task Bot Configuration</p>
          <p className="text-xs text-gray-400">Automate task creation, reminders, and workflows.</p>
        </div>
      </div>
      <div className="divide-y divide-gray-100">
        <SettingField label="Auto-assign Tasks" desc="Automatically assign tasks based on workload">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" defaultChecked />
            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-green-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
          </label>
        </SettingField>
        <SettingField label="Daily Standup Reminder" desc="Time for automated standup prompt">
          <div className="flex items-center gap-2">
            <Clock size={12} className="text-gray-400" />
            <input type="time" defaultValue="09:30" className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400" />
          </div>
        </SettingField>
        <SettingField label="Sprint Retro Bot" desc="Auto-collect retro feedback at sprint end">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" />
            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-green-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
          </label>
        </SettingField>
        <SettingField label="Overdue Task Alerts" desc="Notify assignees when tasks go past due">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" defaultChecked />
            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-green-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
          </label>
        </SettingField>
      </div>
    </div>
  );
}

function PreferencesTab() {
  const [theme, setTheme] = useState('light');
  return (
    <div className="max-w-2xl">
      <div className="divide-y divide-gray-100">
        <SettingField label="Theme" desc="Choose between light and dark mode">
          <div className="flex items-center gap-2">
            {[
              { key: 'light', icon: Sun, label: 'Light' },
              { key: 'dark', icon: Moon, label: 'Dark' },
              { key: 'system', icon: Globe, label: 'System' },
            ].map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => setTheme(key)}
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                  theme === key ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>
        </SettingField>
        <SettingField label="Notifications" desc="Control what alerts you receive">
          <div className="space-y-2">
            {[
              { label: 'Email notifications', key: 'email', default: true },
              { label: 'Push notifications', key: 'push', default: true },
              { label: 'Slack integration', key: 'slack', default: false },
            ].map(({ label, key, default: def }) => (
              <label key={key} className="flex items-center gap-2 text-[11px] text-gray-600">
                <input type="checkbox" defaultChecked={def} className="rounded border-gray-300 text-green-500 focus:ring-green-400" />
                {label}
              </label>
            ))}
          </div>
        </SettingField>
        <SettingField label="Locale" desc="Date and number formatting">
          <select className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400">
            <option>English (US)</option>
            <option>English (UK)</option>
            <option>Hindi (India)</option>
          </select>
        </SettingField>
        <SettingField label="Week Starts On" desc="First day of the week">
          <select className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400">
            <option>Monday</option>
            <option>Sunday</option>
            <option>Saturday</option>
          </select>
        </SettingField>
      </div>
    </div>
  );
}

function SecurityTab() {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="max-w-2xl">
      <div className="divide-y divide-gray-100">
        <SettingField label="Current Password" desc="Enter your existing password">
          <div className="relative">
            <input type={showPassword ? 'text' : 'password'} placeholder="········" className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400 pr-8" />
            <button onClick={() => setShowPassword((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2">
              {showPassword ? <EyeOff size={13} className="text-gray-400" /> : <Eye size={13} className="text-gray-400" />}
            </button>
          </div>
        </SettingField>
        <SettingField label="New Password" desc="Minimum 8 characters">
          <input type="password" placeholder="New password" className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-green-400" />
        </SettingField>
        <SettingField label="Two-Factor Auth" desc="Add an extra layer of security">
          <button className="text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100 rounded-lg px-3 py-1.5 transition-colors">Enable 2FA</button>
        </SettingField>
        <SettingField label="Active Sessions" desc="Manage logged-in devices">
          <div className="space-y-2">
            <div className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
              <div>
                <p className="text-[11px] font-medium text-gray-700">Chrome on Windows</p>
                <p className="text-[10px] text-gray-400">Current session</p>
              </div>
              <span className="w-2 h-2 rounded-full bg-green-400" />
            </div>
            <div className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
              <div>
                <p className="text-[11px] font-medium text-gray-700">Edge on Windows</p>
                <p className="text-[10px] text-gray-400">Last active 2 days ago</p>
              </div>
              <button className="text-[10px] font-medium text-red-600 hover:text-red-700">Revoke</button>
            </div>
          </div>
        </SettingField>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('Profile');
  const [credData, setCredData] = useState<{ employees: CredentialEmployee[]; summary: CredentialsSummary } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'Credentials' && !credData) {
      setLoading(true);
      getCredentialsData().then((data) => {
        setCredData(data);
        setLoading(false);
      });
    }
  }, [activeTab, credData]);

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />
      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1400px] mx-auto">
          <div className="mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                <Settings size={16} className="text-gray-600" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Settings</h1>
                <p className="text-xs text-gray-400 mt-0.5">Manage your account, workspace, and security preferences.</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-0.5 border-b border-gray-200 mb-5 overflow-x-auto">
            {settingsTabs.map((tab) => {
              const isActive = activeTab === tab.label;
              return (
                <button
                  key={tab.label}
                  onClick={() => setActiveTab(tab.label)}
                  className={`flex items-center gap-1.5 text-xs px-4 py-2.5 border-b-2 transition-colors shrink-0 ${
                    isActive ? 'text-gray-900 font-semibold border-green-500' : 'text-gray-400 border-transparent hover:text-gray-600'
                  }`}
                >
                  <tab.icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div>
            {activeTab === 'Profile' && <ProfileTab />}
            {activeTab === 'Workspace' && <WorkspaceTab />}
            {activeTab === 'Task Bot' && <TaskBotTab />}
            {activeTab === 'Preferences' && <PreferencesTab />}
            {activeTab === 'Security' && <SecurityTab />}
            {activeTab === 'Credentials' && (
              <div>
                {loading ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 size={20} className="animate-spin text-gray-400" />
                  </div>
                ) : credData ? (
                  <div>
                    <div className="flex items-center gap-2.5 mb-4">
                      <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
                        <KeyRound size={15} className="text-blue-600" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-gray-900">Staff Credentials</h2>
                        <p className="text-[11px] text-gray-400 mt-0.5">Manage employee login access, password states, and last active sessions.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-5">
                      <KpiCard label="Total staff" value={credData.summary.totalStaff} borderColor="border-l-4 border-l-green-500 border-gray-200/70" />
                      <KpiCard label="Password pending" value={credData.summary.passwordPending} borderColor="border-l-4 border-l-orange-400 border-gray-200/70" />
                      <KpiCard label="Never logged in" value={credData.summary.neverLoggedIn} borderColor="border-l-4 border-l-red-400 border-gray-200/70" />
                    </div>
                    <CredentialsTable employees={credData.employees} />
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
