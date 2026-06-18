import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageShell,
  Stat,
  Tag,
} from '@vsbs/portal-ui';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Hammer,
  Inbox,
  ListChecks,
} from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { CategoryBars, CountBars, HorizontalBars, TrendArea } from '@/components/charts';
import {
  agedRequests,
  appsByEngineer,
  appsByPhase,
  computeKpis,
  requestsByStatus,
  requestsCreatedByMonth,
  stalledApps,
  throughputByMonth,
} from '@/domain/kpis';
import { PHASE_LABEL } from '@/domain/types';
import { relativeTime } from '@/lib/format';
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

  const data = useMemo(() => {
    const kpis = computeKpis(requests, applications);
    return {
      kpis,
      trend: requestsCreatedByMonth(requests),
      throughput: throughputByMonth(applications),
      byStatus: requestsByStatus(requests),
      byPhase: appsByPhase(applications),
      byEngineer: appsByEngineer(applications, users),
      aged: agedRequests(requests),
      stalled: stalledApps(applications),
    };
  }, [requests, applications, users]);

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

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Needs attention</CardTitle>
          <CardDescription>No movement for more than 7 days.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-8 md:grid-cols-2">
          <div className="space-y-2">
            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Aging requests</h3>
            {data.aged.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing pending. 🎉</p>
            ) : (
              data.aged.map((r) => (
                <button
                  key={r.id}
                  onClick={() => navigate('/triaje')}
                  className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-surface-2"
                >
                  <span className="truncate text-sm">
                    <span className="font-mono text-xs text-muted-foreground">{r.code}</span> {r.title}
                  </span>
                  <Tag tone="danger">{relativeTime(r.updatedAt)}</Tag>
                </button>
              ))
            )}
          </div>
          <div className="space-y-2">
            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Stalled applications</h3>
            {data.stalled.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing pending. 🎉</p>
            ) : (
              data.stalled.map((a) => (
                <button
                  key={a.id}
                  onClick={() => navigate('/kanban')}
                  className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-surface-2"
                >
                  <span className="truncate text-sm">
                    <span className="font-mono text-xs text-muted-foreground">{a.code}</span> {a.name}
                  </span>
                  <Tag tone="warning">{PHASE_LABEL[a.phase]}</Tag>
                </button>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
