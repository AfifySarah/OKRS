export const ROLES = {
  C_LEVEL: 'c_level',
  HR: 'hr',
  MANAGER: 'manager',
  SECOND_LEVEL_MANAGER: 'second_level_manager',
  EMPLOYEE: 'employee',
};

export const ROLE_LABELS = {
  [ROLES.C_LEVEL]: 'C-Level',
  [ROLES.HR]: 'HR',
  [ROLES.MANAGER]: 'Manager',
  [ROLES.SECOND_LEVEL_MANAGER]: '2nd Level Manager',
  [ROLES.EMPLOYEE]: 'Employee',
};

export const OKR_STATUS = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  MANAGER_APPROVED: 'manager_approved',
  SECOND_LEVEL_APPROVED: 'second_level_approved',
  HR_APPROVED: 'hr_approved',
  REJECTED: 'rejected',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
};

export const STATUS_LABELS = {
  [OKR_STATUS.DRAFT]: 'Draft',
  [OKR_STATUS.SUBMITTED]: 'Submitted',
  [OKR_STATUS.MANAGER_APPROVED]: 'Manager Approved',
  [OKR_STATUS.SECOND_LEVEL_APPROVED]: '2nd Level Approved',
  [OKR_STATUS.HR_APPROVED]: 'HR Approved',
  [OKR_STATUS.REJECTED]: 'Rejected',
  [OKR_STATUS.IN_PROGRESS]: 'In Progress',
  [OKR_STATUS.COMPLETED]: 'Completed',
};

export const STATUS_COLORS = {
  [OKR_STATUS.DRAFT]: 'bg-gray-100 text-gray-700',
  [OKR_STATUS.SUBMITTED]: 'bg-blue-100 text-blue-700',
  [OKR_STATUS.MANAGER_APPROVED]: 'bg-indigo-100 text-indigo-700',
  [OKR_STATUS.SECOND_LEVEL_APPROVED]: 'bg-purple-100 text-purple-700',
  [OKR_STATUS.HR_APPROVED]: 'bg-green-100 text-green-700',
  [OKR_STATUS.REJECTED]: 'bg-red-100 text-red-700',
  [OKR_STATUS.IN_PROGRESS]: 'bg-yellow-100 text-yellow-700',
  [OKR_STATUS.COMPLETED]: 'bg-emerald-100 text-emerald-700',
};

export const initialStrategicStatements = [
  {
    id: 'ss-1',
    createdBy: 'user-ceo',
    statement: 'Drive 40% revenue growth through product-led expansion and enterprise sales acceleration.',
    cycleId: 'cycle-1',
    cascadedTo: ['user-1', 'user-2'],
    createdAt: '2026-06-28T08:00:00Z',
  },
  {
    id: 'ss-2',
    createdBy: 'user-cto',
    statement: 'Achieve platform scalability to support 10x current user base with zero-downtime deployments.',
    cycleId: 'cycle-1',
    cascadedTo: ['user-2'],
    createdAt: '2026-06-29T10:00:00Z',
  },
];

export const initialUsers = [
  {
    id: 'user-ceo',
    name: 'Nadia Mansour',
    email: 'nadia@company.com',
    roles: [ROLES.C_LEVEL],
    level: 'L10',
    grade: 'Executive',
    title: 'CEO',
    department: 'Executive',
    managerId: null,
  },
  {
    id: 'user-cto',
    name: 'Karim Darwish',
    email: 'karim@company.com',
    roles: [ROLES.C_LEVEL],
    level: 'L10',
    grade: 'Executive',
    title: 'CTO',
    department: 'Executive',
    managerId: 'user-ceo',
  },
  {
    id: 'user-1',
    name: 'Sarah Ahmed',
    email: 'sarah@company.com',
    roles: [ROLES.HR],
    level: 'L8',
    grade: 'Senior',
    title: 'HR Director',
    department: 'Human Resources',
    managerId: 'user-ceo',
  },
  {
    id: 'user-2',
    name: 'Omar Hassan',
    email: 'omar@company.com',
    roles: [ROLES.SECOND_LEVEL_MANAGER],
    level: 'L7',
    grade: 'Director',
    title: 'VP Engineering',
    department: 'Engineering',
    managerId: 'user-cto',
  },
  {
    id: 'user-3',
    name: 'Fatima Ali',
    email: 'fatima@company.com',
    roles: [ROLES.MANAGER],
    level: 'L6',
    grade: 'Manager',
    title: 'Engineering Manager',
    department: 'Engineering',
    managerId: 'user-2',
  },
  {
    id: 'user-4',
    name: 'Ahmed Khalil',
    email: 'ahmed@company.com',
    roles: [ROLES.EMPLOYEE],
    level: 'L4',
    grade: 'Mid-Level',
    title: 'Software Engineer',
    department: 'Engineering',
    managerId: 'user-3',
  },
  {
    id: 'user-5',
    name: 'Layla Noor',
    email: 'layla@company.com',
    roles: [ROLES.EMPLOYEE],
    level: 'L4',
    grade: 'Mid-Level',
    title: 'Software Engineer',
    department: 'Engineering',
    managerId: 'user-3',
  },
  {
    id: 'user-6',
    name: 'Yusuf Ibrahim',
    email: 'yusuf@company.com',
    roles: [ROLES.MANAGER, ROLES.EMPLOYEE],
    level: 'L5',
    grade: 'Senior',
    title: 'Team Lead',
    department: 'Product',
    managerId: 'user-2',
  },
];

