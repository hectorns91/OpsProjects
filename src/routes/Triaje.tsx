import {
  Avatar,
  Button,
  DataTable,
  EmptyState,
  Input,
  PageShell,
  SearchableSelect,
  Tag,
  type DataTableColumn,
} from '@vsbs/nocturne-ui';
import { PartyPopper } from 'lucide-react';
import { useMemo, useState } from 'react';
import { RequestDrawer } from '@/components/RequestDrawer';
import {
  PRIORITY_LABEL,
  REQUEST_KIND_LABEL,
  URGENCY_LABEL,
  type Priority,
  type Request,
  type RequestStatus,
} from '@/domain/types';
import { TeamFields } from '@/components/team/TeamFields';
import { relativeTime } from '@/lib/format';
import { requestKindTone, urgencyTone } from '@/lib/ui';
import { useAppStore, useCurrentUser, userById } from '@/store/useAppStore';
import type { ApplicationTeam, User } from '@/domain/types';

const OPEN: RequestStatus[] = ['in_triage', 'needs_info'];
const URGENCY_RANK: Record<Request['urgency'], number> = { high: 0, medium: 1, low: 2 };
const priorityOptions = (Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => ({
  value: p,
  label: PRIORITY_LABEL[p],
}));

function TriagePanel({ request, users, onDone }: { request: Request; users: User[]; onDone: () => void }) {
  const triageApprove = useAppStore((s) => s.triageApprove);
  const triageReject = useAppStore((s) => s.triageReject);
  const triageNeedInfo = useAppStore((s) => s.triageNeedInfo);
  const [priority, setPriority] = useState<Priority>(request.priority ?? 'medium');
  const [note, setNote] = useState('');

  // New applications carry a delivery team chosen at approval; feature/bug requests don't.
  const isNewApp = request.kind === 'new_app';
  const [leadEngineerId, setLeadEngineerId] = useState<string | undefined>(undefined);
  const [contributorIds, setContributorIds] = useState<string[]>([]);
  const [stakeholderUserIds, setStakeholderUserIds] = useState<string[]>([]);

  const applyTeam = (patch: ApplicationTeam) => {
    if ('leadEngineerId' in patch) setLeadEngineerId(patch.leadEngineerId);
    if (patch.contributorIds) setContributorIds(patch.contributorIds);
    if (patch.stakeholderUserIds) setStakeholderUserIds(patch.stakeholderUserIds);
  };

  const canApprove = !isNewApp || Boolean(leadEngineerId);

  return (
    <div className="space-y-4">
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

      {isNewApp ? (
        <TeamFields
          users={users}
          team={{ leadEngineerId, contributorIds, stakeholderUserIds }}
          onChange={applyTeam}
          requireLead
        />
      ) : null}

      <Input
        placeholder="Note (to reject or request info)…"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="flex gap-2">
        <Button
          className="flex-1"
          disabled={!canApprove}
          onClick={() => {
            triageApprove(
              request.id,
              priority,
              isNewApp ? { leadEngineerId, contributorIds, stakeholderUserIds } : undefined,
            );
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
    {
      id: 'kind',
      header: 'Type',
      cell: (r) => (
        <span className="flex items-center gap-2">
          <Tag tone={requestKindTone[r.kind]}>{REQUEST_KIND_LABEL[r.kind]}</Tag>
          <span className="text-xs text-muted-foreground">
            → {r.kind === 'new_app' ? 'Delivery' : 'Maintenance'}
          </span>
        </span>
      ),
    },
    { id: 'urgency', header: 'Urgency', cell: (r) => <Tag tone={urgencyTone[r.urgency]}>{URGENCY_LABEL[r.urgency]}</Tag> },
    { id: 'created', header: 'Waiting', align: 'right', cell: (r) => <span className="text-muted-foreground">{relativeTime(r.createdAt)}</span> },
  ];

  return (
    <PageShell
      title="Triage"
      description={
        isManager
          ? 'Assess, prioritize and approve incoming requests. Approval routes the request to Delivery (new apps) or Maintenance (features & bugs).'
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
        triagePanel={
          isManager
            ? (request) => (
                <TriagePanel
                  key={request.id}
                  request={request}
                  users={users}
                  onDone={() => setSelected(null)}
                />
              )
            : undefined
        }
      />
    </PageShell>
  );
}
