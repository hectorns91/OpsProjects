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
import { useMemo, useState } from 'react';
import {
  PHASE_LABEL,
  PHASE_ORDER,
  PRIORITY_LABEL,
  type Application,
  type Phase,
  type Priority,
  type User,
} from '@/domain/types';
import { priorityTone } from '@/lib/ui';
import { userById } from '@/store/useAppStore';

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

// The delivery board shows every phase, ending at Done.
const BOARD_PHASES: Phase[] = PHASE_ORDER;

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

function CardBody({ app, users }: { app: Application; users: User[] }) {
  const requester = userById(users, app.requesterId);
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-muted">{app.code}</span>
        <Tag tone={priorityTone[app.priority]}>{PRIORITY_LABEL[app.priority]}</Tag>
      </div>
      <p className="mt-2 line-clamp-2 text-[13.5px] font-medium leading-snug text-foreground">
        {app.name}
      </p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="truncate text-xs text-muted">{requester?.name}</span>
        <AssigneeAvatars
          ids={[app.leadEngineerId, ...app.contributorIds].filter((id): id is string => Boolean(id))}
          users={users}
        />
      </div>
    </>
  );
}

function CardItem({ app, users, onOpen }: { app: Application; users: User[]; onOpen: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: app.id,
    data: { phase: app.phase },
  });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(app.id)}
      className={cn(
        'group cursor-grab touch-none rounded-lg bg-surface-2 p-3 ring-1 ring-line/10 sheen',
        'transition-all duration-200 ease-spring hover:-translate-y-0.5 hover:ring-accent/30',
        isDragging && 'opacity-40',
      )}
    >
      <CardBody app={app} users={users} />
    </div>
  );
}

function Column({
  phase,
  apps,
  users,
  onOpen,
}: {
  phase: Phase;
  apps: Application[];
  users: User[];
  onOpen: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: phase });
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <span className="font-sans text-[11px] font-600 uppercase tracking-eyebrow text-muted">
          {PHASE_LABEL[phase]}
        </span>
        <span className="rounded-full bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] tabular text-muted ring-1 ring-line/10">
          {apps.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          'flex min-h-40 flex-1 flex-col gap-2 rounded-xl bg-surface-1 p-2 ring-1 ring-line/8 transition-colors duration-200',
          isOver && 'bg-accent/[0.04] ring-accent/40',
        )}
      >
        {apps.map((a) => (
          <CardItem key={a.id} app={a} users={users} onOpen={onOpen} />
        ))}
        {apps.length === 0 && (
          <p className="grid flex-1 place-items-center px-2 py-6 text-center text-xs text-faint">
            Empty
          </p>
        )}
      </div>
    </div>
  );
}

interface BoardProps {
  applications: Application[];
  users: User[];
  onOpen: (id: string) => void;
  onMove: (appId: string, phase: Phase) => void;
}

export function Board({ applications, users, onOpen, onMove }: BoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const byPhase = useMemo(() => {
    const map = Object.fromEntries(BOARD_PHASES.map((p) => [p, [] as Application[]])) as Record<
      Phase,
      Application[]
    >;
    for (const a of applications) {
      if (map[a.phase]) map[a.phase].push(a);
    }
    for (const p of BOARD_PHASES) {
      map[p].sort(
        (a, b) =>
          PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          b.updatedAt.localeCompare(a.updatedAt),
      );
    }
    return map;
  }, [applications]);

  const activeApp = activeId ? applications.find((a) => a.id === activeId) ?? null : null;

  const onDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string);
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const overId = e.over?.id as Phase | undefined;
    if (!overId) return;
    const app = applications.find((a) => a.id === e.active.id);
    if (app && app.phase !== overId) onMove(app.id, overId);
  };

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="flex gap-3 pb-4">
        {BOARD_PHASES.map((phase) => (
          <Column key={phase} phase={phase} apps={byPhase[phase]} users={users} onOpen={onOpen} />
        ))}
      </div>
      <DragOverlay>
        {activeApp ? (
          <div className="w-72 cursor-grabbing rounded-lg bg-surface-2 p-3 ring-1 ring-accent/50 shadow-[0_24px_60px_-20px_hsl(0_0%_0%/0.9)]">
            <CardBody app={activeApp} users={users} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
