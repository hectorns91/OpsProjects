import {
  Avatar,
  Badge,
  KeyValue,
  SearchableSelect,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  buttonVariants,
  cn,
} from '@vsbs/nocturne-ui';
import { Bug, Check, ExternalLink, Github, Lock, Sparkles, Wrench } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  APP_TYPE_LABEL,
  PHASE_LABEL,
  PHASE_ORDER,
  PRIORITY_LABEL,
  type Application,
  type Phase,
  type User,
} from '@/domain/types';
import { isOpenTicket } from '@/domain/kpis';
import { allStakeholdersSignedOff } from '@/domain/lifecycle';
import { formatDate, relativeTime } from '@/lib/format';
import { phaseVariant, priorityTone } from '@/lib/ui';
import { useAppStore, userById } from '@/store/useAppStore';
import { Comments } from './Comments';
import { Drawer } from './Drawer';
import { TeamFields } from './team/TeamFields';

const phaseOptions = PHASE_ORDER.map((p) => ({ value: p, label: PHASE_LABEL[p] }));

/** Stakeholder consultation checklist — every entry must be signed off before the app can ship. */
function StakeholderSignOff({
  app,
  users,
  onToggle,
}: {
  app: Application;
  users: User[];
  onToggle: (userId: string) => void;
}) {
  const ids = app.stakeholderUserIds;
  if (ids.length === 0) {
    return <p className="text-sm text-faint">No stakeholders defined for this app.</p>;
  }
  const consulted = ids.filter((id) => app.stakeholderSignOff.includes(id)).length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          Stakeholder sign-off
        </h4>
        <span className="font-mono text-[11px] tabular text-muted-foreground">
          consulted {consulted} / {ids.length}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {ids.map((id) => {
          const u = userById(users, id);
          const on = app.stakeholderSignOff.includes(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => onToggle(id)}
              className={cn(
                'flex items-center gap-2 rounded-full border px-2 py-1 text-sm transition-colors',
                on
                  ? 'border-accent bg-accent/15 text-accent'
                  : 'border-border text-muted-foreground hover:bg-surface-2',
              )}
            >
              <span
                className={cn(
                  'grid size-4 place-items-center rounded-full border',
                  on ? 'border-accent bg-accent text-accent-foreground' : 'border-muted-foreground/40',
                )}
              >
                {on ? <Check className="size-3" /> : null}
              </span>
              <Avatar size="sm" initials={u?.initials} alt={u?.name} />
              {u?.name ?? id}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ApplicationDrawer({ appId, onClose }: { appId: string | null; onClose: () => void }) {
  const app = useAppStore((s) => (appId ? s.applications.find((a) => a.id === appId) ?? null : null));
  const users = useAppStore((s) => s.users);
  const tickets = useAppStore((s) => s.tickets);
  const updateApplicationTeam = useAppStore((s) => s.updateApplicationTeam);
  const toggleStakeholderSignOff = useAppStore((s) => s.toggleStakeholderSignOff);
  const moveApplicationPhase = useAppStore((s) => s.moveApplicationPhase);
  const addApplicationComment = useAppStore((s) => s.addApplicationComment);
  const navigate = useNavigate();
  const [tab, setTab] = useState('comentarios');

  const requester = app ? userById(users, app.requesterId) : undefined;
  const appTickets = app ? tickets.filter((t) => t.applicationId === app.id) : [];
  const openBugs = appTickets.filter((t) => t.kind === 'bug' && isOpenTicket(t)).length;
  const openFeatures = appTickets.filter((t) => t.kind === 'feature' && isOpenTicket(t)).length;

  return (
    <Drawer
      open={app != null}
      onClose={onClose}
      width="w-full max-w-xl"
      title={
        app ? (
          <span className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">{app.code}</span>
            <span className="truncate">{app.name}</span>
          </span>
        ) : (
          ''
        )
      }
    >
      {app ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <KeyValue label="Requester">
              <span className="flex items-center gap-2">
                <Avatar size="sm" initials={requester?.initials} alt={requester?.name} />
                {requester?.name ?? '—'}
              </span>
            </KeyValue>
            <KeyValue label="Phase">
              <Badge variant={phaseVariant[app.phase]}>{PHASE_LABEL[app.phase]}</Badge>
            </KeyValue>
            <KeyValue label="Priority">
              <Tag tone={priorityTone[app.priority]}>{PRIORITY_LABEL[app.priority]}</Tag>
            </KeyValue>
            <KeyValue label="Type">{APP_TYPE_LABEL[app.appType]}</KeyValue>
            <KeyValue label="Created">{formatDate(app.createdAt)}</KeyValue>
            <KeyValue label="In this phase">{relativeTime(app.phaseEnteredAt)}</KeyValue>
          </div>

          <p className="text-sm text-muted-foreground">{app.description}</p>

          {(app.repoUrl || app.demoUrl) && (
            <div className="flex flex-wrap gap-2">
              {app.repoUrl ? (
                <a
                  href={app.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                >
                  <Github className="mr-2 size-4" />
                  Repository
                </a>
              ) : null}
              {app.demoUrl ? (
                <a
                  href={app.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                >
                  <ExternalLink className="mr-2 size-4" />
                  Demo
                </a>
              ) : null}
            </div>
          )}

          <TeamFields
            users={users}
            team={{
              leadEngineerId: app.leadEngineerId,
              contributorIds: app.contributorIds,
              stakeholderUserIds: app.stakeholderUserIds,
            }}
            onChange={(patch) => updateApplicationTeam(app.id, patch)}
          />

          <StakeholderSignOff app={app} users={users} onToggle={(key) => toggleStakeholderSignOff(app.id, key)} />

          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Move to phase</span>
              <SearchableSelect
                options={
                  allStakeholdersSignedOff(app)
                    ? phaseOptions
                    : phaseOptions.filter((o) => o.value !== 'done')
                }
                value={app.phase}
                onChange={(v) => moveApplicationPhase(app.id, v as Phase)}
                searchable={false}
                className="w-48"
              />
            </div>
            {!allStakeholdersSignedOff(app) ? (
              <p className="flex items-center gap-1.5 text-xs text-faint">
                <Lock className="size-3" />
                All stakeholders must sign off before delivery.
              </p>
            ) : null}
          </div>

          {app.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {app.tags.map((t) => (
                <Tag key={t} tone="muted">
                  {t}
                </Tag>
              ))}
            </div>
          ) : null}

          <button
            onClick={() => navigate('/kanban?view=maintenance')}
            className="flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-surface-2 p-3 text-left text-sm transition-colors hover:border-muted-foreground/40"
          >
            <span className="flex items-center gap-2 font-medium">
              <Wrench className="size-4 text-muted-foreground" />
              Maintenance board
            </span>
            <span className="flex items-center gap-3 text-muted-foreground">
              {appTickets.length === 0 ? (
                <span>No tickets</span>
              ) : (
                <>
                  <span className="flex items-center gap-1">
                    <Bug className="size-3.5" />
                    {openBugs} open
                  </span>
                  <span className="flex items-center gap-1">
                    <Sparkles className="size-3.5" />
                    {openFeatures} open
                  </span>
                </>
              )}
            </span>
          </button>

          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="comentarios" count={app.comments.length}>
                Comments
              </TabsTrigger>
              <TabsTrigger value="actividad" count={app.activity.length}>
                Activity
              </TabsTrigger>
            </TabsList>
            <TabsContent value="comentarios" className="pt-3">
              <Comments comments={app.comments} onAdd={(body) => addApplicationComment(app.id, body)} />
            </TabsContent>
            <TabsContent value="actividad" className="space-y-3 pt-3">
              {[...app.activity].reverse().map((ev) => {
                const u = userById(users, ev.actorId);
                return (
                  <div key={ev.id} className="flex gap-3 text-sm">
                    <div className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                    <div>
                      <span className="text-foreground">{ev.message}</span>
                      <div className="text-xs text-muted-foreground">
                        {u?.name} · {relativeTime(ev.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </TabsContent>
          </Tabs>
        </div>
      ) : null}
    </Drawer>
  );
}
