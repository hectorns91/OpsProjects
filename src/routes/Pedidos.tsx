import {
  Avatar,
  Badge,
  Button,
  DataTable,
  EmptyState,
  PageShell,
  Tabs,
  TabsList,
  TabsTrigger,
  Tag,
  type DataTableColumn,
} from '@vsbs/nocturne-ui';
import { Inbox, PlusCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RequestDrawer } from '@/components/RequestDrawer';
import {
  REQUEST_KIND_LABEL,
  REQUEST_STATUS_LABEL,
  URGENCY_LABEL,
  type Request,
  type RequestStatus,
} from '@/domain/types';
import { relativeTime } from '@/lib/format';
import { requestKindTone, requestStatusVariant, urgencyTone } from '@/lib/ui';
import { useAppStore, useCurrentUser, userById } from '@/store/useAppStore';

type Filter = 'todos' | 'abiertos' | 'aprobados' | 'rechazados';
const OPEN: RequestStatus[] = ['in_triage', 'needs_info'];

const matches = (r: Request, f: Filter): boolean => {
  if (f === 'todos') return true;
  if (f === 'abiertos') return OPEN.includes(r.status);
  if (f === 'aprobados') return r.status === 'approved';
  return r.status === 'rejected';
};

export default function Pedidos() {
  const navigate = useNavigate();
  const requests = useAppStore((s) => s.requests);
  const users = useAppStore((s) => s.users);
  const applications = useAppStore((s) => s.applications);
  const tickets = useAppStore((s) => s.tickets);
  const me = useCurrentUser();
  const [filter, setFilter] = useState<Filter>('todos');
  const [selected, setSelected] = useState<string | null>(null);

  const isRequester = me.role === 'requester';

  const visible = useMemo(() => {
    const scoped = isRequester ? requests.filter((r) => r.requesterId === me.id) : requests;
    return [...scoped].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [requests, isRequester, me.id]);

  const filtered = visible.filter((r) => matches(r, filter));
  const countFor = (f: Filter) => visible.filter((r) => matches(r, f)).length;

  const columns: DataTableColumn<Request>[] = [
    {
      id: 'code',
      header: 'Code',
      cell: (r) => <span className="font-mono text-xs text-muted-foreground">{r.code}</span>,
    },
    {
      id: 'title',
      header: 'Title',
      cell: (r) => <span className="font-medium">{r.title}</span>,
    },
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
    {
      id: 'kind',
      header: 'Type',
      cell: (r) => <Tag tone={requestKindTone[r.kind]}>{REQUEST_KIND_LABEL[r.kind]}</Tag>,
    },
    {
      id: 'urgency',
      header: 'Urgency',
      cell: (r) => <Tag tone={urgencyTone[r.urgency]}>{URGENCY_LABEL[r.urgency]}</Tag>,
    },
    {
      id: 'status',
      header: 'Status',
      cell: (r) => <Badge variant={requestStatusVariant[r.status]}>{REQUEST_STATUS_LABEL[r.status]}</Badge>,
    },
    {
      id: 'destination',
      header: 'Destination',
      cell: (r) => {
        const app = r.linkedApplicationId
          ? applications.find((a) => a.id === r.linkedApplicationId)
          : undefined;
        const tkt = r.linkedTicketId ? tickets.find((t) => t.id === r.linkedTicketId) : undefined;
        const code = app?.code ?? tkt?.code;
        return code ? (
          <span className="font-mono text-xs text-muted-foreground">{code}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );
      },
    },
    {
      id: 'created',
      header: 'Created',
      align: 'right',
      cell: (r) => <span className="text-muted-foreground">{relativeTime(r.createdAt)}</span>,
    },
  ];

  return (
    <PageShell
      title={isRequester ? 'My requests' : 'Requests'}
      description={
        isRequester
          ? 'Your application requests and their status.'
          : 'All application requests.'
      }
      actions={
        <Button onClick={() => navigate('/pedidos/nuevo')}>
          <PlusCircle className="mr-2 size-4" />
          New request
        </Button>
      }
    >
      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
        <TabsList>
          <TabsTrigger value="todos" count={countFor('todos')}>
            All
          </TabsTrigger>
          <TabsTrigger value="abiertos" count={countFor('abiertos')}>
            Open
          </TabsTrigger>
          <TabsTrigger value="aprobados" count={countFor('aprobados')}>
            Approved
          </TabsTrigger>
          <TabsTrigger value="rechazados" count={countFor('rechazados')}>
            Rejected
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(r) => r.id}
        onRowClick={(r) => setSelected(r.id)}
        stickyHeader
        empty={
          <EmptyState
            icon={<Inbox className="size-6" />}
            title="No requests"
            description={
              isRequester ? "You haven't made any requests yet." : 'No requests in this view.'
            }
            action={
              <Button onClick={() => navigate('/pedidos/nuevo')}>
                <PlusCircle className="mr-2 size-4" />
                New request
              </Button>
            }
          />
        }
      />

      <RequestDrawer requestId={selected} onClose={() => setSelected(null)} />
    </PageShell>
  );
}
