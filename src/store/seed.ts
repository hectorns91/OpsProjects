import type { ActivityEvent, Application, Comment, Request, Ticket, User } from '@/domain/types';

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
type ReqSeed = Omit<Request, 'integrations' | 'comments' | 'updatedAt' | 'kind'> &
  Partial<Pick<Request, 'integrations' | 'comments' | 'updatedAt' | 'kind'>>;
const mkReq = (r: ReqSeed): Request => ({
  ...r,
  kind: r.kind ?? 'new_app',
  integrations: r.integrations ?? [],
  comments: r.comments ?? [],
  updatedAt: r.updatedAt ?? r.createdAt,
});

type AppTeamArrays = 'contributorIds' | 'stakeholderUserIds' | 'stakeholderSignOff';
type AppSeed = Omit<Application, 'tags' | AppTeamArrays | 'comments' | 'activity' | 'updatedAt' | 'phaseEnteredAt'> &
  Partial<Pick<Application, 'tags' | AppTeamArrays | 'comments' | 'activity' | 'updatedAt' | 'phaseEnteredAt'>>;
const mkApp = (a: AppSeed): Application => ({
  ...a,
  tags: a.tags ?? [],
  contributorIds: a.contributorIds ?? [],
  stakeholderUserIds: a.stakeholderUserIds ?? [],
  stakeholderSignOff: a.stakeholderSignOff ?? [],
  comments: a.comments ?? [],
  activity: a.activity ?? [],
  updatedAt: a.updatedAt ?? a.createdAt,
  phaseEnteredAt: a.phaseEnteredAt ?? a.createdAt,
});

type TicketSeed = Omit<Ticket, 'assigneeIds' | 'comments' | 'activity' | 'updatedAt'> &
  Partial<Pick<Ticket, 'assigneeIds' | 'comments' | 'activity' | 'updatedAt'>>;
const mkTicket = (t: TicketSeed): Ticket => ({
  ...t,
  assigneeIds: t.assigneeIds ?? [],
  comments: t.comments ?? [],
  activity: t.activity ?? [],
  updatedAt: t.updatedAt ?? t.createdAt,
});

// ---- Approved new-app requests + their applications (7 pairs, delivery Kanban) ----
const approvedRequests: Request[] = [
  mkReq({ id: 'req_001', code: 'REQ-001', title: 'Operations Platform', problem: 'Operational tooling is fragmented across scripts and spreadsheets with no single front door.', targetUsers: 'Platform and operations teams', expectedImpact: 'One platform for day-to-day operations workflows.', appType: 'internal_tool', urgency: 'high', integrations: ['Snowflake', 'Internal APIs'], requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'high', createdAt: iso(64), linkedApplicationId: 'app_001' }),
  mkReq({ id: 'req_002', code: 'REQ-002', title: 'Portals UI', problem: 'Each internal portal ships its own look and navigation; users relearn every app.', targetUsers: 'All internal app users', expectedImpact: 'A consistent UI shell shared across portals.', appType: 'internal_tool', urgency: 'high', requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'high', createdAt: iso(58), linkedApplicationId: 'app_002' }),
  mkReq({ id: 'req_003', code: 'REQ-003', title: 'Solutions Factory', problem: 'Spinning up a new internal app is a manual, inconsistent process.', targetUsers: 'Engineering', expectedImpact: 'Standardized scaffolding and delivery of internal solutions.', appType: 'internal_tool', urgency: 'medium', requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'high', createdAt: iso(30), linkedApplicationId: 'app_003' }),
  mkReq({ id: 'req_004', code: 'REQ-004', title: 'SecOps Portal', problem: 'Security operations track findings and incidents across disconnected tools.', targetUsers: 'Security operations', expectedImpact: 'Single pane for SecOps triage and response.', appType: 'dashboard', urgency: 'high', integrations: ['SIEM', 'Ticketing'], requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'high', createdAt: iso(26), linkedApplicationId: 'app_004' }),
  mkReq({ id: 'req_005', code: 'REQ-005', title: 'CMDB', problem: 'There is no authoritative inventory of services and their owners.', targetUsers: 'Platform and operations', expectedImpact: 'Trusted configuration management database.', appType: 'internal_tool', urgency: 'medium', requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'medium', createdAt: iso(22), linkedApplicationId: 'app_005' }),
  mkReq({ id: 'req_006', code: 'REQ-006', title: 'Pagerduty / Dynatrace / Devops Agent Integration', problem: 'Alerting, observability and pipelines are wired by hand per service.', targetUsers: 'On-call and platform engineers', expectedImpact: 'Turnkey integration of PagerDuty, Dynatrace and the DevOps agent.', appType: 'integration', urgency: 'high', integrations: ['PagerDuty', 'Dynatrace', 'Azure DevOps'], requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'high', createdAt: iso(18), linkedApplicationId: 'app_006' }),
  mkReq({ id: 'req_007', code: 'REQ-007', title: 'FinOps', problem: 'Cloud spend is reviewed monthly from raw exports with no ownership view.', targetUsers: 'Finance and engineering leads', expectedImpact: 'Continuous visibility into cost by team and service.', appType: 'dashboard', urgency: 'medium', integrations: ['AWS Cost Explorer'], requesterId: 'u_elena', department: 'Finance', status: 'approved', priority: 'medium', createdAt: iso(12), linkedApplicationId: 'app_007' }),
];

