import type { ActivityEvent, Application, Comment, Request, User } from '@/domain/types';

// Timestamp relative to "now" (days ago), normalized to a fixed hour.
function iso(daysAgo: number, hour = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

// ---- Users ----
export const SEED_USERS: User[] = [
  { id: 'u_ana', name: 'Ana Torres', email: 'ana.torres@vsbs.com', role: 'manager', department: 'Platform', initials: 'AT' },
  { id: 'u_luis', name: 'Luis Romero', email: 'luis.romero@vsbs.com', role: 'engineer', department: 'Platform', initials: 'LR' },
  { id: 'u_marta', name: 'Marta Gil', email: 'marta.gil@vsbs.com', role: 'engineer', department: 'Platform', initials: 'MG' },
  { id: 'u_carlos', name: 'Carlos Núñez', email: 'carlos.nunez@vsbs.com', role: 'requester', department: 'Operations', initials: 'CN' },
  { id: 'u_elena', name: 'Elena Díaz', email: 'elena.diaz@vsbs.com', role: 'requester', department: 'Finance', initials: 'ED' },
  { id: 'u_pablo', name: 'Pablo Ruiz', email: 'pablo.ruiz@vsbs.com', role: 'requester', department: 'HR', initials: 'PR' },
];

export const DEFAULT_USER_ID = 'u_ana';

let actSeq = 0;
const act = (type: ActivityEvent['type'], actorId: string, message: string, daysAgo: number): ActivityEvent => ({
  id: `act_seed_${actSeq++}`,
  type,
  actorId,
  message,
  createdAt: iso(daysAgo),
});

let cmtSeq = 0;
const cmt = (authorId: string, body: string, daysAgo: number): Comment => ({
  id: `cmt_seed_${cmtSeq++}`,
  authorId,
  body,
  createdAt: iso(daysAgo),
});

// Factories with defaults to keep the seed compact.
type ReqSeed = Omit<Request, 'integrations' | 'comments' | 'updatedAt'> &
  Partial<Pick<Request, 'integrations' | 'comments' | 'updatedAt'>>;
const mkReq = (r: ReqSeed): Request => ({
  ...r,
  integrations: r.integrations ?? [],
  comments: r.comments ?? [],
  updatedAt: r.updatedAt ?? r.createdAt,
});

type AppSeed = Omit<Application, 'tags' | 'assigneeIds' | 'comments' | 'activity' | 'uat' | 'updatedAt' | 'phaseEnteredAt'> &
  Partial<Pick<Application, 'tags' | 'assigneeIds' | 'comments' | 'activity' | 'uat' | 'updatedAt' | 'phaseEnteredAt'>>;
const mkApp = (a: AppSeed): Application => ({
  ...a,
  tags: a.tags ?? [],
  assigneeIds: a.assigneeIds ?? [],
  comments: a.comments ?? [],
  activity: a.activity ?? [],
  uat: a.uat ?? {},
  updatedAt: a.updatedAt ?? a.createdAt,
  phaseEnteredAt: a.phaseEnteredAt ?? a.createdAt,
});

// ---- Approved requests + their applications (8 pairs) ----
const approvedRequests: Request[] = [
  mkReq({ id: 'req_001', code: 'REQ-001', title: 'Operations KPI dashboard', problem: 'We have no real-time visibility into the operations KPIs; they are reported manually in spreadsheets.', targetUsers: 'Operations team and leadership', expectedImpact: 'Save ~6h/week on reporting and make faster decisions.', appType: 'dashboard', urgency: 'high', integrations: ['Snowflake', 'Internal tickets API'], requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'high', createdAt: iso(42), linkedApplicationId: 'app_001' }),
  mkReq({ id: 'req_002', code: 'REQ-002', title: 'HR onboarding portal', problem: 'New employee onboarding is handled over email and steps get lost.', targetUsers: 'HR and new hires', expectedImpact: 'Frictionless, traceable onboarding.', appType: 'form', urgency: 'medium', integrations: ['Workday'], requesterId: 'u_pablo', department: 'HR', status: 'approved', priority: 'medium', createdAt: iso(24), linkedApplicationId: 'app_002' }),
  mkReq({ id: 'req_003', code: 'REQ-003', title: 'Accounting close automation', problem: 'The monthly close requires manually consolidating several files.', targetUsers: 'Finance team', expectedImpact: 'Reduce the close from 3 days to 1.', appType: 'automation', urgency: 'high', integrations: ['SAP', 'SharePoint'], requesterId: 'u_elena', department: 'Finance', status: 'approved', priority: 'high', createdAt: iso(16), linkedApplicationId: 'app_003' }),
  mkReq({ id: 'req_004', code: 'REQ-004', title: 'Invoice reconciler', problem: 'Reconciling invoices with payments is slow and error-prone.', targetUsers: 'Accounts payable', expectedImpact: 'Fewer errors and daily reconciliation.', appType: 'integration', urgency: 'medium', integrations: ['SAP'], requesterId: 'u_elena', department: 'Finance', status: 'approved', priority: 'medium', createdAt: iso(19), linkedApplicationId: 'app_004' }),
  mkReq({ id: 'req_005', code: 'REQ-005', title: 'Weekly report generator', problem: 'Weekly reports are assembled by hand every Monday.', targetUsers: 'Operations leads', expectedImpact: 'Automatic report every Monday at 8:00.', appType: 'automation', urgency: 'low', requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'low', createdAt: iso(10), linkedApplicationId: 'app_005' }),
  mkReq({ id: 'req_006', code: 'REQ-006', title: 'Policy finder', problem: 'Finding a policy means navigating several systems.', targetUsers: 'Customer support', expectedImpact: 'Unified search in seconds.', appType: 'internal_tool', urgency: 'medium', integrations: ['Policies API'], requesterId: 'u_pablo', department: 'HR', status: 'approved', priority: 'medium', createdAt: iso(5), linkedApplicationId: 'app_006' }),
  mkReq({ id: 'req_007', code: 'REQ-007', title: 'Claims dashboard', problem: 'There is no dashboard of open claims by status.', targetUsers: 'Claims team', expectedImpact: 'Visual prioritization of the claims queue.', appType: 'dashboard', urgency: 'high', integrations: ['Snowflake'], requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'high', createdAt: iso(12), linkedApplicationId: 'app_007' }),
  mkReq({ id: 'req_008', code: 'REQ-008', title: 'Customer data validator', problem: 'Customer data arrives with inconsistencies we detect too late.', targetUsers: 'Data quality', expectedImpact: 'Early detection of data errors.', appType: 'internal_tool', urgency: 'low', requesterId: 'u_elena', department: 'Finance', status: 'approved', priority: 'low', createdAt: iso(38), linkedApplicationId: 'app_008' }),
];

const applications: Application[] = [
  mkApp({
    id: 'app_001', code: 'APP-001', name: 'Operations KPI dashboard',
    description: 'Real-time dashboard with the key Operations KPIs.',
    requestId: 'req_001', requesterId: 'u_carlos', assigneeIds: ['u_luis'],
    phase: 'done', priority: 'high', appType: 'dashboard',
    tags: ['Dashboard', 'Operations'],
    repoUrl: 'https://git.internal.vsbs/app-factory/ops-kpi-dashboard',
    demoUrl: 'https://apps.internal.vsbs/ops-kpi-dashboard',
    createdAt: iso(42), phaseEnteredAt: iso(6), updatedAt: iso(6),
    uat: { requestedAt: iso(8), approvedAt: iso(6) },
    comments: [
      cmt('u_luis', 'First version deployed to the demo environment.', 13),
      cmt('u_carlos', 'Looks great! Just a minor tweak on the date filters.', 7),
    ],
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-001', 42),
      act('assignee_changed', 'u_ana', 'Assigned to Luis Romero', 41),
      act('phase_changed', 'u_luis', 'Moved to Mock Build', 30),
      act('phase_changed', 'u_luis', 'Moved to Integration Build', 12),
      act('uat_requested', 'u_luis', 'Validation requested from the requester', 8),
      act('uat_approved', 'u_carlos', 'Validation approved by the requester', 6),
    ],
  }),
  mkApp({
    id: 'app_002', code: 'APP-002', name: 'HR onboarding portal',
    description: 'Guided form for onboarding new employees.',
    requestId: 'req_002', requesterId: 'u_pablo', assigneeIds: ['u_marta'],
    phase: 'uat', priority: 'medium', appType: 'form',
    tags: ['Form', 'HR'],
    repoUrl: 'https://git.internal.vsbs/app-factory/hr-onboarding',
    demoUrl: 'https://apps.internal.vsbs/hr-onboarding',
    createdAt: iso(24), phaseEnteredAt: iso(2), updatedAt: iso(2),
    uat: { requestedAt: iso(2) },
    comments: [cmt('u_marta', 'Ready for validation, @pablo review it whenever you can.', 2)],
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-002', 24),
      act('assignee_changed', 'u_ana', 'Assigned to Marta Gil', 23),
      act('phase_changed', 'u_marta', 'Moved to Mock Build', 18),
      act('phase_changed', 'u_marta', 'Moved to UAT', 2),
      act('uat_requested', 'u_marta', 'Validation requested from the requester', 2),
    ],
  }),
  mkApp({
    id: 'app_003', code: 'APP-003', name: 'Accounting close automation',
    description: 'Automated consolidation process for the monthly close.',
    requestId: 'req_003', requesterId: 'u_elena', assigneeIds: ['u_luis', 'u_marta'],
    phase: 'integration_build', priority: 'high', appType: 'automation',
    tags: ['Automation', 'Finance'],
    repoUrl: 'https://git.internal.vsbs/app-factory/accounting-close',
    createdAt: iso(16), phaseEnteredAt: iso(9), updatedAt: iso(3),
    comments: [cmt('u_luis', 'SAP connection working, the SharePoint part is pending.', 4)],
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-003', 16),
      act('assignee_changed', 'u_ana', 'Assigned to Luis Romero and Marta Gil', 15),
      act('phase_changed', 'u_luis', 'Moved to Integration Build', 9),
    ],
  }),
  mkApp({
    id: 'app_004', code: 'APP-004', name: 'Invoice reconciler',
    description: 'Automatically reconciles invoices with their payments.',
    requestId: 'req_004', requesterId: 'u_elena', assigneeIds: ['u_marta'],
    phase: 'integration_gate', priority: 'medium', appType: 'integration',
    tags: ['Integration', 'Finance'],
    repoUrl: 'https://git.internal.vsbs/app-factory/invoice-reconciler',
    createdAt: iso(19), phaseEnteredAt: iso(4), updatedAt: iso(4),
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-004', 19),
      act('assignee_changed', 'u_ana', 'Assigned to Marta Gil', 18),
      act('phase_changed', 'u_marta', 'Moved to Integration Build', 14),
      act('phase_changed', 'u_marta', 'Moved to Integration Gate', 4),
    ],
  }),
  mkApp({
    id: 'app_005', code: 'APP-005', name: 'Weekly report generator',
    description: 'Generates and distributes the weekly Operations report.',
    requestId: 'req_005', requesterId: 'u_carlos', assigneeIds: ['u_luis'],
    phase: 'mock_build', priority: 'low', appType: 'automation',
    tags: ['Automation'],
    createdAt: iso(10), phaseEnteredAt: iso(6), updatedAt: iso(6),
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-005', 10),
      act('assignee_changed', 'u_ana', 'Assigned to Luis Romero', 7),
      act('phase_changed', 'u_luis', 'Moved to Mock Build', 6),
    ],
  }),
  mkApp({
    id: 'app_006', code: 'APP-006', name: 'Policy finder',
    description: 'Unified policy search across multiple systems.',
    requestId: 'req_006', requesterId: 'u_pablo', assigneeIds: [],
    phase: 'backlog', priority: 'medium', appType: 'internal_tool',
    tags: ['Tool'],
    createdAt: iso(5), phaseEnteredAt: iso(5), updatedAt: iso(5),
    activity: [act('application_created', 'u_ana', 'Application created from request REQ-006', 5)],
  }),
  mkApp({
    id: 'app_007', code: 'APP-007', name: 'Claims dashboard',
    description: 'Dashboard of open claims by status.',
    requestId: 'req_007', requesterId: 'u_carlos', assigneeIds: ['u_marta'],
    phase: 'mock_gate', priority: 'high', appType: 'dashboard',
    tags: ['Dashboard', 'Claims'],
    repoUrl: 'https://git.internal.vsbs/app-factory/claims-dashboard',
    createdAt: iso(12), phaseEnteredAt: iso(7), updatedAt: iso(2),
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-007', 12),
      act('assignee_changed', 'u_ana', 'Assigned to Marta Gil', 11),
      act('phase_changed', 'u_marta', 'Moved to Mock Gate', 7),
    ],
  }),
  mkApp({
    id: 'app_008', code: 'APP-008', name: 'Customer data validator',
    description: 'Validates the consistency of incoming customer data.',
    requestId: 'req_008', requesterId: 'u_elena', assigneeIds: ['u_luis'],
    phase: 'done', priority: 'low', appType: 'internal_tool',
    tags: ['Tool', 'Quality'],
    repoUrl: 'https://git.internal.vsbs/app-factory/customer-data-validator',
    demoUrl: 'https://apps.internal.vsbs/customer-data-validator',
    createdAt: iso(38), phaseEnteredAt: iso(20), updatedAt: iso(20),
    uat: { requestedAt: iso(23), approvedAt: iso(20) },
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-008', 38),
      act('phase_changed', 'u_luis', 'Moved to Integration Build', 32),
      act('uat_approved', 'u_elena', 'Validation approved by the requester', 20),
    ],
  }),
];