export const initialCycles = [
  {
    id: 'cycle-1',
    name: 'Q3 2026 OKR Cycle',
    startDate: '2026-07-01',
    endDate: '2026-09-30',
    status: 'active',
    criteria: {
      levels: ['L4', 'L5', 'L6', 'L7'],
      grades: ['Mid-Level', 'Senior', 'Manager', 'Director'],
      roles: [ROLES.EMPLOYEE, ROLES.MANAGER],
      titles: [],
    },
    steps: [
      { id: 'step-1', name: 'Employee Self-Assessment', role: ROLES.EMPLOYEE, order: 1, dueDate: '2026-07-15' },
      { id: 'step-2', name: 'Manager Review', role: ROLES.MANAGER, order: 2, dueDate: '2026-07-25' },
      { id: 'step-3', name: '2nd Level Review', role: ROLES.SECOND_LEVEL_MANAGER, order: 3, dueDate: '2026-08-05' },
      { id: 'step-4', name: 'HR Final Review', role: ROLES.HR, order: 4, dueDate: '2026-08-15' },
    ],
    maxObjectives: 5,
    maxKeyResults: 4,
    createdBy: 'user-1',
  },
];

export const initialOkrs = [
  {
    id: 'okr-1',
    cycleId: 'cycle-1',
    ownerId: 'user-4',
    objective: 'Improve API performance and reliability',
    objectiveDescription: '<p>Enhance the core API infrastructure to handle increased traffic and reduce latency across all endpoints.</p>',
    weight: 40,
    status: OKR_STATUS.SUBMITTED,
    currentStep: 2,
    cascadedFrom: null,
    keyResults: [
      {
        id: 'kr-1',
        title: 'Reduce average API response time from 500ms to 200ms',
        weight: 50,
        progress: 35,
        hasKpi: true,
        kpis: [
          { id: 'kpi-1', name: 'Average Response Time', target: 200, current: 350, unit: 'ms' },
          { id: 'kpi-2', name: 'P99 Latency', target: 500, current: 800, unit: 'ms' },
        ],
      },
      {
        id: 'kr-2',
        title: 'Achieve 99.9% API uptime',
        weight: 50,
        progress: 80,
        hasKpi: true,
        kpis: [
          { id: 'kpi-3', name: 'Uptime Percentage', target: 99.9, current: 99.7, unit: '%' },
        ],
      },
    ],
    comments: [
      { id: 'c-1', userId: 'user-4', text: 'Started working on caching layer', timestamp: '2026-07-05T10:00:00Z' },
      { id: 'c-2', userId: 'user-3', text: 'Good progress. Consider also looking at database query optimization.', timestamp: '2026-07-06T14:30:00Z' },
    ],
  },
  {
    id: 'okr-2',
    cycleId: 'cycle-1',
    ownerId: 'user-5',
    objective: 'Enhance user onboarding experience',
    objectiveDescription: '<p>Redesign the onboarding flow to reduce drop-off and improve time-to-value for new users.</p>',
    weight: 60,
    status: OKR_STATUS.DRAFT,
    currentStep: 1,
    cascadedFrom: null,
    keyResults: [
      {
        id: 'kr-3',
        title: 'Reduce onboarding completion time from 15 min to 5 min',
        weight: 60,
        progress: 10,
        hasKpi: false,
        kpis: [],
      },
      {
        id: 'kr-4',
        title: 'Increase onboarding completion rate to 90%',
        weight: 40,
        progress: 20,
        hasKpi: true,
        kpis: [
          { id: 'kpi-4', name: 'Completion Rate', target: 90, current: 65, unit: '%' },
        ],
      },
    ],
    comments: [],
  },
];

export const initialNotifications = [
  {
    id: 'notif-1',
    userId: 'user-4',
    type: 'cycle_launch',
    title: 'New OKR Cycle Launched',
    message: 'Q3 2026 OKR Cycle has been launched. Please submit your objectives by July 15.',
    read: false,
    timestamp: '2026-07-01T09:00:00Z',
  },
  {
    id: 'notif-2',
    userId: 'user-3',
    type: 'submission',
    title: 'OKR Submitted for Review',
    message: 'Ahmed Khalil has submitted their OKR "Improve API performance" for your review.',
    read: false,
    timestamp: '2026-07-05T11:00:00Z',
  },
  {
    id: 'notif-3',
    userId: 'user-5',
    type: 'reminder',
    title: 'OKR Submission Reminder',
    message: 'Your OKR is still in draft. Please submit by July 15.',
    read: true,
    timestamp: '2026-07-10T09:00:00Z',
  },
];
