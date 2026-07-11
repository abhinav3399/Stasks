import { create } from 'zustand';

export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type TaskStatus = 'Pending' | 'In Progress' | 'Review' | 'Completed';
export type TaskColumn = 'pending' | 'in-progress' | 'review' | 'completed';

export type AppTag = { label: string; variant?: 'default' | 'yellow' | 'red' };

export type AppTask = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  column: TaskColumn;
  date: string;
  tags: AppTag[];
  assignee: string;
  assigneeName?: string;
  dueDate?: string;
  proofUrl?: string;
  aiScore?: number;
  createdAt: string;
  activityLog?: { id: string; message: string; timestamp: string }[];
};

export type LeaderboardEntry = { userId: string; name: string; score: number };

export type NotificationType = 'info' | 'alert' | 'success';

export type AppNotification = {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: NotificationType;
  isRead: boolean;
};

export type CurrentUser = {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: string;
};

type AppState = {
  initialized: boolean;
  currentUser: CurrentUser;
  tasks: AppTask[];
  leaderboard: LeaderboardEntry[];
  notifications: AppNotification[];
  addTask: (task: { title: string; description?: string; status: string; priority: string; dueDate?: string; assignees?: { id: string; name: string }[] }) => string;
  updateTaskStatus: (taskId: string, newColumn: TaskColumn) => void;
  addProofToTask: (taskId: string, proofUrl: string) => void;
  runAiAuditor: (taskId: string) => Promise<void>;
  verifyTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  getKpiData: () => { total: number; completed: number; inProgress: number; overdue: number };
  getColumnTasks: (columnId: TaskColumn) => AppTask[];
  addNotification: (n: Omit<AppNotification, 'id' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
};

function generateId() {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function logActivity(task: AppTask, message: string): AppTask {
  return {
    ...task,
    activityLog: [
      ...(task.activityLog || []),
      { id: generateId(), message, timestamp: new Date().toISOString() },
    ],
  };
}

function seedTasks(): AppTask[] {
  const t = (title: string, priority: TaskPriority, date: string, column: TaskColumn, tags: AppTag[], assignee: string, assigneeName?: string): AppTask => ({
    id: generateId(),
    title,
    priority,
    date,
    column,
    status: { pending: 'Pending', 'in-progress': 'In Progress', review: 'Review', completed: 'Completed' }[column] as TaskStatus,
    tags,
    assignee,
    assigneeName: assigneeName || assignee,
    createdAt: new Date().toISOString(),
    activityLog: [],
  });

  return [
    t('Update patient intake forms for new compliance requirements', 'Medium', 'Jul 12, 2026', 'pending', [{ label: 'One-time' }], 'Alex Chen'),
    t('Review Q3 inventory report and reconcile discrepancies', 'High', 'Jul 15, 2026', 'pending', [{ label: 'Proof needed', variant: 'yellow' }, { label: 'Discrepancy', variant: 'red' }], 'Sarah Kim'),
    t('Set up new workstation for Dr. Martinez', 'Low', 'Jul 18, 2026', 'pending', [{ label: 'One-time' }], 'Mike Johnson'),
    t('Design new patient portal dashboard mockups', 'High', 'Jul 10, 2026', 'in-progress', [{ label: 'Design' }, { label: 'Proof needed', variant: 'yellow' }], 'Emma Wilson'),
    t('Migrate legacy data from old EHR system', 'Urgent', 'Jul 08, 2026', 'in-progress', [{ label: 'Migration' }, { label: 'One-time' }], 'James Park'),
    t('Code review: authentication module refactor', 'Medium', 'Jul 09, 2026', 'review', [{ label: 'Code Review' }], 'Priya Sharma'),
    t('Verify billing report accuracy for June', 'High', 'Jul 11, 2026', 'review', [{ label: 'Finance' }, { label: 'Discrepancy', variant: 'red' }], 'David Lee'),
    t('Deploy hotfix for appointment scheduler bug', 'Urgent', 'Jul 07, 2026', 'completed', [{ label: 'Hotfix' }, { label: 'One-time' }], 'Nina Patel'),
    t('Update staff onboarding documentation', 'Low', 'Jul 06, 2026', 'completed', [{ label: 'Docs' }], 'Ryan Otoole'),
    t('Configure backup scheduling for all servers', 'Medium', 'Jul 05, 2026', 'completed', [{ label: 'DevOps' }, { label: 'One-time' }], 'Alex Chen'),
  ];
}

const statusColumnMap: Record<string, TaskColumn> = {
  'Pending': 'pending',
  'In Progress': 'in-progress',
  'Review': 'review',
  'Completed': 'completed',
};

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  currentUser: {
    id: 'user-1',
    name: 'Dr. Ankur Singhal',
    initials: 'AS',
    email: 'ankur@stasks.com',
    role: 'Owner',
  },
  tasks: seedTasks(),
  leaderboard: [
    { userId: 'Pratiksha', name: 'Pratiksha', score: 92 },
    { userId: 'Chetan', name: 'Chetan', score: 78 },
    { userId: 'Rushikesh', name: 'Rushikesh', score: 63 },
    { userId: 'Rohan', name: 'Rohan', score: 22 },
    { userId: 'Neha', name: 'Neha', score: 18 },
    { userId: 'Vikas', name: 'Vikas', score: 11 },
  ],
  notifications: [
    { id: 'notif-1', title: 'Daily summary', description: 'Today\'s snapshot includes 12 new tasks, 4 approaching deadlines, and 2 pending reviews.', timestamp: new Date(Date.now() - 1 * 3600000).toISOString(), type: 'info', isRead: false },
    { id: 'notif-2', title: 'Team activity', description: 'Pratiksha completed "Design new patient portal dashboard mockups" ahead of schedule.', timestamp: new Date(Date.now() - 3 * 3600000).toISOString(), type: 'success', isRead: false },
    { id: 'notif-3', title: 'Overdue alert', description: '3 tasks are now overdue: "Migrate legacy data", "Review Q3 inventory", "Set up workstation".', timestamp: new Date(Date.now() - 6 * 3600000).toISOString(), type: 'alert', isRead: false },
    { id: 'notif-4', title: 'AI audit complete', description: '4 tasks have been audited. 3 passed, 1 requires revision.', timestamp: new Date(Date.now() - 24 * 3600000).toISOString(), type: 'info', isRead: true },
  ],

  addTask: ({ title, description, status, priority, dueDate, assignees }) => {
    const id = generateId();
    const column = statusColumnMap[status] || 'pending';
    const firstAssignee = assignees?.[0];
    const task: AppTask = {
      id,
      title,
      description,
      status: status as TaskStatus,
      priority: priority as TaskPriority,
      column,
      date: dueDate ? new Date(dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
      tags: [],
      assignee: firstAssignee?.name || 'Unassigned',
      assigneeName: firstAssignee?.name || 'Unassigned',
      dueDate,
      createdAt: new Date().toISOString(),
      activityLog: [{ id: generateId(), message: `Task created with status "${status}"`, timestamp: new Date().toISOString() }],
    };
    set((s) => ({ tasks: [...s.tasks, task] }));
    return id;
  },

  updateTaskStatus: (taskId, newColumn) => {
    set((s) => ({
      tasks: s.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const newStatus: TaskStatus =
          newColumn === 'pending' ? 'Pending' :
          newColumn === 'in-progress' ? 'In Progress' :
          newColumn === 'review' ? 'Review' : 'Completed';
        return logActivity(t, `Moved to "${newStatus}"`);
      }).map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          column: newColumn,
          status: newColumn === 'pending' ? 'Pending' :
                  newColumn === 'in-progress' ? 'In Progress' :
                  newColumn === 'review' ? 'Review' : 'Completed',
        };
      }),
    }));
  },

  addProofToTask: (taskId, proofUrl) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? logActivity({ ...t, proofUrl }, `Proof attached: ${proofUrl}`)
          : t
      ),
    }));
  },

  runAiAuditor: async (taskId) => {
    const score = Math.floor(Math.random() * 60) + 20;
    await new Promise((r) => setTimeout(r, 3000));
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              aiScore: score,
              ...(score < 70 ? { column: 'pending' as TaskColumn, status: 'Pending' as TaskStatus } : {}),
              activityLog: [
                ...(t.activityLog || []),
                {
                  id: generateId(),
                  message: score < 70
                    ? `AI audit score: ${score}% — below threshold, reopened as Pending. A checklist has been generated.`
                    : `AI audit passed with score: ${score}%. Ready for verification.`,
                  timestamp: new Date().toISOString(),
                },
              ],
            }
          : t
      ),
    }));
  },

  verifyTask: (taskId) => {
    set((s) => {
      const task = s.tasks.find((t) => t.id === taskId);
      const verifierName = task?.assignee || 'Dr. Ankur';
      const scoreIncrement = 10;
      return {
        tasks: s.tasks.map((t) =>
          t.id === taskId
            ? logActivity(
                { ...t, column: 'completed' as TaskColumn, status: 'Completed' as TaskStatus },
                `Verified and completed by ${verifierName}`
              )
            : t
        ),
        leaderboard: s.leaderboard.map((e) =>
          e.name === verifierName
            ? { ...e, score: e.score + scoreIncrement }
            : e
        ),
      };
    });
  },

  deleteTask: (taskId) => {
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== taskId) }));
  },

  addNotification: (n) => {
    const notif: AppNotification = {
      ...n,
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    set((s) => ({ notifications: [notif, ...s.notifications] }));
  },

  markAsRead: (id) => {
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      ),
    }));
  },

  markAllAsRead: () => {
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  },

  getKpiData: () => {
    const { tasks } = get();
    const total = tasks.length;
    const completed = tasks.filter((t) => t.column === 'completed').length;
    const inProgress = tasks.filter((t) => t.column === 'in-progress').length;
    const overdue = tasks.filter((t) => {
      if (!t.date) return false;
      const day = parseInt(t.date.replace('Jul ', ''), 10);
      return day < 9;
    }).length;
    return { total, completed, inProgress, overdue };
  },

  getColumnTasks: (columnId) => {
    return get().tasks.filter((t) => t.column === columnId);
  },
}));
