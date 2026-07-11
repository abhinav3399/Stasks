'use client';

import { useState, useEffect } from 'react';
import { Users, GitBranch, ChevronDown, ChevronUp } from 'lucide-react';
import { TopNavBar } from '@/components/kanban/TopNavBar';
import { Sidebar } from '@/components/kanban/Sidebar';
import { getOrgChartData, type OrgChartData, type OrgChartEmployee, type OrgChartDepartment } from '@/actions/getOrgChartData';

type CardProps = {
  name: string;
  jobTitle: string;
  employeeType: string;
  avatarUrl?: string;
  borderColor?: string;
  isTop?: boolean;
};

function AvatarCard({ name, jobTitle, employeeType, avatarUrl, borderColor, isTop }: CardProps) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className={`bg-white rounded-xl border border-gray-200/70 shadow-[0_1px_3px_rgba(0,0,0,0.06)] p-3.5
        ${isTop ? 'w-56' : 'w-52'}
        ${borderColor ? borderColor : 'border-l-4 border-l-gray-300'}
        hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:border-gray-300 transition-all duration-200`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`shrink-0 rounded-full flex items-center justify-center text-white font-semibold
            ${isTop
              ? 'w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 text-sm'
              : 'w-9 h-9 bg-gradient-to-br from-green-400 to-green-600 text-xs'
            }`}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={name} className="w-full h-full rounded-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className={`font-semibold text-gray-900 truncate ${isTop ? 'text-sm' : 'text-xs'}`}>{name}</p>
          <p className={`text-gray-500 truncate ${isTop ? 'text-[11px]' : 'text-[10px]'}`}>{jobTitle}</p>
          <p className="text-[9px] text-gray-400 truncate mt-0.5">{employeeType}</p>
        </div>
      </div>
    </div>
  );
}

function DirectReportRow({ employee }: { employee: OrgChartEmployee }) {
  const initials = employee.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="relative flex items-start pl-6">
      {/* Tree connector: L-shaped line */}
      <div className="absolute left-0 top-0 w-6 h-[calc(50%+12px)] border-l-2 border-b-2 border-gray-200 rounded-bl-lg" />

      <div className="bg-white rounded-lg border border-gray-200/60 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-2.5 flex-1 hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:border-gray-300 transition-all duration-200">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-[9px] font-semibold shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-gray-900 truncate">{employee.name}</p>
            <p className="text-[9px] text-gray-500 truncate">{employee.jobTitle}</p>
          </div>
          <span className="text-[8px] uppercase tracking-widest text-gray-400 shrink-0 bg-gray-50 px-1.5 py-0.5 rounded">
            {employee.employeeType}
          </span>
        </div>
      </div>
    </div>
  );
}

function DepartmentColumn({ department }: { department: OrgChartDepartment }) {
  const [collapsed, setCollapsed] = useState(false);
  const directReports = department.manager.children.filter(
    (c) => c.id !== department.manager.id
  );
  const totalCount = 1 + directReports.length;

  const borderColorMap: Record<string, string> = {
    'bg-green-500': 'border-l-green-400',
    'bg-purple-500': 'border-l-purple-400',
    'bg-blue-500': 'border-l-blue-400',
    'bg-orange-500': 'border-l-orange-400',
    'bg-yellow-500': 'border-l-yellow-400',
    'bg-red-500': 'border-l-red-400',
    'bg-pink-500': 'border-l-pink-400',
  };
  const borderClass = borderColorMap[department.color] || 'border-l-gray-300';

  return (
    <div className="flex-shrink-0 w-64">
      {/* Column header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${department.color}`} />
          <h3 className="text-xs font-bold text-gray-800">{department.name}</h3>
          <span className="text-[10px] text-gray-400 font-medium bg-gray-50 rounded-md px-1.5 py-0.5">
            {totalCount} people
          </span>
        </div>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="p-1 hover:bg-gray-100 rounded-md text-gray-400 transition-colors"
        >
          {collapsed ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
        </button>
      </div>

      {/* Department manager card (top in column, colored left border) */}
      <AvatarCard
        name={department.manager.name}
        jobTitle={department.manager.jobTitle}
        employeeType={department.manager.employeeType}
        avatarUrl={department.manager.avatarUrl}
        borderColor={`border-l-4 ${borderClass}`}
      />

      {/* Direct reports */}
      {!collapsed && directReports.length > 0 && (
        <div className="mt-1.5 space-y-1.5">
          {directReports.map((report) => (
            <DirectReportRow key={report.id} employee={report} />
          ))}
        </div>
      )}

      {!collapsed && directReports.length === 0 && (
        <p className="text-[10px] text-gray-400 text-center py-3 italic">No direct reports</p>
      )}
    </div>
  );
}

// ── Connector line component ──
function ConnectorLine() {
  return (
    <div className="flex flex-col items-center">
      {/* Vertical line from top node */}
      <div className="w-0.5 h-8 bg-gray-200" />
      {/* Horizontal bar */}
      <div className="w-[calc(100%-4rem)] max-w-[900px] h-0.5 bg-gray-200" />
    </div>
  );
}

export default function OrgChartPage() {
  const [data, setData] = useState<OrgChartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrgChartData().then((result) => {
      setData(result);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <TopNavBar />
      <Sidebar />

      <main className="pl-56 pt-14 min-h-screen">
        <div className="p-6 max-w-[1600px] mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <GitBranch size={16} className="text-blue-600" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Org Chart</h1>
                <p className="text-xs text-gray-400 mt-0.5">
                  Who leads which team &mdash; team structure at a glance &middot; Team ka dhaancha
                </p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
                Loading org chart...
              </div>
            </div>
          ) : data ? (
            <div className="flex flex-col items-center">
              {/* Top node - centered */}
              <AvatarCard
                name={data.topNode.name}
                jobTitle={data.topNode.jobTitle}
                employeeType={data.topNode.employeeType}
                avatarUrl={data.topNode.avatarUrl}
                borderColor="border-l-4 border-l-blue-600"
                isTop
              />

              {/* Connector */}
              <ConnectorLine />

              {/* Department columns */}
              <div className="w-full mt-6">
                <div className="flex gap-6 overflow-x-auto pb-4 justify-center flex-wrap">
                  {data.departments.map((dept) => (
                    <DepartmentColumn key={dept.name} department={dept} />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16">
              <Users size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400 font-medium">No org chart data available</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
