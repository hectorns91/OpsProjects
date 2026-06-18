import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  PageShell,
  Tag,
} from '@vsbs/portal-ui';
import { BadgeCheck, Check, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  PHASE_LABEL,
  type Application,
  type User,
} from '@/domain/types';
import { relativeTime } from '@/lib/format';
import { useAppStore, useCurrentUser, userById } from '@/store/useAppStore';

const textareaClass =
  'min-h-[72px] w-full rounded-md border border-input bg-surface-1 px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground hover:border-muted-foreground/40 focus:border-ring focus:ring-2 focus:ring-ring/30';

function Avatars({ ids, users }: { ids: string[]; users: User[] }) {
  if (ids.length === 0) return <span className="text-xs text-muted-foreground">Unassigned</span>;
  return (
    <div className="flex -space-x-2">
      {ids.map((id) => {
        const u = userById(users, id);
        return <Avatar key={id} size="sm" initials={u?.initials} alt={u?.name} className="ring-2 ring-card" />;
      })}
    </div>
  );
}

function ValidationCard({ app, users, canAct }: { app: Application; users: User[]; canAct: boolean }) {
  const approveUat = useAppStore((s) => s.approveUat);
  const rejectUat = useAppStore((s) => s.rejectUat);
  const [feedback, setFeedback] = useState('');
  const [showReject, setShowReject] = useState(false);
  const requester = userById(users, app.requesterId);

  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">{app.code}</span>
              <Badge variant="warning">{PHASE_LABEL[app.phase]}</Badge>
            </div>
            <h3 className="mt-1 text-base font-semibold">{app.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{app.description}</p>
          </div>
          <Avatars ids={app.assigneeIds} users={users} />
        </div>

        <p className="text-xs text-muted-foreground">
          Validation requested {app.uat.requestedAt ? relativeTime(app.uat.requestedAt) : ''}
          {requester ? ` · requester ${requester.name}` : ''}
        </p>

        {canAct ? (
          <div className="border-t border-border pt-4">
            {showReject ? (
              <div className="space-y-2">
                <textarea
                  className={textareaClass}
                  placeholder="What needs adjusting? Feedback returns the app to Development."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button
                    variant="destructive"
                    disabled={!feedback.trim()}
                    onClick={() => rejectUat(app.id, feedback.trim())}
                  >
                    <RotateCcw className="mr-2 size-4" />
                    Send return
                  </Button>
                  <Button variant="ghost" onClick={() => setShowReject(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button onClick={() => approveUat(app.id)}>
                  <Check className="mr-2 size-4" />
                  Approve and mark delivered
                </Button>
                <Button variant="outline" onClick={() => setShowReject(true)}>
                  Return with feedback
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Tag tone="warning">Pending {requester?.name ?? 'the requester'}</Tag>
        )}
      </CardContent>
    </Card>
  );
}

export default function Validaciones() {
  const applications = useAppStore((s) => s.applications);
  const users = useAppStore((s) => s.users);
  const me = useCurrentUser();
  const isRequester = me.role === 'requester';

  const pending = useMemo(
    () =>
      applications
        .filter(
          (a) =>
            a.phase === 'uat' &&
            a.uat.requestedAt &&
            !a.uat.approvedAt &&
            (!isRequester || a.requesterId === me.id),
        )
        .sort((a, b) => (a.uat.requestedAt ?? '').localeCompare(b.uat.requestedAt ?? '')),
    [applications, isRequester, me.id],
  );

  return (
    <PageShell
      title="Validations"
      description={
        isRequester
          ? 'Applications ready for your review. Approve them or return them with feedback.'
          : 'Applications being validated by their requesters.'
      }
      maxWidth="6xl"
    >
      {pending.length === 0 ? (
        <EmptyState
          icon={<BadgeCheck className="size-6" />}
          title="Nothing to validate"
          description={
            isRequester
              ? 'You have no applications pending validation.'
              : 'No application is waiting for validation right now.'
          }
        />
      ) : (
        <div className="grid gap-4">
          {pending.map((app) => (
            <ValidationCard key={app.id} app={app} users={users} canAct={isRequester && app.requesterId === me.id} />
          ))}
        </div>
      )}
    </PageShell>
  );
}
