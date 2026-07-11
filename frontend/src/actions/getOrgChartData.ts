'use server';

// Org chart types
export type OrgChartEmployee = {
  id: string;
  name: string;
  jobTitle: string;
  department: string;
  employeeType: string;
  avatarUrl?: string;
  managerId: string | null;
  children: OrgChartEmployee[];
};

export type OrgChartDepartment = {
  name: string;
  color: string;
  manager: OrgChartEmployee;
  members: OrgChartEmployee[];
};

export type OrgChartData = {
  topNode: OrgChartEmployee;
  departments: OrgChartDepartment[];
};

const departmentColors: Record<string, string> = {
  'Account': 'bg-green-500',
  'Accounts': 'bg-green-500',
  'Admin': 'bg-purple-500',
  'HR': 'bg-blue-500',
  'Engineering': 'bg-orange-500',
  'Finance': 'bg-yellow-500',
  'Operations': 'bg-red-500',
  'Marketing': 'bg-pink-500',
};

const fallbackEmployees: OrgChartEmployee[] = [
  { id: '1', name: 'Ankur Singhal', jobTitle: 'Managing Director', department: 'Admin', employeeType: 'Owner', managerId: null, avatarUrl: '', children: [] },
  { id: '2', name: 'Sabiya M', jobTitle: 'Account Manager', department: 'Account', employeeType: 'Employee', managerId: '1', avatarUrl: '', children: [] },
  { id: '3', name: 'Pratiksha N', jobTitle: 'Account Manager', department: 'Accounts', employeeType: 'Employee', managerId: '1', avatarUrl: '', children: [] },
  { id: '4', name: 'Chetan G', jobTitle: 'Admin Lead', department: 'Admin', employeeType: 'Employee', managerId: '1', avatarUrl: '', children: [] },
  { id: '5', name: 'Rushikesh', jobTitle: 'Accountant', department: 'Account', employeeType: 'Employee', managerId: '2', avatarUrl: '', children: [] },
  { id: '6', name: 'Aachal', jobTitle: 'Accountant', department: 'Account', employeeType: 'Employee', managerId: '2', avatarUrl: '', children: [] },
  { id: '7', name: 'Aadarsh', jobTitle: 'Accountant', department: 'Accounts', employeeType: 'Employee', managerId: '3', avatarUrl: '', children: [] },
  { id: '8', name: 'Riya Jain', jobTitle: 'HR Associate', department: 'Admin', employeeType: 'Employee', managerId: '4', avatarUrl: '', children: [] },
  { id: '9', name: 'Neha S', jobTitle: 'Admin Assistant', department: 'Admin', employeeType: 'Employee', managerId: '4', avatarUrl: '', children: [] },
  { id: '10', name: 'Vikas', jobTitle: 'Accountant', department: 'Accounts', employeeType: 'Employee', managerId: '3', avatarUrl: '', children: [] },
];

function buildTree(employees: OrgChartEmployee[]): OrgChartData {
  const map = new Map<string, OrgChartEmployee>();
  const roots: OrgChartEmployee[] = [];

  for (const emp of employees) {
    map.set(emp.id, { ...emp, children: [] });
  }

  for (const emp of employees) {
    const node = map.get(emp.id)!;
    if (emp.managerId && map.has(emp.managerId)) {
      map.get(emp.managerId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const topNode = roots[0] || { id: '', name: '', jobTitle: '', department: '', employeeType: '', managerId: null, children: [] };

  // Group non-top-level by department & find manager per dept
  const allExceptTop = employees
    .filter((e) => e.id !== topNode.id)
    .map((e) => map.get(e.id)!);

  const deptMap = new Map<string, OrgChartEmployee[]>();
  for (const emp of allExceptTop) {
    if (!deptMap.has(emp.department)) {
      deptMap.set(emp.department, []);
    }
    deptMap.get(emp.department)!.push(emp);
  }

  const departments: OrgChartDepartment[] = [];
  for (const [deptName, members] of deptMap.entries()) {
    // Find the manager (someone whose managerId === topNode.id)
    const manager = members.find((m) => m.managerId === topNode.id)
      || members.find((m) => m.employeeType === 'Owner')
      || members[0];
    const color = departmentColors[deptName] || 'bg-gray-500';
    departments.push({ name: deptName, color, manager, members });
  }

  return { topNode, departments };
}

export async function getOrgChartData(): Promise<OrgChartData> {
  // Attempt to fetch from the NestJS API; fall back to mock data
  try {
    const res = await fetch('http://localhost:5000/api/users/org-chart', {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const employees: OrgChartEmployee[] = await res.json();
      if (employees.length > 0) return buildTree(employees);
    }
  } catch {
    // API unavailable — use mock data
  }
  return buildTree(fallbackEmployees);
}
