import {
  Avatar,
  Badge,
  Button,
  DataTable,
  EmptyState,
  Input,
  PageShell,
  SearchableSelect,
  Tag,
  type DataTableColumn,
} from '@vsbs/portal-ui';
import { PartyPopper } from 'lucide-react';
import { useMemo, useState } from 'react';
import { RequestDrawer } from '@/components/RequestDrawer';
import {
  PRIORITY_LABEL,
  REQUEST_STATUS_LABEL,
  URGENCY_LABEL,
  type Priority,
  type Request,
  type RequestStatus,
} from '@/domain/types';
import { relativeTime } from '@/lib/format';
import { requestStatusVariant, urgencyTone } from '@/lib/ui';
import { useAppStore, useCurrentUser, userById } from '@/store/useAppStore';

const OPEN: RequestStatus[] = ['new', 'in_triage', 'needs_info'];
const URGENCY_RANK: Record<Request['urgency'], number> = { high: 0, medium: 1, low: 2 };
const priorityOptions = (Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => ({
  value: p,
  label: PRIORITY_LABEL[p],
}));

function TriageActions({ request, onDone }: { request: Request; onDone: () => void }) {
  const triageApprove = useAppStore((s) => s.triageApprove);
  const triageReject = useAppStore((s) => s.triageReject);
  const triageNeedInfo = useAppStore((s) => s.triageNeedInfo);
  const [priority, setPriority] = useState<Priority>(request.priority ?? 'medium');
  const [note, setNote] = useState('');

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Priority</span>
        <SearchableSelect
          options={priorityOptions}
          value={priority}
          onChange={(v) => setPriority(v as Priority)}
          searchable={false}
          className="w-40"
        />
      </div>
      <Input
        placeholder="Note (to reject or request info)…"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="flex gap-2">
        <Button
          className="flex-1"
          onClick={() => {
            triageApprove(request.id, priority);
            onDone();
          }}
        >
          Approve
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            triageNeedInfo(request.id, note.trim() || 'More information needed.');
            onDone();
          }}
        >
          Needs info
        </Button>
        <Button
          variant="destructive"
          onClick={() => {
            triageReject(request.id, note.trim() || 'Rejected in triage.');
            onDone();
          }}
        >
          Reject
        </Button>
      </div>
    </div>
  );
}

export default function Triaje() {
  const requests = useAppStore((s) => s.requests);
  const users = useAppStore((s) => s.users);
  const me = useCurrentUser();
  const [selected, setSelected] = useState<string | null>(null);

  const isManager = me.role === 'manager';

  const queue = useMemo(
    () =>
      requests
        .filter((r) => OPEN.includes(r.status))
        .sort(
          (a, b) =>
            URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] || a.createdAt.localeCompare(b.createdAt),
        ),
    [requests],
  );

  const columns: DataTableColumn<Request>[] = [
    { id: 'code', header: 'Code', cell: (r) => <span className="font-mono text-xs text-muted-foreground">{r.code}</span> },
    { id: 'title', header: 'Title', cell: (r) => <span className="font-medium">{r.title}</span> },
    {
      id: 'requester',
      header: 'Requester',
      cell: (r) => {
        const u = userById(users, r.requesterId);
        return (
          <span className="flex items-center gap-2">
            <Avatar size="sm" initials={u?.initials} alt={u?.name} />
            <span className="truncate">{u?.name}</span>
          </span>
        );
      },
    },
    { id: 'dept', header: 'Department', cell: (r) => r.department },
    { id: 'urgency', header: 'Urgency', cell: (r) => <Tag tone={urgencyTone[r.urgency]}>{URGENCY_LABEL[r.urgency]}</Tag> },
    { id: 'status', header: 'Status', cell: (r) => <Badge variant={requestStatusVariant[r.status]}>{REQUEST_STATUS_LABEL[r.status]}</Badge> },
    { id: 'created', header: 'Waiting', align: 'right', cell: (r) => <span className="text-muted-foreground">{relativeTime(r.createdAt)}</span> },
  ];

  return (
    <PageShell
      title="Triage"
      description={
        isManager
          ? 'Assess, prioritize and approve incoming requests. Approving creates the application in the Kanban.'
          : 'Queue of pending requests. Switch to a "Manager" user to triage.'
      }
    >
      <DataTable
        columns={columns}
        data={queue}
        rowKey={(r) => r.id}
        onRowClick={(r) => setSelected(r.id)}
        stickyHeader
        empty={
          <EmptyState
            icon={<PartyPopper className="size-6" />}
            title="Empty queue"
            description="No requests pending triage."
          />
        }
      />

      <RequestDrawer
        requestId={selected}
        onClose={() => setSelected(null)}
        renderActions={
          isManager
            ? (request) => <TriageActions request={request} onDone={() => setSelected(null)} />
            : undefined
        }
      />
    </PageShell>
  );
}
