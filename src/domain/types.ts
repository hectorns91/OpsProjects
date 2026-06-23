// App Factory domain model.
// Two linked entities: Request (intake/triage flow) and
// Application (the app being built, Kanban delivery flow).

export type Role = 'requester' | 'engineer' | 'manager';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  initials: string;
  avatarUrl?: string;
}

export type Urgency = 'low' | 'medium' | 'high';
export type Priority = 'low' | 'medium' | 'high';

export type AppType =
  | 'dashboard'
  | 'internal_tool'
  | 'automation'
  | 'form'
  | 'integration'
  | 'other';

export type RequestStatus =
  | 'in_triage'
  | 'needs_info'
  | 'approved'
  | 'rejected';

export type Phase =
  | 'backlog'
  | 'mock_build'
  | 'mock_gate'
  | 'integration_build'
  | 'integration_gate'
  | 'done';

// A request is one of three kinds: a brand-new application, or a feature/bug
// against an existing (delivered) application that becomes a maintenance ticket.
export type RequestKind = 'new_app' | 'feature' | 'bug';

export interface Comment {
  id: string;
  authorId: string;
  body: string;
  createdAt: string; // ISO
}

export type ActivityType =
  | 'request_created'
  | 'request_status_changed'
  | 'request_approved'
  | 'request_rejected'
  | 'application_created'
  | 'phase_changed'
  | 'assignee_changed'
  | 'ticket_created'
  | 'ticket_status_changed'
  | 'comment_added';

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  actorId: string;
  message: string;
  createdAt: string; // ISO
}

export interface Request {
  id: string;
  code: string; // REQ-001
  title: string;
  problem: string;
  targetUsers: string;
  expectedImpact: string;
  appType: AppType;
  urgency: Urgency;
  desiredDate?: string;
  integrations: string[];
  requesterId: string;
  department: string;
  status: RequestStatus;
  priority?: Priority;
  triageNote?: string;
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
  kind: RequestKind;
  /** For feature/bug: the existing application this request targets (chosen at intake). */
  targetApplicationId?: string;
  /** Set when a new-app request is approved and spawns an Application. */
  linkedApplicationId?: string;
  /** Set when a feature/bug request is approved and spawns a maintenance Ticket. */
  linkedTicketId?: string;
}

export type TicketKind = 'feature' | 'bug';
export type TicketStatus = 'backlog' | 'in_progress' | 'waiting_deploy' | 'done';

// A maintenance ticket — a feature or bug tracked against a delivered application.
// Symmetric with Application: the unit of maintenance work the factory keeps doing.
export interface Ticket {
  id: string;
  code: string; // FEAT-001 / BUG-001
  kind: TicketKind;
  applicationId: string;
  requestId: string;
  title: string;
  description: string;
  priority: Priority;
  status: TicketStatus;
  assigneeIds: string[];
  comments: Comment[];
  activity: ActivityEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  code: string; // APP-001
  name: string;
  description: string;
  requestId: string;
  requesterId: string;
  /** The one engineer responsible for building the app. */
  leadEngineerId?: string;
  /** People who review changes, approve, and otherwise contribute. */
  contributorIds: string[];
  /** People who must be consulted for a successful delivery. */
  stakeholderUserIds: string[];
  /** Stakeholder user ids already consulted / signed off. */
  stakeholderSignOff: string[];
  phase: Phase;
  priority: Priority;
  appType: AppType;
  tags: string[];
  repoUrl?: string;
  demoUrl?: string;
  createdAt: string;
  updatedAt: string;
  phaseEnteredAt: string;
  comments: Comment[];
  activity: ActivityEvent[];
}

/** Partial team assignment, applied at triage approval and edited on the app drawer. */
export interface ApplicationTeam {
  leadEngineerId?: string;
  contributorIds?: string[];
  stakeholderUserIds?: string[];
}

// "New request" form input (the current user is the requester).
export interface NewRequestInput {
  kind: RequestKind;
  title: string;
  problem: string;
  targetUsers: string;
  expectedImpact: string;
  appType: AppType;
  urgency: Urgency;
  desiredDate?: string;
  integrations: string[];
  department: string;
  /** Required for feature/bug requests — the existing app they target. */
  targetApplicationId?: string;
}

// ---- Labels and options ----

export const ROLE_LABEL: Record<Role, string> = {
  requester: 'Requester',
  engineer: 'Engineer',
  manager: 'Manager',
};

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  in_triage: 'In triage',
  needs_info: 'Needs info',
  approved: 'Approved',
  rejected: 'Rejected',
};

export const PHASE_LABEL: Record<Phase, string> = {
  backlog: 'Backlog',
  mock_build: 'Mock Build',
  mock_gate: 'Mock Gate',
  integration_build: 'Integration Build',
  integration_gate: 'Integration Gate',
  done: 'Done',
};

export const PHASE_ORDER: Phase[] = [
  'backlog',
  'mock_build',
  'mock_gate',
  'integration_build',
  'integration_gate',
  'done',
];

export const REQUEST_KIND_LABEL: Record<RequestKind, string> = {
  new_app: 'New application',
  feature: 'Feature',
  bug: 'Bug',
};

export const TICKET_KIND_LABEL: Record<TicketKind, string> = {
  feature: 'Feature',
  bug: 'Bug',
};

export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  backlog: 'Backlog',
  in_progress: 'In progress',
  waiting_deploy: 'Waiting deploy',
  done: 'Done',
};

export const TICKET_STATUS_ORDER: TicketStatus[] = [
  'backlog',
  'in_progress',
  'waiting_deploy',
  'done',
];

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const URGENCY_LABEL: Record<Urgency, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const APP_TYPE_LABEL: Record<AppType, string> = {
  dashboard: 'Dashboard',
  internal_tool: 'Internal tool',
  automation: 'Automation',
  form: 'Form',
  integration: 'Integration',
  other: 'Other',
};

export const DEPARTMENTS = [
  'Operations',
  'Finance',
  'HR',
  'Sales',
  'IT',
  'Legal',
] as const;
