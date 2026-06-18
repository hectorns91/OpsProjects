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
  | 'new'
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
  | 'uat'
  | 'done';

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
  | 'uat_requested'
  | 'uat_approved'
  | 'uat_rejected'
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
  linkedApplicationId?: string;
}

export interface UatInfo {
  requestedAt?: string;
  approvedAt?: string;
  feedback?: string;
}

export interface Application {
  id: string;
  code: string; // APP-001
  name: string;
  description: string;
  requestId: string;
  requesterId: string;
  assigneeIds: string[];
  phase: Phase;
  priority: Priority;
  appType: AppType;
  tags: string[];
  repoUrl?: string;
  demoUrl?: string;
  createdAt: string;
  updatedAt: string;
  phaseEnteredAt: string;
  uat: UatInfo;
  comments: Comment[];
  activity: ActivityEvent[];
}

// "New request" form input (the current user is the requester).
export interface NewRequestInput {
  title: string;
  problem: string;
  targetUsers: string;
  expectedImpact: string;
  appType: AppType;
  urgency: Urgency;
  desiredDate?: string;
  integrations: string[];
  department: string;
}

// ---- Labels and options ----

export const ROLE_LABEL: Record<Role, string> = {
  requester: 'Requester',
  engineer: 'Engineer',
  manager: 'Manager',
};

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  new: 'New',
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
  uat: 'UAT',
  done: 'Done',
};

export const PHASE_ORDER: Phase[] = [
  'backlog',
  'mock_build',
  'mock_gate',
  'integration_build',
  'integration_gate',
  'uat',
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
