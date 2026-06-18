import {
  AppLayout,
  Button,
  Input,
  PageSpinner,
  Sidebar,
  Topbar,
  UserMenu,
  cn,
  type SidebarNavGroup,
  type SidebarNavItem,
} from '@vsbs/portal-ui';
import { Suspense } from 'react';
import {
  BadgeCheck,
  Inbox,
  KanbanSquare,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ROLE_LABEL } from '@/domain/types';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';
import { RoleSwitcher } from './RoleSwitcher';

const NAV: SidebarNavGroup[] = [
  {
    label: 'General',
    items: [{ id: '/', label: 'Overview', icon: <LayoutDashboard size={18} /> }],
  },
  {
    label: 'Requests',
    items: [
      { id: '/pedidos', label: 'Requests', icon: <Inbox size={18} /> },
      { id: '/pedidos/nuevo', label: 'New request', icon: <PlusCircle size={18} /> },
    ],
  },
  {
    label: 'Delivery',
    items: [
      { id: '/triaje', label: 'Triage', icon: <ListChecks size={18} /> },
      { id: '/kanban', label: 'Kanban', icon: <KanbanSquare size={18} /> },
      { id: '/validaciones', label: 'Validations', icon: <BadgeCheck size={18} /> },
    ],
  },
];

/** Left-aligned nav item (replicates the native one + text-left). */
function renderNavItem(item: SidebarNavItem, collapsed: boolean) {
  return (
    <button
      type="button"
      onClick={item.onClick}
      title={collapsed ? item.label : undefined}
      className={cn(
        'relative mx-1.5 flex h-9 w-[calc(100%-0.75rem)] items-center gap-3 rounded-md px-3 text-left text-sm font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
        item.active ? 'bg-accent/10 text-accent' : 'text-muted-foreground hover:bg-surface-2 hover:text-foreground',
        collapsed && 'mx-1 w-[calc(100%-0.5rem)] justify-center px-0',
      )}
    >
      {item.active ? (
        <span className="absolute bottom-1.5 left-0 top-1.5 w-[3px] rounded-full bg-accent" />
      ) : null}
      <span className={cn('h-5 w-5 shrink-0', item.active && 'text-accent')}>{item.icon}</span>
      {!collapsed ? <span className="flex-1 truncate">{item.label}</span> : null}
    </button>
  );
}

export default function AppShell() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useCurrentUser();
  const resetDemo = useAppStore((s) => s.resetDemo);

  const navGroups: SidebarNavGroup[] = NAV.map((group) => ({
    ...group,
    items: group.items.map((item) => ({
      ...item,
      active: pathname === item.id,
      onClick: () => navigate(item.id),
    })),
  }));

  const left = (
    <div className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input placeholder="Search requests and applications…" className="pl-9" />
    </div>
  );

  const right = (
    <div className="flex items-center gap-3">
      <RoleSwitcher />
      <UserMenu
        name={user.name}
        email={user.email}
        initials={user.initials}
        sections={[
          { label: 'Role', items: [ROLE_LABEL[user.role]] },
          { label: 'Department', items: [user.department] },
        ]}
        footer={
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={resetDemo}>
            <RotateCcw className="mr-2 size-4" />
            Reset demo data
          </Button>
        }
      />
    </div>
  );

  const brand = {
    logo: <img src="/verisk-logo.png" alt="Verisk" className="h-7 w-auto" />,
    title: 'App Factory',
    subtitle: 'Internal platform',
    onClick: () => navigate('/'),
  };

  return (
    <AppLayout
      sidebar={
        <Sidebar
          brand={brand}
          navGroups={navGroups}
          user={{ name: user.name, role: ROLE_LABEL[user.role], initials: user.initials }}
          renderNavItem={renderNavItem}
          persistKey="appfactory-sidebar"
        />
      }
      topbar={<Topbar left={left} right={right} />}
    >
      <Suspense fallback={<PageSpinner />}>
        <Outlet />
      </Suspense>
    </AppLayout>
  );
}
