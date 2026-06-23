import { SearchableSelect } from '@vsbs/nocturne-ui';
import { ROLE_LABEL } from '@/domain/types';
import { useAppStore } from '@/store/useAppStore';

/** Simulated identity switcher (no real auth in v1). */
export function RoleSwitcher() {
  const users = useAppStore((s) => s.users);
  const currentUserId = useAppStore((s) => s.currentUserId);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);

  const options = users.map((u) => ({ value: u.id, label: `${u.name} · ${ROLE_LABEL[u.role]}` }));

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs text-muted-foreground xl:inline">View as</span>
      <SearchableSelect
        options={options}
        value={currentUserId}
        onChange={setCurrentUser}
        searchable={false}
        className="w-44"
      />
    </div>
  );
}
