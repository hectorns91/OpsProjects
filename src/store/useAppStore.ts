import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  createApplicationFromRequest,
  makeActivity,
  nextCode,
  nowIso,
} from '@/domain/lifecycle';
import { newId } from '@/lib/ids';
import {
  PHASE_LABEL,
  type Application,
  type NewRequestInput,
  type Phase,
  type Priority,
  type Request,
  type User,
} from '@/domain/types';
import { createSeed } from './seed';

interface DataState {
  users: User[];
  requests: Request[];
  applications: Application[];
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
  triageApprove: (requestId: string, priority: Priority) => Application | undefined;
  triageReject: (requestId: string, note: string) => void;
  triageNeedInfo: (requestId: string, note: string) => void;

  // Delivery (Kanban)
  moveApplicationPhase: (appId: string, toPhase: Phase) => void;
  assignEngineers: (appId: string, ids: string[]) => void;
  updateApplication: (appId: string, patch: Partial<Pick<Application, 'repoUrl' | 'demoUrl' | 'description' | 'tags' | 'priority'>>) => void;
  addApplicationComment: (appId: string, body: string) => void;

  // Validation (UAT)
  approveUat: (appId: string) => void;
  rejectUat: (appId: string, feedback: string) => void;
}

type Store = DataState & Actions;

const mapApp = (
  apps: Application[],
  id: string,
  fn: (app: Application) => Application,
): Application[] => apps.map((a) => (a.id === id ? fn(a) : a));

export const useAppStore = create<Store>()(
  persist(
    (set, get) => ({
      ...createSeed(),

      setCurrentUser: (id) => set({ currentUserId: id }),
      resetDemo: () => set(createSeed()),

      submitRequest: (input) => {
        const state = get();
        const req: Request = {
          id: newId('req'),
          code: nextCode('REQ', state.requests),
          ...input,
          requesterId: state.currentUserId,
          status: 'new',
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

      triageApprove: (requestId, priority) => {
        const state = get();
        const req = state.requests.find((r) => r.id === requestId);
        if (!req) return undefined;
        const app = createApplicationFromRequest(req, priority, state.currentUserId, nextCode('APP', state.applications));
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

      moveApplicationPhase: (appId, toPhase) => {
        const actorId = get().currentUserId;
        set({
          applications: mapApp(get().applications, appId, (a) => {
            if (a.phase === toPhase) return a;
            const now = nowIso();
            const activity = [...a.activity, makeActivity('phase_changed', actorId, `Moved to ${PHASE_LABEL[toPhase]}`)];
            const entersUat = toPhase === 'uat' && !a.uat.requestedAt;
            return {
              ...a,
              phase: toPhase,
              phaseEnteredAt: now,
              updatedAt: now,
              uat: entersUat ? { ...a.uat, requestedAt: now } : a.uat,
              activity: entersUat
                ? [...activity, makeActivity('uat_requested', actorId, 'Validation requested from the requester')]
                : activity,
            };
          }),
        });
      },

      assignEngineers: (appId, ids) => {
        const actorId = get().currentUserId;
        set({
          applications: mapApp(get().applications, appId, (a) => ({
            ...a,
            assigneeIds: ids,
            updatedAt: nowIso(),
            activity: [...a.activity, makeActivity('assignee_changed', actorId, 'Assignment updated')],
          })),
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

      approveUat: (appId) => {
        const actorId = get().currentUserId;
        const now = nowIso();
        set({
          applications: mapApp(get().applications, appId, (a) => ({
            ...a,
            phase: 'done',
            phaseEnteredAt: now,
            updatedAt: now,
            uat: { ...a.uat, approvedAt: now },
            activity: [...a.activity, makeActivity('uat_approved', actorId, 'Validation approved by the requester')],
          })),
        });
      },

      rejectUat: (appId, feedback) => {
        const actorId = get().currentUserId;
        const now = nowIso();
        set({
          applications: mapApp(get().applications, appId, (a) => ({
            ...a,
            phase: 'integration_build',
            phaseEnteredAt: now,
            updatedAt: now,
            uat: { ...a.uat, feedback },
            activity: [...a.activity, makeActivity('uat_rejected', actorId, `Returned with feedback: ${feedback}`)],
          })),
        });
      },
    }),
    {
      name: 'app-factory-store',
      version: 2,
      partialize: (s) => ({
        users: s.users,
        requests: s.requests,
        applications: s.applications,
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
