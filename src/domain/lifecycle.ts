// Pure lifecycle transitions. The store invokes them and persists the result.
import { newId } from '@/lib/ids';
import type {
  ActivityEvent,
  ActivityType,
  Application,
  ApplicationTeam,
  Priority,
  Request,
  Ticket,
  TicketKind,
} from './types';

export const nowIso = (): string => new Date().toISOString();

/** True when every stakeholder has signed off — the Done gate. */
export const allStakeholdersSignedOff = (a: Application): boolean =>
  a.stakeholderUserIds.every((id) => a.stakeholderSignOff.includes(id));

export function makeActivity(
  type: ActivityType,
  actorId: string,
  message: string,
): ActivityEvent {
  return { id: newId('act'), type, actorId, message, createdAt: nowIso() };
}

/** Next sequential code (REQ-007, APP-009, FEAT-002, …) based on the existing ones.
 *  Only codes sharing the same prefix count, so BUG and FEAT keep independent sequences
 *  even though they live in the same array. */
export function nextCode(prefix: string, existing: { code: string }[]): string {
  const max = existing.reduce((m, it) => {
    const [p, suffix] = it.code.split('-');
    if (p !== prefix) return m;
    const n = Number(suffix);
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}

/** An approved request spawns an application in the backlog, with the team chosen at triage. */
export function createApplicationFromRequest(
  req: Request,
  priority: Priority,
  actorId: string,
  code: string,
  team?: ApplicationTeam,
): Application {
  const now = nowIso();
  return {
    id: newId('app'),
    code,
    name: req.title,
    description: req.problem,
    requestId: req.id,
    requesterId: req.requesterId,
    leadEngineerId: team?.leadEngineerId,
    contributorIds: team?.contributorIds ?? [],
    stakeholderUserIds: team?.stakeholderUserIds ?? [],
    stakeholderSignOff: [],
    phase: 'backlog',
    priority,
    appType: req.appType,
    tags: [],
    createdAt: now,
    updatedAt: now,
    phaseEnteredAt: now,
    comments: [],
    activity: [
      makeActivity('application_created', actorId, `Application created from request ${req.code}`),
    ],
  };
}

/** The code prefix for a maintenance ticket of a given kind. */
export const ticketCodePrefix = (kind: TicketKind): string => (kind === 'bug' ? 'BUG' : 'FEAT');

/** An approved feature/bug request spawns an open maintenance ticket on its target app. */
export function createTicketFromRequest(
  req: Request,
  priority: Priority,
  actorId: string,
  code: string,
): Ticket {
  const now = nowIso();
  const kind: TicketKind = req.kind === 'bug' ? 'bug' : 'feature';
  return {
    id: newId('tkt'),
    code,
    kind,
    applicationId: req.targetApplicationId ?? '',
    requestId: req.id,
    title: req.title,
    description: req.problem,
    priority,
    status: 'backlog',
    assigneeIds: [],
    comments: [],
    activity: [
      makeActivity('ticket_created', actorId, `Ticket created from request ${req.code}`),
    ],
    createdAt: now,
    updatedAt: now,
  };
}
