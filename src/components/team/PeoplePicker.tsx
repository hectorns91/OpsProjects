import { Avatar, Button, SearchableSelect } from '@vsbs/nocturne-ui';
import { X } from 'lucide-react';
import { useState } from 'react';
import type { User } from '@/domain/types';

interface PeoplePickerProps {
  /** Candidate pool (the caller filters out roles / the lead as needed). */
  pool: User[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  placeholder?: string;
  emptyHint?: string;
}

/** Search a person, press Add to append them, and remove via the chip's ✕.
 *  The app's pattern for building a list of people (contributors, stakeholders). */
export function PeoplePicker({
  pool,
  selectedIds,
  onChange,
  placeholder = 'Search people to add…',
  emptyHint,
}: PeoplePickerProps) {
  const [pick, setPick] = useState('');
  const available = pool.filter((u) => !selectedIds.includes(u.id));

  const add = () => {
    if (!pick || selectedIds.includes(pick)) return;
    onChange([...selectedIds, pick]);
    setPick('');
  };
  const remove = (id: string) => onChange(selectedIds.filter((v) => v !== id));

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <SearchableSelect
          options={available.map((u) => ({ value: u.id, label: u.name }))}
          value={pick}
          onChange={setPick}
          placeholder={placeholder}
          searchable
          className="flex-1"
        />
        <Button type="button" variant="outline" onClick={add} disabled={!pick}>
          Add
        </Button>
      </div>
      {selectedIds.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selectedIds.map((id) => {
            const u = pool.find((p) => p.id === id);
            return (
              <span
                key={id}
                className="flex items-center gap-2 rounded-full border border-border bg-surface-2 py-1 pl-1 pr-2 text-sm"
              >
                <Avatar size="sm" initials={u?.initials} alt={u?.name} />
                {u?.name ?? id}
                <button
                  type="button"
                  onClick={() => remove(id)}
                  aria-label={`Remove ${u?.name ?? id}`}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </span>
            );
          })}
        </div>
      ) : emptyHint ? (
        <p className="text-sm text-faint">{emptyHint}</p>
      ) : null}
    </div>
  );
}
