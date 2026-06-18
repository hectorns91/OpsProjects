import { Avatar, Badge, Button, KeyValue, Tag } from '@vsbs/portal-ui';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  APP_TYPE_LABEL,
  PRIORITY_LABEL,
  REQUEST_STATUS_LABEL,
  URGENCY_LABEL,
  type Request,
} from '@/domain/types';
import { formatDate } from '@/lib/format';
import { priorityTone, requestStatusVariant, urgencyTone } from '@/lib/ui';
import { useAppStore, userById } from '@/store/useAppStore';
import { Comments } from './Comments';
import { Drawer } from './Drawer';

function Block({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</h4>
      <p className="text-sm text-foreground">{children}</p>
    </div>
  );
}

interface RequestDrawerProps {
  requestId: string | null;
  onClose: () => void;
  /** Actions rendered in the footer (e.g. triage). */
  renderActions?: (request: Request) => ReactNode;
}

export function RequestDrawer({ requestId, onClose, renderActions }: RequestDrawerProps) {
  const navigate = useNavigate();
  const request = useAppStore((s) => (requestId ? s.requests.find((r) => r.id === requestId) ?? null : null));
  const users = useAppStore((s) => s.users);
  const applications = useAppStore((s) => s.applications);
  const addRequestComment = useAppStore((s) => s.addRequestComment);

  const requester = request ? userById(users, request.requesterId) : undefined;
  const linkedApp = request?.linkedApplicationId
    ? applications.find((a) => a.id === request.linkedApplicationId)
    : undefined;

  return (
    <Drawer
      open={request != null}
      onClose={onClose}
      title={
        request ? (
          <span className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">{request.code}</span>
            <span className="truncate">{request.title}</span>
          </span>
        ) : (
          ''
        )
      }
      footer={request && renderActions ? renderActions(request) : undefined}
    >
      {request ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <KeyValue label="Requester">
              <span className="flex items-center gap-2">
                <Avatar size="sm" initials={requester?.initials} alt={requester?.name} />
                {requester?.name ?? '—'}
              </span>
            </KeyValue>
            <KeyValue label="Department">{request.department}</KeyValue>
            <KeyValue label="Type">{APP_TYPE_LABEL[request.appType]}</KeyValue>
            <KeyValue label="Urgency">
              <Tag tone={urgencyTone[request.urgency]}>{URGENCY_LABEL[request.urgency]}</Tag>
            </KeyValue>
            <KeyValue label="Status">
              <Badge variant={requestStatusVariant[request.status]}>{REQUEST_STATUS_LABEL[request.status]}</Badge>
            </KeyValue>
            <KeyValue label="Priority">
              {request.priority ? (
                <Tag tone={priorityTone[request.priority]}>{PRIORITY_LABEL[request.priority]}</Tag>
              ) : (
                <span className="text-muted-foreground">Unassigned</span>
              )}
            </KeyValue>
            <KeyValue label="Created">{formatDate(request.createdAt)}</KeyValue>
            {request.desiredDate ? (
              <KeyValue label="Desired date">{formatDate(request.desiredDate)}</KeyValue>
            ) : null}
          </div>

          {linkedApp ? (
            <Button variant="outline" size="sm" onClick={() => navigate('/kanban')} className="w-full justify-between">
              <span>
                View application <span className="font-mono">{linkedApp.code}</span> in the Kanban
              </span>
              <ArrowUpRight className="size-4" />
            </Button>
          ) : null}

          <Block label="Problem">{request.problem}</Block>
          <Block label="Target users">{request.targetUsers}</Block>
          <Block label="Expected impact">{request.expectedImpact}</Block>

          {request.integrations.length > 0 ? (
            <div className="space-y-1.5">
              <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Integrations</h4>
              <div className="flex flex-wrap gap-1.5">
                {request.integrations.map((i) => (
                  <Tag key={i} tone="muted">
                    {i}
                  </Tag>
                ))}
              </div>
            </div>
          ) : null}

          {request.triageNote ? <Block label="Triage note">{request.triageNote}</Block> : null}

          <div className="space-y-2 border-t border-border pt-4">
            <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Comments</h4>
            <Comments comments={request.comments} onAdd={(body) => addRequestComment(request.id, body)} />
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}
