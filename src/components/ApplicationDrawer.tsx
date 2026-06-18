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
} from '@vsbs/portal-ui';
import { ExternalLink, Github } from 'lucide-react';
import { useState } from 'react';
import {
  APP_TYPE_LABEL,
  PHASE_LABEL,
  PHASE_ORDER,
  PRIORITY_LABEL,
  type Phase,
} from '@/domain/types';
import { formatDate, relativeTime } from '@/lib/format';
import { phaseVariant, priorityTone } from '@/lib/ui';
import { useAppStore, userById } from '@/store/useAppStore';
import { Comments } from './Comments';
import { Drawer } from './Drawer';

const phaseOptions = PHASE_ORDER.map((p) => ({ value: p, label: PHASE_LABEL[p] }));

export function ApplicationDrawer({ appId, onClose }: { appId: string | null; onClose: () => void }) {
  const app = useAppStore((s) => (appId ? s.applications.find((a) => a.id === appId) ?? null : null));
  const users = useAppStore((s) => s.users);
  const assignEngineers = useAppStore((s) => s.assignEngineers);
  const moveApplicationPhase = useAppStore((s) => s.moveApplicationPhase);
  const addApplicationComment = useAppStore((s) => s.addApplicationComment);
  const [tab, setTab] = useState('comentarios');

  const engineers = users.filter((u) => u.role === 'engineer');
  const requester = app ? userById(users, app.requesterId) : undefined;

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

          <div className="space-y-2">
            <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Assigned engineers</h4>
            <div className="flex flex-wrap gap-2">
              {engineers.map((e) => {
                const on = app.assigneeIds.includes(e.id);
                return (
                  <button
                    key={e.id}
                    onClick={() =>
                      assignEngineers(
                        app.id,
                        on ? app.assigneeIds.filter((id) => id !== e.id) : [...app.assigneeIds, e.id],
                      )
                    }
                    className={cn(
                      'flex items-center gap-2 rounded-full border px-2 py-1 text-sm transition-colors',
                      on ? 'border-accent bg-accent/15 text-accent' : 'border-border text-muted-foreground hover:bg-surface-2',
                    )}
                  >
                    <Avatar size="sm" initials={e.initials} alt={e.name} />
                    {e.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Move to phase</span>
            <SearchableSelect
              options={phaseOptions}
              value={app.phase}
              onChange={(v) => moveApplicationPhase(app.id, v as Phase)}
              searchable={false}
              className="w-48"
            />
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

          {app.uat.requestedAt ? (
            <div className="rounded-lg border border-border bg-surface-2 p-3 text-sm">
              <div className="font-medium">Requester validation</div>
              <p className="text-muted-foreground">
                Requested {relativeTime(app.uat.requestedAt)}
                {app.uat.approvedAt ? ` · approved ${relativeTime(app.uat.approvedAt)}` : ' · pending'}
              </p>
              {app.uat.feedback ? (
                <p className="mt-1 text-warning">Feedback: {app.uat.feedback}</p>
              ) : null}
            </div>
          ) : null}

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