const applications: Application[] = [
  mkApp({
    id: 'app_001', code: 'APP-001', name: 'Operations Platform',
    description: 'Unified front door for day-to-day operations workflows.',
    requestId: 'req_001', requesterId: 'u_carlos',
    leadEngineerId: 'u_luis', contributorIds: ['u_marta'],
    stakeholderUserIds: ['u_carlos', 'u_pablo'],
    stakeholderSignOff: ['u_carlos', 'u_pablo'],
    phase: 'done', priority: 'high', appType: 'internal_tool',
    tags: ['Platform', 'Operations'],
    repoUrl: 'https://git.internal.vsbs/app-factory/operations-platform',
    demoUrl: 'https://apps.internal.vsbs/operations-platform',
    createdAt: iso(64), phaseEnteredAt: iso(14), updatedAt: iso(14),
    comments: [
      cmt('u_luis', 'Production rollout complete, monitoring is green.', 13),
      cmt('u_carlos', 'Great — the team is already living in it daily.', 11),
    ],
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-001', 64),
      act('assignee_changed', 'u_ana', 'Assigned to Luis Romero', 63),
      act('phase_changed', 'u_luis', 'Moved to Mock Build', 50),
      act('phase_changed', 'u_luis', 'Moved to Integration Build', 30),
      act('phase_changed', 'u_luis', 'Moved to Done', 14),
    ],
  }),
  mkApp({
    id: 'app_002', code: 'APP-002', name: 'Portals UI',
    description: 'Shared UI shell and navigation for internal portals.',
    requestId: 'req_002', requesterId: 'u_carlos',
    leadEngineerId: 'u_marta', contributorIds: ['u_luis'],
    stakeholderUserIds: ['u_carlos'],
    stakeholderSignOff: ['u_carlos'],
    phase: 'done', priority: 'high', appType: 'internal_tool',
    tags: ['UI', 'Platform'],
    repoUrl: 'https://git.internal.vsbs/app-factory/portals-ui',
    demoUrl: 'https://apps.internal.vsbs/portals-ui',
    createdAt: iso(58), phaseEnteredAt: iso(9), updatedAt: iso(9),
    comments: [cmt('u_marta', 'Design system adopted by the first three portals.', 8)],
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-002', 58),
      act('assignee_changed', 'u_ana', 'Assigned to Marta Gil', 57),
      act('phase_changed', 'u_marta', 'Moved to Mock Build', 44),
      act('phase_changed', 'u_marta', 'Moved to Integration Build', 24),
      act('phase_changed', 'u_marta', 'Moved to Done', 9),
    ],
  }),
  mkApp({
    id: 'app_003', code: 'APP-003', name: 'Solutions Factory',
    description: 'Standardized scaffolding and delivery for new internal apps.',
    requestId: 'req_003', requesterId: 'u_carlos',
    leadEngineerId: 'u_luis', contributorIds: ['u_marta'],
    stakeholderUserIds: ['u_carlos', 'u_elena'],
    stakeholderSignOff: ['u_carlos'],
    phase: 'mock_gate', priority: 'high', appType: 'internal_tool',
    tags: ['Platform', 'Tooling'],
    repoUrl: 'https://git.internal.vsbs/app-factory/solutions-factory',
    createdAt: iso(30), phaseEnteredAt: iso(5), updatedAt: iso(3),
    comments: [cmt('u_luis', 'Mock approved internally, polishing the generator templates.', 3)],
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-003', 30),
      act('assignee_changed', 'u_ana', 'Assigned to Luis Romero', 29),
      act('phase_changed', 'u_luis', 'Moved to Mock Build', 20),
      act('phase_changed', 'u_luis', 'Moved to Mock Gate', 5),
    ],
  }),
  mkApp({
    id: 'app_004', code: 'APP-004', name: 'SecOps Portal',
    description: 'Single pane for security operations triage and response.',
    requestId: 'req_004', requesterId: 'u_carlos',
    leadEngineerId: 'u_marta', contributorIds: ['u_luis'],
    stakeholderUserIds: ['u_carlos'],
    phase: 'integration_build', priority: 'high', appType: 'dashboard',
    tags: ['Security', 'Dashboard'],
    repoUrl: 'https://git.internal.vsbs/app-factory/secops-portal',
    createdAt: iso(26), phaseEnteredAt: iso(6), updatedAt: iso(2),
    comments: [cmt('u_marta', 'Wiring the SIEM feed; ticketing sync is next.', 2)],
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-004', 26),
      act('assignee_changed', 'u_ana', 'Assigned to Marta Gil', 25),
      act('phase_changed', 'u_marta', 'Moved to Mock Gate', 16),
      act('phase_changed', 'u_marta', 'Moved to Integration Build', 6),
    ],
  }),
  mkApp({
    id: 'app_005', code: 'APP-005', name: 'CMDB',
    description: 'Authoritative inventory of services and their owners.',
    requestId: 'req_005', requesterId: 'u_carlos',
    leadEngineerId: 'u_luis',
    stakeholderUserIds: ['u_carlos', 'u_pablo'],
    phase: 'mock_gate', priority: 'medium', appType: 'internal_tool',
    tags: ['Platform', 'Inventory'],
    repoUrl: 'https://git.internal.vsbs/app-factory/cmdb',
    createdAt: iso(22), phaseEnteredAt: iso(4), updatedAt: iso(4),
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-005', 22),
      act('assignee_changed', 'u_ana', 'Assigned to Luis Romero', 21),
      act('phase_changed', 'u_luis', 'Moved to Mock Build', 13),
      act('phase_changed', 'u_luis', 'Moved to Mock Gate', 4),
    ],
  }),
  mkApp({
    id: 'app_006', code: 'APP-006', name: 'Pagerduty / Dynatrace / Devops Agent Integration',
    description: 'Turnkey integration of PagerDuty, Dynatrace and the DevOps agent.',
    requestId: 'req_006', requesterId: 'u_carlos',
    leadEngineerId: 'u_luis', contributorIds: ['u_marta'],
    stakeholderUserIds: ['u_carlos', 'u_elena'],
    stakeholderSignOff: ['u_carlos'],
    phase: 'integration_build', priority: 'high', appType: 'integration',
    tags: ['Integration', 'Observability'],
    repoUrl: 'https://git.internal.vsbs/app-factory/devops-agent-integration',
    createdAt: iso(18), phaseEnteredAt: iso(3), updatedAt: iso(1),
    comments: [cmt('u_luis', 'PagerDuty + Dynatrace flowing; finishing the DevOps agent hooks.', 1)],
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-006', 18),
      act('assignee_changed', 'u_ana', 'Assigned to Luis Romero and Marta Gil', 17),
      act('phase_changed', 'u_luis', 'Moved to Mock Gate', 10),
      act('phase_changed', 'u_luis', 'Moved to Integration Build', 3),
    ],
  }),
  mkApp({
    id: 'app_007', code: 'APP-007', name: 'FinOps',
    description: 'Continuous visibility into cloud cost by team and service.',
    requestId: 'req_007', requesterId: 'u_elena',
    leadEngineerId: 'u_marta',
    stakeholderUserIds: ['u_elena'],
    phase: 'mock_build', priority: 'medium', appType: 'dashboard',
    tags: ['Dashboard', 'Finance'],
    repoUrl: 'https://git.internal.vsbs/app-factory/finops',
    createdAt: iso(12), phaseEnteredAt: iso(5), updatedAt: iso(5),
    activity: [
      act('application_created', 'u_ana', 'Application created from request REQ-007', 12),
      act('assignee_changed', 'u_ana', 'Assigned to Marta Gil', 9),
      act('phase_changed', 'u_marta', 'Moved to Mock Build', 5),
    ],
  }),
];

