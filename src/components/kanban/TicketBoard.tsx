import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { Avatar, Tag, cn } from '@vsbs/nocturne-ui';
import { Bug, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  PRIORITY_LABEL,
  TICKET_KIND_LABEL,
  TICKET_STATUS_LABEL,
  TICKET_STATUS_ORDER,
  type Application,
  type Priority,
  type Ticket,
  type TicketStatus,
  type User,
} from '@/domain/types';
import { priorityTone, ticketKindTone } from '@/lib/ui';
import { userById } from '@/store/useAppStore';

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

// The maintenance board mirrors Delivery: every ticket status is its own column,
// dragged left-to-right Backlog → In progress → Waiting deploy → Done.
const BOARD_STATUSES = TICKET_STATUS_ORDER;

function AssigneeAvatars({ ids, users }: { ids: string[]; users: User[] }) {
  if (ids.length === 0) return <span className="text-xs text-faint">Unassigned</span>;
  return (
    <div className="flex -space-x-2">
      {ids.map((id) => {
        const u = userById(users, id);
        return (
          <Avatar key={id} size="sm" initials={u?.initials} alt={u?.name} className="ring-2 ring-surface-1" />
        );
      })}
    </div>
  );
}

function CardBody({
  ticket,
  users,
  applications,
}: {
  ticket: Ticket;
  users: User[];
  applications: Application[];
}) {
  const app = applications.find((a) => a.id === ticket.applicationId);
  const KindIcon = ticket.kind === 'bug' ? Bug : Sparkles;
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-muted">{ticket.code}</span>
        <Tag tone={priorityTone[ticket.priority]}>{PRIORITY_LABEL[ticket.priority]}</Tag>
      </div>
      <p className="mt-2 line-clamp-2 text-[13.5px] font-medium leading-snug text-foreground">
        {ticket.title}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <Tag tone={ticketKindTone[ticket.kind]}>
          <KindIcon className="size-3" />
          {TICKET_KIND_LABEL[ticket.kind]}
        </Tag>
        {app ? <span className="truncate text-xs text-muted">{app.name}</span> : null}
      </div>
      <div className="mt-3 flex items-center justify-end gap-2">
        <AssigneeAvatars ids={ticket.assigneeIds} users={users} />
      </div>
    </>
  );
}

function CardItem({
  ticket,
  users,
  applications,
  onOpen,
}: {
  ticket: Ticket;
  users: User[];
  applications: Application[];
  onOpen: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: ticket.id,
    data: { status: ticket.status },
  });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(ticket.id)}
      className={cn(
        'group cursor-grab touch-none rounded-lg bg-surface-2 p-3 ring-1 ring-line/10 sheen',
        'transition-all duration-200 ease-spring hover:-translate-y-0.5 hover:ring-accent/30',
        isDragging && 'opacity-40',
      )}
    >
      <CardBody ticket={ticket} users={users} applications={applications} />
    </div>
  );
}

function Column({
  status,
  tickets,
  users,
  applications,
  onOpen,
}: {
  status: TicketStatus;
  tickets: Ticket[];
  users: User[];
  applications: Application[];
  onOpen: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <span className="font-sans text-[11px] font-600 uppercase tracking-eyebrow text-muted">
          {TICKET_STATUS_LABEL[status]}
        </span>
        <span className="rounded-full bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] tabular text-muted ring-1 ring-line/10">
          {tickets.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          'flex min-h-40 flex-1 flex-col gap-2 rounded-xl bg-surface-1 p-2 ring-1 ring-line/8 transition-colors duration-200',
          isOver && 'bg-accent/[0.04] ring-accent/40',
        )}
      >
        {tickets.map((t) => (
          <CardItem key={t.id} ticket={t} users={users} applications={applications} onOpen={onOpen} />
        ))}
        {tickets.length === 0 && (
          <p className="grid flex-1 place-items-center px-2 py-6 text-center text-xs text-faint">
            Empty
          </p>
        )}
      </div>
    </div>
  );
}

interface TicketBoardProps {
  tickets: Ticket[];
  applications: Application[];
  users: User[];
  onOpen: (id: string) => void;
  onMove: (ticketId: string, status: TicketStatus) => void;
}

export function TicketBoard({ tickets, applications, users, onOpen, onMove }: TicketBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const byStatus = useMemo(() => {
    const map = Object.fromEntries(BOARD_STATUSES.map((s) => [s, [] as Ticket[]])) as Record<
      TicketStatus,
      Ticket[]
    >;
    for (const t of tickets) {
      map[t.status].push(t);
    }
    for (const s of BOARD_STATUSES) {
      map[s].sort(
        (a, b) =>
          PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          b.updatedAt.localeCompare(a.updatedAt),
      );
    }
    return map;
  }, [tickets]);

  const activeTicket = activeId ? tickets.find((t) => t.id === activeId) ?? null : null;

  const onDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string);
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const overId = e.over?.id as TicketStatus | undefined;
    if (!overId) return;
    const ticket = tickets.find((t) => t.id === e.active.id);
    if (ticket && ticket.status !== overId) onMove(ticket.id, overId);
  };

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="flex gap-3 pb-4">
        {BOARD_STATUSES.map((status) => (
          <Column
            key={status}
            status={status}
            tickets={byStatus[status]}
            users={users}
            applications={applications}
            onOpen={onOpen}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTicket ? (
          <div className="w-72 cursor-grabbing rounded-lg bg-surface-2 p-3 ring-1 ring-accent/50 shadow-[0_24px_60px_-20px_hsl(0_0%_0%/0.9)]">
            <CardBody ticket={activeTicket} users={users} applications={applications} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
