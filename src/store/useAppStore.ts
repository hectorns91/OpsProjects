import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  allStakeholdersSignedOff,
  createApplicationFromRequest,
  createTicketFromRequest,
  makeActivity,
  nextCode,
  nowIso,
  ticketCodePrefix,
} from '@/domain/lifecycle';
import { newId } from '@/lib/ids';
import {
  PHASE_LABEL,
  TICKET_STATUS_LABEL,
  type Application,
  type ApplicationTeam,
  type NewRequestInput,
  type Phase,
  type Priority,
  type Request,
  type Ticket,
  type TicketStatus,
  type User,
} from '@/domain/types';
import { createSeed } from './seed';

interface DataState {
  users: User[];
  requests: Request[];
  applications: Application[];
  tickets: Ticket[];
  currentUserId: string;
}

interface Actions {
  setCurrentUser: (id: string) => void;
  resetDemo: () => void;

  // Requests
  submitRequest: (input: NewRequestInput) => Request;
  addRequestComment: (requestId: string, body: string) => void;
  setRequestPriority: (requestId: string, priority: Priority) => void;

  // Triage
  triageApprove: (
    requestId: string,
    priority: Priority,
    team?: ApplicationTeam,
  ) => Application | Ticket | undefined;
  triageReject: (requestId: string, note: string) => void;
  triageNeedInfo: (requestId: string, note: string) => void;
  /** Requester answers a 'needs_info' request, sending it back into the triage queue. */
  resubmitRequest: (requestId: string, note: string) => void;

  // Delivery (Kanban)
  moveApplicationPhase: (appId: string, toPhase: Phase) => void;
  updateApplicationTeam: (appId: string, patch: ApplicationTeam) => void;
  /** Toggle a stakeholder's "consulted / signed-off" state (the stakeholder's user id). */
  toggleStakeholderSignOff: (appId: string, userId: string) => void;
  updateApplication: (appId: string, patch: Partial<Pick<Application, 'repoUrl' | 'demoUrl' | 'description' | 'tags' | 'priority'>>) => void;
  addApplicationComment: (appId: string, body: string) => void;

  // Maintenance (tickets)
  setTicketStatus: (ticketId: string, status: TicketStatus) => void;
  assignTicket: (ticketId: string, ids: string[]) => void;
  addTicketComment: (ticketId: string, body: string) => void;
  updateTicket: (ticketId: string, patch: Partial<Pick<Ticket, 'priority'>>) => void;
}

type Store = DataState & Actions;

const mapApp = (
  apps: Application[],
  id: string,
  fn: (app: Application) => Application,
): Application[] => apps.map((a) => (a.id === id ? fn(a) : a));

const mapTicket = (
  tickets: Ticket[],
  id: string,
  fn: (ticket: Ticket) => Ticket,
): Ticket[] => tickets.map((t) => (t.id === id ? fn(t) : t));