// ---- Maintenance requests (feature/bug on delivered apps) ----
// The delivered apps (Operations Platform, Portals UI) accrue maintenance work,
// approved into the tickets below.
const maintenanceRequests: Request[] = [
  mkReq({ id: 'req_008', code: 'REQ-008', kind: 'bug', targetApplicationId: 'app_001', title: 'Jobs panel shows stale status after midnight', problem: 'After 00:00 the operations jobs panel keeps yesterday\'s run states until a manual refresh.', appType: 'internal_tool', urgency: 'high', targetUsers: 'Operations team', expectedImpact: 'Accurate overnight job status.', requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'high', linkedTicketId: 'tkt_001', createdAt: iso(6) }),
  mkReq({ id: 'req_009', code: 'REQ-009', kind: 'feature', targetApplicationId: 'app_001', title: 'Bulk re-run for failed jobs', problem: 'Re-running failed jobs one by one is slow during an incident.', appType: 'internal_tool', urgency: 'medium', targetUsers: 'Operations team', expectedImpact: 'Faster recovery from batch failures.', requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'medium', linkedTicketId: 'tkt_002', createdAt: iso(8) }),
  mkReq({ id: 'req_010', code: 'REQ-010', kind: 'bug', targetApplicationId: 'app_002', title: 'Nav drawer overlaps content on tablet widths', problem: 'At ~900px the Portals UI nav drawer sits on top of the page content instead of pushing it.', appType: 'internal_tool', urgency: 'high', targetUsers: 'All internal app users', expectedImpact: 'Correct layout across breakpoints.', requesterId: 'u_carlos', department: 'Operations', status: 'approved', priority: 'high', linkedTicketId: 'tkt_003', createdAt: iso(9) }),
];

