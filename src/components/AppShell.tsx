import { Header, Logo, PageSpinner, type NavItem } from '@vsbs/nocturne-ui';
import { Suspense } from 'react';
import {
  Boxes,
  Inbox,
  KanbanSquare,
  LayoutDashboard,
  ListChecks,
  RotateCcw,
} from 'lucide-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ROLE_LABEL } from '@/domain/types';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';
import { RoleSwitcher } from './RoleSwitcher';

/* Header-only navigation (no sidebar) — the Nocturne signature. The sidebar's
   three groups are flattened into a single horizontal nav, and the role switcher
   rides in the header `actions` slot. Requests are reached from the Requests tab
   (which carries its own "New request" action). */
const NAV: NavItem[] = [
  { id: '/', label: 'Overview', icon: <LayoutDashboard size={16} /> },
  { id: '/pedidos', label: 'Requests', icon: <Inbox size={16} /> },
  { id: '/triaje', label: 'Triage', icon: <ListChecks size={16} /> },
  { id: '/kanban', label: 'Kanban', icon: <KanbanSquare size={16} /> },
  { id: '/catalogo', label: 'Catalog', icon: <Boxes size={16} /> },
];

export default function AppShell() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useCurrentUser();
  const resetDemo = useAppStore((s) => s.resetDemo);

  // Highlight the nav item whose route prefixes the current path (so
  // /pedidos/nuevo keeps "Requests" active).
  const activeId =
    NAV.find((n) => (n.id === '/' ? pathname === '/' : pathname.startsWith(n.id)))?.id ?? '/';

  const brand = (
    <Logo
      mark={<img src="/verisk-logo.png" alt="" />}
      title="Operations Factory"
      subtitle="Internal app delivery"
    />
  );

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-surface-2 focus:px-4 focus:py-2 focus:text-[13px] focus:text-foreground focus:ring-2 focus:ring-accent"
      >
        Skip to content
      </a>

      <Header
        brand={brand}
        items={NAV}
        activeId={activeId}
        onSelect={navigate}
        onBrandClick={() => navigate('/')}
        actions={<RoleSwitcher />}
        user={{
          name: user.name,
          email: user.email,
          role: ROLE_LABEL[user.role],
          chips: [ROLE_LABEL[user.role], user.department],
          items: [{ label: 'Reset demo data', icon: <RotateCcw />, onClick: resetDemo }],
        }}
      />

      <main id="main" key={pathname} className="animate-fade-in">
        <Suspense fallback={<PageSpinner />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
