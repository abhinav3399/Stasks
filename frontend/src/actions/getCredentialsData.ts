'use server';

export type CredentialEmployee = {
  id: string;
  name: string;
  empId: string;
  email: string;
  department: string;
  branch: string;
  role: string;
  passwordStatus: 'Set' | 'Change pending';
  lastLoginAt: string | null; // ISO string or null for never logged in
};

export type CredentialsSummary = {
  totalStaff: number;
  passwordPending: number;
  neverLoggedIn: number;
};

const fallbackCredentials: CredentialEmployee[] = [
  { id: '1', name: 'Aachal', empId: 'ST300', email: 'aachal@stasks.com', department: 'Account', branch: 'Haridwar OT', role: 'Employee', passwordStatus: 'Set', lastLoginAt: '2026-07-08T09:15:00Z' },
  { id: '2', name: 'Aadarsh', empId: 'ST301', email: 'aadarsh@stasks.com', department: 'Accounts', branch: 'Haridwar OT', role: 'Employee', passwordStatus: 'Change pending', lastLoginAt: '2026-07-07T14:30:00Z' },
  { id: '3', name: 'AADHYA SRIVASTAVA', empId: 'ST302', email: 'aadhya@stasks.com', department: 'Admin', branch: 'Main Street', role: 'Employee', passwordStatus: 'Set', lastLoginAt: null },
  { id: '4', name: 'AAKASH KALURA', empId: 'ST303', email: 'aakash@stasks.com', department: 'Account', branch: 'Main Street', role: 'Employee', passwordStatus: 'Change pending', lastLoginAt: null },
  { id: '5', name: 'AAKASHI', empId: 'ST304', email: 'aakashi@stasks.com', department: 'Accounts', branch: 'Westside', role: 'Employee', passwordStatus: 'Set', lastLoginAt: '2026-07-09T08:00:00Z' },
  { id: '6', name: 'Aarti chauhan', empId: 'ST305', email: 'aarti@stasks.com', department: 'Admin', branch: 'Downtown', role: 'Employee', passwordStatus: 'Set', lastLoginAt: null },
  { id: '7', name: 'Sabiya M', empId: 'ST306', email: 'sabiya@stasks.com', department: 'Account', branch: 'Haridwar OT', role: 'Manager', passwordStatus: 'Set', lastLoginAt: '2026-07-09T07:45:00Z' },
  { id: '8', name: 'Pratiksha N', empId: 'ST307', email: 'pratiksha@stasks.com', department: 'Accounts', branch: 'Main Street', role: 'Manager', passwordStatus: 'Change pending', lastLoginAt: '2026-07-06T16:20:00Z' },
  { id: '9', name: 'Chetan G', empId: 'ST308', email: 'chetan@stasks.com', department: 'Admin', branch: 'Westside', role: 'Manager', passwordStatus: 'Set', lastLoginAt: '2026-07-09T06:30:00Z' },
  { id: '10', name: 'Riya Jain', empId: 'ST309', email: 'riya@stasks.com', department: 'HR', branch: 'Downtown', role: 'Employee', passwordStatus: 'Change pending', lastLoginAt: null },
  { id: '11', name: 'Neha S', empId: 'ST310', email: 'neha@stasks.com', department: 'Admin', branch: 'Haridwar OT', role: 'Employee', passwordStatus: 'Set', lastLoginAt: '2026-07-05T11:00:00Z' },
  { id: '12', name: 'Vikas', empId: 'ST311', email: 'vikas@stasks.com', department: 'Finance', branch: 'Main Street', role: 'Employee', passwordStatus: 'Set', lastLoginAt: null },
];

export async function getCredentialsData(): Promise<{
  employees: CredentialEmployee[];
  summary: CredentialsSummary;
}> {
  // Attempt to fetch from NestJS API; fall back to mock data
  try {
    const res = await fetch('http://localhost:5000/api/users/credentials', {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const employees: CredentialEmployee[] = await res.json();
      const summary: CredentialsSummary = {
        totalStaff: employees.length,
        passwordPending: employees.filter((e) => e.passwordStatus === 'Change pending').length,
        neverLoggedIn: employees.filter((e) => !e.lastLoginAt).length,
      };
      return { employees, summary };
    }
  } catch {
    // API unavailable
  }

  const summary: CredentialsSummary = {
    totalStaff: fallbackCredentials.length,
    passwordPending: fallbackCredentials.filter((e) => e.passwordStatus === 'Change pending').length,
    neverLoggedIn: fallbackCredentials.filter((e) => !e.lastLoginAt).length,
  };
  return { employees: fallbackCredentials, summary };
}