// ---- Open requests in triage (new-app intake, no application yet) ----
const openRequests: Request[] = [
  mkReq({ id: 'req_011', code: 'REQ-011', title: 'vsbs On boarding', problem: 'Onboarding new vsbs teams and services is a manual checklist passed around over email.', targetUsers: 'Platform and new teams', expectedImpact: 'Guided, traceable onboarding into the platform.', appType: 'form', urgency: 'high', requesterId: 'u_pablo', department: 'HR', status: 'in_triage', createdAt: iso(2) }),
  mkReq({ id: 'req_012', code: 'REQ-012', title: 'Active Batch replacement', problem: 'The legacy ActiveBatch scheduler is hard to maintain and lacks visibility.', targetUsers: 'Operations and platform teams', expectedImpact: 'Modern, observable batch scheduling.', appType: 'automation', urgency: 'high', integrations: ['ActiveBatch'], requesterId: 'u_carlos', department: 'Operations', status: 'in_triage', createdAt: iso(3) }),
  mkReq({ id: 'req_013', code: 'REQ-013', title: 'Data governance', problem: 'Data ownership, classification and access policies live in scattered documents.', targetUsers: 'Data and compliance teams', expectedImpact: 'Central catalog and enforced governance policies.', appType: 'internal_tool', urgency: 'medium', requesterId: 'u_elena', department: 'Finance', status: 'in_triage', createdAt: iso(4) }),
  mkReq({ id: 'req_014', code: 'REQ-014', title: 'Bedrock AgentCore Integration ( Zd, Dyna, Etc )', problem: 'We want Bedrock AgentCore wired to operational sources (Zendesk, Dynatrace, etc.) for assisted triage.', targetUsers: 'Support and operations', expectedImpact: 'AI-assisted triage grounded in live operational data.', appType: 'integration', urgency: 'high', integrations: ['Amazon Bedrock', 'Zendesk', 'Dynatrace'], requesterId: 'u_carlos', department: 'Operations', status: 'in_triage', createdAt: iso(1) }),
];

