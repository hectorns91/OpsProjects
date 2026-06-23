import {
  Avatar,
  Badge,
  Button,
  KeyValue,
  SearchableSelect,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  cn,
} from '@vsbs/nocturne-ui';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PRIORITY_LABEL,
  TICKET_KIND_LABEL,
  TICKET_STATUS_LABEL,
  TICKET_STATUS_ORDER,
  type TicketStatus,
} from '@/domain/types';
import { formatDate, relativeTime } from '@/lib/format';
import { priorityTone, ticketKindTone, ticketStatusVariant } from '@/lib/ui';
import { useAppStore, userById } from '@/store/useAppStore';
import { Comments } from './Comments';
import { Drawer } from './Drawer';

const statusOptions = TICKET_STATUS_ORDER.map((s) => ({ value: s, label: TICKET_STATUS_LABEL[s] }));

export function TicketDrawer({ ticketId, onClose }: { ticketId: string | null; onClose: () => void }) {
  const ticket = useAppStore((s) => (ticketId ? s.tickets.find((t) => t.id === ticketId) ?? null : null));
  const users = useAppStore((s) => s.users);
  const applications = useAppStore((s) => s.applications);
  const setTicketStatus = useAppStore((s) => s.setTicketStatus);
  const assignTicket = useAppStore((s) => s.assignTicket);
  const addTicketComment = useAppStore((s) => s.addTicketComment);
  const navigate = useNavigate();
  const [tab, setTab] = useState('comentarios');

  const engineers = users.filter((u) => u.role === 'engineer');
  const app = ticket ? applications.find((a) => a.id === ticket.applicationId) : undefined;

  return (
    <Drawer
      open={ticket != null}
      onClose={onClose}
      width="w-full max-w-xl"
      title={
        ticket ? (
          <span className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">{ticket.code}</span>
            <span className="truncate">{ticket.title}</span>
          </span>
        ) : (
          ''
        )
      }
    >
      {ticket ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <KeyValue label="Kind">
              <Tag tone={ticketKindTone[ticket.kind]}>{TICKET_KIND_LABEL[ticket.kind]}</Tag>
            </KeyValue>
            <KeyValue label="Status">
              <Badge variant={ticketStatusVariant[ticket.status]}>{TICKET_STATUS_LABEL[ticket.status]}</Badge>
            </KeyValue>
            <KeyValue label="Priority">
              <Tag tone={priorityTone[ticket.priority]}>{PRIORITY_LABEL[ticket.priority]}</Tag>
            </KeyValue>
            <KeyValue label="Application">{app ? app.name : '—'}</KeyValue>
            <KeyValue label="Created">{formatDate(ticket.createdAt)}</KeyValue>
            <KeyValue label="Updated">{relativeTime(ticket.updatedAt)}</KeyValue>
          </div>

          <p className="text-sm text-muted-foreground">{ticket.description}</p>

          {app ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/kanban')}
              className="w-full justify-between"
            >
              <span>
                View application <span className="font-mono">{app.code}</span> in the Kanban
              </span>
              <ArrowUpRight className="size-4" />
            </Button>
          ) : null}

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Status</span>
            <SearchableSelect
              options={statusOptions}
              value={ticket.status}
              onChange={(v) => setTicketStatus(ticket.id, v as TicketStatus)}
              searchable={false}
              className="w-44"
            />
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Assigned engineers</h4>
            <div className="flex flex-wrap gap-2">
              {engineers.map((e) => {
                const on = ticket.assigneeIds.includes(e.id);
                return (
                  <button
                    key={e.id}
                    onClick={() =>
                      assignTicket(
                        ticket.id,
                        on ? ticket.assigneeIds.filter((id) => id !== e.id) : [...ticket.assigneeIds, e.id],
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

          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="comentarios" count={ticket.comments.length}>
                Comments
              </TabsTrigger>
              <TabsTrigger value="actividad" count={ticket.activity.length}>
                Activity
              </TabsTrigger>
            </TabsList>
            <TabsContent value="comentarios" className="pt-3">
              <Comments comments={ticket.comments} onAdd={(body) => addTicketComment(ticket.id, body)} />
            </TabsContent>
            <TabsContent value="actividad" className="space-y-3 pt-3">
              {[...ticket.activity].reverse().map((ev) => {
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
