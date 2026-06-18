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
import { Avatar, Badge, Tag, cn } from '@vsbs/portal-ui';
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

function AssigneeAvatars({ ids, users }: { ids: string[]; users: User[] }) {
  if (ids.length === 0) return <span className="text-xs text-muted-foreground">Unassigned</span>;
  return (
    <div className="flex -space-x-2">
      {ids.map((id) => {
        const u = userById(users, id);
        return <Avatar key={id} size="sm" initials={u?.initials} alt={u?.name} className="ring-2 ring-surface-2" />;
      })}
    </div>
  );
}

function CardBody({ app, users }: { app: Application; users: User[] }) {
  const requester = userById(users, app.requesterId);
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-muted-foreground">{app.code}</span>
        <Tag tone={priorityTone[app.priority]}>{PRIORITY_LABEL[app.priority]}</Tag>
      </div>
      <p className="mt-1.5 line-clamp-2 text-sm font-medium">{app.name}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="truncate text-xs text-muted-foreground">{requester?.name}</span>
        <AssigneeAvatars ids={app.assigneeIds} users={users} />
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
        'cursor-grab touch-none rounded-lg border border-border bg-surface-2 p-3 shadow-sm transition-colors hover:border-accent/50',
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
    <div className="flex w-72 shrink-0 flex-col">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-sm font-medium">{PHASE_LABEL[phase]}</span>
        <Badge variant="secondary">{apps.length}</Badge>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          'flex min-h-32 flex-1 flex-col gap-2 rounded-lg border border-dashed border-border/60 p-2 transition-colors',
          isOver && 'border-accent bg-accent/5',
        )}
      >
        {apps.map((a) => (
          <CardItem key={a.id} app={a} users={users} onOpen={onOpen} />
        ))}
        {apps.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-muted-foreground">Empty</p>
        ) : null}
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
    const map = Object.fromEntries(PHASE_ORDER.map((p) => [p, [] as Application[]])) as Record<Phase, Application[]>;
    for (const a of applications) map[a.phase].push(a);
    for (const p of PHASE_ORDER) {
      map[p].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.updatedAt.localeCompare(a.updatedAt));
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
      <div className="flex gap-3 overflow-x-auto pb-4">
        {PHASE_ORDER.map((phase) => (
          <Column key={phase} phase={phase} apps={byPhase[phase]} users={users} onOpen={onOpen} />
        ))}
      </div>
      <DragOverlay>
        {activeApp ? (
          <div className="w-72 cursor-grabbing rounded-lg border border-accent bg-surface-2 p-3 shadow-lg">
            <CardBody app={activeApp} users={users} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
