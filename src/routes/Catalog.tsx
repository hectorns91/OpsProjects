import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  PageShell,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
} from '@vsbs/nocturne-ui';
import { Boxes, ExternalLink, Github, Plug, Sparkles, Wrench } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApplicationDrawer } from '@/components/ApplicationDrawer';
import { CATALOG_MCPS, CATALOG_SKILLS } from '@/domain/catalog';
import { openTicketsByApp } from '@/domain/kpis';
import { APP_TYPE_LABEL, type Application } from '@/domain/types';
import { useAppStore } from '@/store/useAppStore';

const GRID = 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3';

function CatalogCard({
  title,
  badge,
  description,
  children,
  onClick,
}: {
  title: ReactNode;
  badge?: ReactNode;
  description?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  const interactive = Boolean(onClick);
  return (
    <Card
      onClick={onClick}
      className={
        interactive
          ? 'cursor-pointer transition-all duration-200 ease-spring hover:-translate-y-0.5 hover:ring-accent/30'
          : undefined
      }
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {badge}
        </div>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      {children ? <CardContent>{children}</CardContent> : null}
    </Card>
  );
}

function AppCard({
  app,
  openTickets,
  onOpen,
  onMaintenance,
}: {
  app: Application;
  openTickets: number;
  onOpen: () => void;
  onMaintenance: () => void;
}) {
  const stop = (e: React.MouseEvent) => e.stopPropagation();
  return (
    <CatalogCard
      title={app.name}
      badge={<Badge variant="secondary">{APP_TYPE_LABEL[app.appType]}</Badge>}
      description={app.description}
      onClick={onOpen}
    >
      <div className="space-y-3">
        {app.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {app.tags.map((t) => (
              <Tag key={t} tone="muted">
                {t}
              </Tag>
            ))}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {app.demoUrl ? (
            <a
              href={app.demoUrl}
              target="_blank"
              rel="noreferrer"
              onClick={stop}
              className="flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              <ExternalLink className="size-3.5" />
              Demo
            </a>
          ) : null}
          {app.repoUrl ? (
            <a
              href={app.repoUrl}
              target="_blank"
              rel="noreferrer"
              onClick={stop}
              className="flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              <Github className="size-3.5" />
              Code
            </a>
          ) : null}
          <button
            onClick={(e) => {
              stop(e);
              onMaintenance();
            }}
            className="ml-auto flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <Wrench className="size-3.5" />
            {openTickets > 0 ? `${openTickets} open` : 'No tickets'}
          </button>
        </div>
      </div>
    </CatalogCard>
  );
}

export default function Catalog() {
  const applications = useAppStore((s) => s.applications);
  const tickets = useAppStore((s) => s.tickets);
  const navigate = useNavigate();
  const [tab, setTab] = useState('applications');
  const [selectedApp, setSelectedApp] = useState<string | null>(null);

  const availableApps = useMemo(
    () =>
      applications
        .filter((a) => a.phase === 'done')
        .sort((a, b) => a.name.localeCompare(b.name)),
    [applications],
  );
  const openByApp = useMemo(() => openTicketsByApp(tickets), [tickets]);

  return (
    <PageShell
      title="Catalog"
      description="Everything the factory makes available — applications, skills and MCPs."
    >
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="applications" count={availableApps.length}>
            Applications
          </TabsTrigger>
          <TabsTrigger value="skills" count={CATALOG_SKILLS.length}>
            Skills
          </TabsTrigger>
          <TabsTrigger value="mcps" count={CATALOG_MCPS.length}>
            MCPs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="applications" className="pt-4">
          {availableApps.length === 0 ? (
            <EmptyState
              icon={<Boxes className="size-6" />}
              title="No applications yet"
              description="Delivered applications will appear here once they reach Done."
            />
          ) : (
            <div className={GRID}>
              {availableApps.map((app) => (
                <AppCard
                  key={app.id}
                  app={app}
                  openTickets={openByApp.get(app.id) ?? 0}
                  onOpen={() => setSelectedApp(app.id)}
                  onMaintenance={() => navigate('/kanban?view=maintenance')}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="skills" className="pt-4">
          <div className={GRID}>
            {CATALOG_SKILLS.map((skill) => (
              <CatalogCard
                key={skill.id}
                title={
                  <span className="flex items-center gap-2">
                    <Sparkles className="size-4 text-accent" />
                    {skill.name}
                  </span>
                }
                badge={<Badge variant="secondary">{skill.category}</Badge>}
                description={skill.description}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="mcps" className="pt-4">
          <div className={GRID}>
            {CATALOG_MCPS.map((mcp) => (
              <CatalogCard
                key={mcp.id}
                title={
                  <span className="flex items-center gap-2">
                    <Plug className="size-4 text-accent" />
                    {mcp.name}
                  </span>
                }
                badge={<Badge variant="secondary">{mcp.category}</Badge>}
                description={mcp.description}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <ApplicationDrawer appId={selectedApp} onClose={() => setSelectedApp(null)} />
    </PageShell>
  );
}