// ---- Open requests (no application yet) ----
const openRequests: Request[] = [
  mkReq({ id: 'req_009', code: 'REQ-009', title: 'Room booking app', problem: 'Booking rooms is done over a chat channel and there are overlaps.', targetUsers: 'The whole office', expectedImpact: 'Zero booking overlaps.', appType: 'internal_tool', urgency: 'medium', requesterId: 'u_carlos', department: 'Operations', status: 'new', createdAt: iso(2) }),
  mkReq({ id: 'req_010', code: 'REQ-010', title: 'Workplace climate survey', problem: 'We need to run an anonymous quarterly survey.', targetUsers: 'All employees', expectedImpact: 'Measure and improve the workplace climate.', appType: 'form', urgency: 'low', requesterId: 'u_pablo', department: 'HR', status: 'new', createdAt: iso(1) }),
  mkReq({ id: 'req_011', code: 'REQ-011', title: 'Low stock alerts', problem: "We don't find out about low stock until material runs out.", targetUsers: 'Procurement', expectedImpact: 'Avoid stockouts.', appType: 'automation', urgency: 'high', integrations: ['ERP'], requesterId: 'u_elena', department: 'Finance', status: 'in_triage', createdAt: iso(3) }),
  mkReq({ id: 'req_012', code: 'REQ-012', title: 'Contract viewer', problem: 'Contracts are scattered and hard to find.', targetUsers: 'Legal and Sales', expectedImpact: 'Fast access to any contract.', appType: 'internal_tool', urgency: 'medium', requesterId: 'u_carlos', department: 'Operations', status: 'in_triage', createdAt: iso(6) }),
  mkReq({ id: 'req_013', code: 'REQ-013', title: 'Supplier portal', problem: 'Suppliers have no channel to upload documentation.', targetUsers: 'Suppliers and Procurement', expectedImpact: 'Centralized document management.', appType: 'dashboard', urgency: 'medium', requesterId: 'u_elena', department: 'Finance', status: 'needs_info', triageNote: 'Pending to clarify the scope and the external access model.', createdAt: iso(9) }),
  mkReq({ id: 'req_014', code: 'REQ-014', title: 'Internal support chatbot', problem: 'The IT team gets many repetitive questions.', targetUsers: 'All employees', expectedImpact: 'Reduce tier-1 tickets.', appType: 'other', urgency: 'high', requesterId: 'u_pablo', department: 'HR', status: 'needs_info', triageNote: 'Need to define the data sources / knowledge base.', createdAt: iso(11) }),
  mkReq({ id: 'req_015', code: 'REQ-015', title: 'Payslip-to-PDF exporter', problem: 'Generating payslip PDFs is manual.', targetUsers: 'HR', expectedImpact: 'Automatic monthly export.', appType: 'automation', urgency: 'low', requesterId: 'u_pablo', department: 'HR', status: 'new', createdAt: iso(5) }),
  mkReq({ id: 'req_016', code: 'REQ-016', title: 'Sales Excel migration', problem: 'We want to replace the master sales Excel with an app.', targetUsers: 'Sales', expectedImpact: 'Centralized sales data.', appType: 'internal_tool', urgency: 'low', requesterId: 'u_carlos', department: 'Sales', status: 'rejected', triageNote: 'Duplicate of the Operations KPI dashboard (APP-001); will be covered there.', createdAt: iso(22) }),
];

export interface SeedData {
  users: User[];
  requests: Request[];
  applications: Application[];
  currentUserId: string;
}

export function createSeed(): SeedData {
  actSeq = 0;
  cmtSeq = 0;
  return {
    users: SEED_USERS,
    requests: [...approvedRequests, ...openRequests],
    applications,
    currentUserId: DEFAULT_USER_ID,
  };
}
