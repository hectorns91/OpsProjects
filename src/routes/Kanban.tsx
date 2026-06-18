import { Button, PageShell } from '@vsbs/portal-ui';
import { useMemo, useState } from 'react';
import { ApplicationDrawer } from '@/components/ApplicationDrawer';
import { Board } from '@/components/kanban/Board';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function Kanban() {
  const applications = useAppStore((s) => s.applications);
  const users = useAppStore((s) => s.users);
  const moveApplicationPhase = useAppStore((s) => s.moveApplicationPhase);
  const me = useCurrentUser();
  const [selected, setSelected] = useState<string | null>(null);
  const [mineOnly, setMineOnly] = useState(false);

  const isEngineer = me.role === 'engineer';

  const visible = useMemo(
    () => (mineOnly ? applications.filter((a) => a.assigneeIds.includes(me.id)) : applications),
    [applications, mineOnly, me.id],
  );

  return (
    <PageShell
      title="Kanban"
      description="Application delivery by phase. Drag cards between columns."
      maxWidth="full"
      actions={
        isEngineer ? (
          <Button variant={mineOnly ? 'accent' : 'outline'} onClick={() => setMineOnly((v) => !v)}>
            {mineOnly ? 'Viewing my assignments' : 'Only my assignments'}
          </Button>
        ) : undefined
      }
    >
      <Board
        applications={visible}
        users={users}
        onOpen={setSelected}
        onMove={moveApplicationPhase}
      />
      <ApplicationDrawer appId={selected} onClose={() => setSelected(null)} />
    </PageShell>
  );
}