export const useAppStore = create<Store>()(
  persist(
    (set, get) => ({
      ...createSeed(),

      setCurrentUser: (id) => set({ currentUserId: id }),
      resetDemo: () => set(createSeed()),

      submitRequest: (input) => {
        const state = get();
        // Feature/bug requests inherit the application type from their target app.
        const targetApp =
          input.kind !== 'new_app' && input.targetApplicationId
            ? state.applications.find((a) => a.id === input.targetApplicationId)
            : undefined;
        const req: Request = {
          id: newId('req'),
          code: nextCode('REQ', state.requests),
          ...input,
          appType: targetApp?.appType ?? input.appType,
          requesterId: state.currentUserId,
          status: 'in_triage',
          comments: [],
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        set({ requests: [req, ...state.requests] });
        return req;
      },

      addRequestComment: (requestId, body) => {
        const actorId = get().currentUserId;
        set({
          requests: get().requests.map((r) =>
            r.id === requestId
              ? {
                  ...r,
                  comments: [...r.comments, { id: newId('cmt'), authorId: actorId, body, createdAt: nowIso() }],
                  updatedAt: nowIso(),
                }
              : r,
          ),
        });
      },

      setRequestPriority: (requestId, priority) =>
        set({
          requests: get().requests.map((r) =>
            r.id === requestId ? { ...r, priority, updatedAt: nowIso() } : r,
          ),
        }),

      triageApprove: (requestId, priority, team) => {
        const state = get();
        const req = state.requests.find((r) => r.id === requestId);
        if (!req) return undefined;

        // Feature/bug requests become maintenance tickets on their target app;
        // new-app requests spawn an application on the delivery Kanban.
        if (req.kind !== 'new_app') {
          const code = nextCode(ticketCodePrefix(req.kind === 'bug' ? 'bug' : 'feature'), state.tickets);
          const ticket = createTicketFromRequest(req, priority, state.currentUserId, code);
          set({
            requests: state.requests.map((r) =>
              r.id === requestId
                ? { ...r, status: 'approved', priority, linkedTicketId: ticket.id, updatedAt: nowIso() }
                : r,
            ),
            tickets: [ticket, ...state.tickets],
          });
          return ticket;
        }

        const app = createApplicationFromRequest(
          req,
          priority,
          state.currentUserId,
          nextCode('APP', state.applications),
          team,
        );
        // Record the lead assignment in the app's activity (name resolvable here).
        const lead = team?.leadEngineerId ? userById(state.users, team.leadEngineerId) : undefined;
        if (lead) {
          app.activity = [
            ...app.activity,
            makeActivity('assignee_changed', state.currentUserId, `Lead engineer assigned: ${lead.name}`),
          ];
        }
        set({
          requests: state.requests.map((r) =>
            r.id === requestId
              ? { ...r, status: 'approved', priority, linkedApplicationId: app.id, updatedAt: nowIso() }
              : r,
          ),
          applications: [app, ...state.applications],
        });
        return app;
      },

      triageReject: (requestId, note) =>
        set({
          requests: get().requests.map((r) =>
            r.id === requestId ? { ...r, status: 'rejected', triageNote: note, updatedAt: nowIso() } : r,
          ),
        }),

      triageNeedInfo: (requestId, note) =>
        set({
          requests: get().requests.map((r) =>
            r.id === requestId ? { ...r, status: 'needs_info', triageNote: note, updatedAt: nowIso() } : r,
          ),
        }),

      resubmitRequest: (requestId, note) => {
        const actorId = get().currentUserId;
        set({
          requests: get().requests.map((r) =>
            r.id === requestId
              ? {
                  ...r,
                  status: 'in_triage',
                  comments: [...r.comments, { id: newId('cmt'), authorId: actorId, body: note, createdAt: nowIso() }],
                  updatedAt: nowIso(),
                }
              : r,
          ),
        });
      },

      moveApplicationPhase: (appId, toPhase) => {
        const actorId = get().currentUserId;
        set({
          applications: mapApp(get().applications, appId, (a) => {
            if (a.phase === toPhase) return a;
            // Delivery gate: an app can't reach Done until every stakeholder has signed off.
            if (toPhase === 'done' && !allStakeholdersSignedOff(a)) return a;
            const now = nowIso();
            return {
              ...a,
              phase: toPhase,
              phaseEnteredAt: now,
              updatedAt: now,
              activity: [...a.activity, makeActivity('phase_changed', actorId, `Moved to ${PHASE_LABEL[toPhase]}`)],
            };
          }),
        });
      },

      updateApplicationTeam: (appId, patch) => {
        const actorId = get().currentUserId;
        set({
          applications: mapApp(get().applications, appId, (a) => ({
            ...a,
            ...patch,
            updatedAt: nowIso(),
            activity: [...a.activity, makeActivity('assignee_changed', actorId, 'Team updated')],
          })),
        });
      },

      toggleStakeholderSignOff: (appId, userId) => {
        const actorId = get().currentUserId;
        set({
          applications: mapApp(get().applications, appId, (a) => {
            const on = a.stakeholderSignOff.includes(userId);
            return {
              ...a,
              stakeholderSignOff: on
                ? a.stakeholderSignOff.filter((id) => id !== userId)
                : [...a.stakeholderSignOff, userId],
              updatedAt: nowIso(),
              activity: [
                ...a.activity,
                makeActivity('assignee_changed', actorId, on ? 'Stakeholder sign-off reverted' : 'Stakeholder consulted'),
              ],
            };
          }),
        });
      },

      updateApplication: (appId, patch) =>
        set({
          applications: mapApp(get().applications, appId, (a) => ({ ...a, ...patch, updatedAt: nowIso() })),
        }),

      addApplicationComment: (appId, body) => {
        const actorId = get().currentUserId;
        set({
          applications: mapApp(get().applications, appId, (a) => ({
            ...a,
            comments: [...a.comments, { id: newId('cmt'), authorId: actorId, body, createdAt: nowIso() }],
            activity: [...a.activity, makeActivity('comment_added', actorId, 'Comment added')],
            updatedAt: nowIso(),
          })),
        });
      },

      setTicketStatus: (ticketId, status) => {
        const actorId = get().currentUserId;
        set({
          tickets: mapTicket(get().tickets, ticketId, (t) => ({
            ...t,
            status,
            updatedAt: nowIso(),
            activity: [
              ...t.activity,
              makeActivity('ticket_status_changed', actorId, `Status changed to ${TICKET_STATUS_LABEL[status]}`),
            ],
          })),
        });
      },

      assignTicket: (ticketId, ids) => {
        const actorId = get().currentUserId;
        set({
          tickets: mapTicket(get().tickets, ticketId, (t) => ({
            ...t,
            assigneeIds: ids,
            updatedAt: nowIso(),
            activity: [...t.activity, makeActivity('assignee_changed', actorId, 'Assignment updated')],
          })),
        });
      },

      addTicketComment: (ticketId, body) => {
        const actorId = get().currentUserId;
        set({
          tickets: mapTicket(get().tickets, ticketId, (t) => ({
            ...t,
            comments: [...t.comments, { id: newId('cmt'), authorId: actorId, body, createdAt: nowIso() }],
            activity: [...t.activity, makeActivity('comment_added', actorId, 'Comment added')],
            updatedAt: nowIso(),
          })),
        });
      },

      updateTicket: (ticketId, patch) =>
        set({
          tickets: mapTicket(get().tickets, ticketId, (t) => ({ ...t, ...patch, updatedAt: nowIso() })),
        }),
    }),
    {
      name: 'app-factory-store',
      version: 8,
      // The status/shape models changed across versions (v4: ticket states; v5: request 'new' dropped;
      // v6: seed dataset replaced; v7: Application team fields — lead/contributors/stakeholders/sign-off;
      // v8: stakeholders are people-only — dropped stakeholderDepartments, sign-off keyed by user id),
      // so any older persisted state is incompatible — drop it and reseed.
      migrate: () => createSeed(),
      partialize: (s) => ({
        users: s.users,
        requests: s.requests,
        applications: s.applications,
        tickets: s.tickets,
        currentUserId: s.currentUserId,
      }),
    },
  ),
);

// ---- Selectors / derived helpers ----
export const useCurrentUser = (): User => {
  const users = useAppStore((s) => s.users);
  const id = useAppStore((s) => s.currentUserId);
  return users.find((u) => u.id === id) ?? users[0];
};

export const userById = (users: User[], id: string): User | undefined =>
  users.find((u) => u.id === id);