// ---- Maintenance tickets (approved feature/bug requests) ----
const tickets: Ticket[] = [
  mkTicket({
    id: 'tkt_001', code: 'BUG-001', kind: 'bug', applicationId: 'app_001', requestId: 'req_008',
    title: 'Jobs panel shows stale status after midnight',
    description: 'After 00:00 the operations jobs panel keeps yesterday\'s run states until a manual refresh.',
    priority: 'high', status: 'in_progress', assigneeIds: ['u_luis'],
    createdAt: iso(6), updatedAt: iso(1),
    comments: [cmt('u_luis', 'Reproduced — the cache TTL rolls over a day late. Fixing the boundary.', 1)],
    activity: [
      act('ticket_created', 'u_ana', 'Ticket created from request REQ-008', 6),
      act('assignee_changed', 'u_ana', 'Assigned to Luis Romero', 5),
      act('ticket_status_changed', 'u_luis', 'Status changed to In progress', 1),
    ],
  }),
  mkTicket({
    id: 'tkt_002', code: 'FEAT-001', kind: 'feature', applicationId: 'app_001', requestId: 'req_009',
    title: 'Bulk re-run for failed jobs',
    description: 'Select multiple failed jobs and re-run them in one action.',
    priority: 'medium', status: 'backlog', assigneeIds: [],
    createdAt: iso(8), updatedAt: iso(8),
    activity: [act('ticket_created', 'u_ana', 'Ticket created from request REQ-009', 8)],
  }),
  mkTicket({
    id: 'tkt_003', code: 'BUG-002', kind: 'bug', applicationId: 'app_002', requestId: 'req_010',
    title: 'Nav drawer overlaps content on tablet widths',
    description: 'At ~900px the Portals UI nav drawer overlaps page content instead of pushing it.',
    priority: 'high', status: 'done', assigneeIds: ['u_marta'],
    createdAt: iso(9), updatedAt: iso(3),
    comments: [cmt('u_marta', 'Breakpoint threshold was off by one tier — fixed and deployed.', 3)],
    activity: [
      act('ticket_created', 'u_ana', 'Ticket created from request REQ-010', 9),
      act('assignee_changed', 'u_ana', 'Assigned to Marta Gil', 8),
      act('ticket_status_changed', 'u_marta', 'Status changed to In progress', 6),
      act('ticket_status_changed', 'u_marta', 'Status changed to Done', 3),
    ],
  }),
];

export interface SeedData {
  users: User[];
  requests: Request[];
  applications: Application[];
  tickets: Ticket[];
  currentUserId: string;
}

export function createSeed(): SeedData {
  actSeq = 0;
  cmtSeq = 0;
  return {
    users: SEED_USERS,
    requests: [...approvedRequests, ...maintenanceRequests, ...openRequests],
    applications,
    tickets,
    currentUserId: DEFAULT_USER_ID,
  };
}
