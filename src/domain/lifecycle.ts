// Pure lifecycle transitions. The store invokes them and persists the result.
import { newId } from '@/lib/ids';
import type {
  ActivityEvent,
  ActivityType,
  Application,
  Priority,
  Request,
} from './types';

export const nowIso = (): string => new Date().toISOString();

export function makeActivity(
  type: ActivityType,
  actorId: string,
  message: string,
): ActivityEvent {
  return { id: newId('act'), type, actorId, message, createdAt: nowIso() };
}

/** Next sequential code (REQ-007, APP-009, …) based on the existing ones. */
export function nextCode(prefix: 'REQ' | 'APP', existing: { code: string }[]): string {
  const max = existing.reduce((m, it) => {
    const n = Number(it.code.split('-')[1]);
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}

/** An approved request spawns an application in the backlog. */
export function createApplicationFromRequest(
  req: Request,
  priority: Priority,
  actorId: string,
  code: string,
): Application {
  const now = nowIso();
  return {
    id: newId('app'),
    code,
    name: req.title,
    description: req.problem,
    requestId: req.id,
    requesterId: req.requesterId,
    assigneeIds: [],
    phase: 'backlog',
    priority,
    appType: req.appType,
    tags: [],
    createdAt: now,
    updatedAt: now,
    phaseEnteredAt: now,
    uat: {},
    comments: [],
    activity: [
      makeActivity('application_created', actorId, `Application created from request ${req.code}`),
    ],
  };
}
