import { Button, PageShell, Tabs, TabsList, TabsTrigger } from '@vsbs/nocturne-ui';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ApplicationDrawer } from '@/components/ApplicationDrawer';
import { TicketDrawer } from '@/components/TicketDrawer';
import { Board } from '@/components/kanban/Board';
import { TicketBoard } from '@/components/kanban/TicketBoard';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

type View = 'delivery' | 'maintenance';

export default function Kanban() {
  const applications = useAppStore((s) => s.applications);
  const tickets = useAppStore((s) => s.tickets);
  const users = useAppStore((s) => s.users);
  const moveApplicationPhase = useAppStore((s) => s.moveApplicationPhase);
  const setTicketStatus = useAppStore((s) => s.setTicketStatus);
  const me = useCurrentUser();

  const [params, setParams] = useSearchParams();
  const view: View = params.get('view') === 'maintenance' ? 'maintenance' : 'delivery';
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [mineOnly, setMineOnly] = useState(false);

  const isEngineer = me.role === 'engineer';

  const setView = (v: View) => {
    if (v === 'maintenance') params.set('view', 'maintenance');
    else params.delete('view');
    setParams(params, { replace: true });
  };

  const visibleApps = useMemo(
    () =>
      mineOnly
        ? applications.filter((a) => a.leadEngineerId === me.id || a.contributorIds.includes(me.id))
        : applications,
    [applications, mineOnly, me.id],
  );
  const visibleTickets = useMemo(
    () => (mineOnly ? tickets.filter((t) => t.assigneeIds.includes(me.id)) : tickets),
    [tickets, mineOnly, me.id],
  );

  return (
    <PageShell
      title="Kanban"
      description={
        view === 'maintenance'
          ? 'Maintenance tickets by status. Drag cards between columns.'
          : 'Application delivery by phase. Drag cards between columns.'
      }
      className="max-w-[100rem]"
      actions={
        isEngineer ? (
          <Button variant={mineOnly ? 'accent' : 'outline'} onClick={() => setMineOnly((v) => !v)}>
            {mineOnly ? 'Viewing my assignments' : 'Only my assignments'}
          </Button>
        ) : undefined
      }
    >
      <Tabs value={view} onValueChange={(v) => setView(v as View)}>
        <TabsList>
          <TabsTrigger value="delivery" count={visibleApps.length}>
            Delivery
          </TabsTrigger>
          <TabsTrigger value="maintenance" count={visibleTickets.length}>
            Maintenance
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {view === 'delivery' ? (
        <>
          <Board
            applications={visibleApps}
            users={users}
            onOpen={setSelectedApp}
            onMove={moveApplicationPhase}
          />
          <ApplicationDrawer appId={selectedApp} onClose={() => setSelectedApp(null)} />
        </>
      ) : (
        <>
          <TicketBoard
            tickets={visibleTickets}
            applications={applications}
            users={users}
            onOpen={setSelectedTicket}
            onMove={setTicketStatus}
          />
          <TicketDrawer ticketId={selectedTicket} onClose={() => setSelectedTicket(null)} />
        </>
      )}
    </PageShell>
  );
}
