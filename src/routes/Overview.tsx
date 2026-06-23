import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageShell,
  Stat,
} from '@vsbs/nocturne-ui';
import {
  Bug,
  CheckCircle2,
  ClipboardList,
  Clock,
  Hammer,
  Inbox,
  ListChecks,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { CategoryBars, CountBars, HorizontalBars, TrendArea } from '@/components/charts';
import {
  appsByEngineer,
  appsByPhase,
  computeKpis,
  requestsByStatus,
  requestsCreatedByMonth,
  throughputByMonth,
  ticketStats,
  ticketsByStatus,
} from '@/domain/kpis';
import { useAppStore } from '@/store/useAppStore';

function ChartCard({
  title,
  description,
  className,
  children,
}: {
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export default function Overview() {
  const navigate = useNavigate();
  const requests = useAppStore((s) => s.requests);
  const applications = useAppStore((s) => s.applications);
  const users = useAppStore((s) => s.users);
  const tickets = useAppStore((s) => s.tickets);

  const data = useMemo(() => {
    const kpis = computeKpis(requests, applications);
    return {
      kpis,
      trend: requestsCreatedByMonth(requests),
      throughput: throughputByMonth(applications),
      byStatus: requestsByStatus(requests),
      byPhase: appsByPhase(applications),
      byEngineer: appsByEngineer(applications, users),
      tickets: ticketStats(tickets),
      ticketsByStatus: ticketsByStatus(tickets),
    };
  }, [requests, applications, users, tickets]);

  const { kpis } = data;

  const tiles: { label: string; value: number; unit?: string; delta?: number; icon: ReactNode }[] = [
    { label: 'Total requests', value: kpis.totalRequests, icon: <Inbox className="size-5" /> },
    { label: 'Open requests', value: kpis.openRequests, icon: <ClipboardList className="size-5" /> },
    { label: 'To triage', value: kpis.inTriage, icon: <ListChecks className="size-5" /> },
    { label: 'Apps in progress', value: kpis.appsInProgress, icon: <Hammer className="size-5" /> },
    {
      label: 'Delivered',
      value: kpis.appsDelivered,
      delta: kpis.deliveredDelta || undefined,
      icon: <CheckCircle2 className="size-5" />,
    },
    { label: 'Avg. cycle', value: kpis.avgCycleDays, unit: 'd', icon: <Clock className="size-5" /> },
  ];

  return (
    <PageShell title="Overview" description="Global status of requests and applications.">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {tiles.map((t) => (
          <Stat key={t.label} label={t.label} value={t.value} unit={t.unit} delta={t.delta} icon={t.icon} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Request trend" description="Requests created per month" className="lg:col-span-2">
          <TrendArea data={data.trend} />
        </ChartCard>
        <ChartCard title="Applications by phase" description="Distribution in the Kanban">
          <CategoryBars data={data.byPhase} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Deliveries per month" description="Team throughput">
          <CountBars data={data.throughput} />
        </ChartCard>
        <ChartCard title="Requests by status">
          <CategoryBars data={data.byStatus} />
        </ChartCard>
        <ChartCard title="Load per engineer" description="Active apps assigned">
          <HorizontalBars data={data.byEngineer} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
            <CardDescription>Bugs and features on delivered applications.</CardDescription>
          </CardHeader>
          <CardContent>
            <button
              onClick={() => navigate('/kanban?view=maintenance')}
              className="grid w-full grid-cols-3 gap-4 text-left"
            >
              {[
                { label: 'Open bugs', value: data.tickets.openBugs, icon: <Bug className="size-5" /> },
                { label: 'Open features', value: data.tickets.openFeatures, icon: <Sparkles className="size-5" /> },
                { label: 'In progress', value: data.tickets.inProgress, icon: <Wrench className="size-5" /> },
              ].map((t) => (
                <Stat key={t.label} label={t.label} value={t.value} icon={t.icon} />
              ))}
            </button>
          </CardContent>
        </Card>
        <ChartCard title="Tickets by status" description="Maintenance pipeline">
          <CategoryBars data={data.ticketsByStatus} />
        </ChartCard>
      </div>

    </PageShell>
  );
}
