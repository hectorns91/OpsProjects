import { SearchableSelect } from '@vsbs/nocturne-ui';
import type { ApplicationTeam, User } from '@/domain/types';
import { PeoplePicker } from './PeoplePicker';

function Section({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
        {label}
        {hint ? <span className="ml-2 font-normal normal-case tracking-normal text-faint">{hint}</span> : null}
      </h4>
      {children}
    </div>
  );
}

interface TeamFieldsProps {
  users: User[];
  team: Required<Pick<ApplicationTeam, 'contributorIds' | 'stakeholderUserIds'>> & {
    leadEngineerId?: string;
  };
  onChange: (patch: ApplicationTeam) => void;
  /** Mark the lead engineer as required (triage approval gate). */
  requireLead?: boolean;
}

/** Lead engineer + contributors + stakeholders (all people).
 *  Shared by the triage panel (local state) and the application drawer (store). */
export function TeamFields({ users, team, onChange, requireLead }: TeamFieldsProps) {
  const { leadEngineerId, contributorIds, stakeholderUserIds } = team;
  const engineers = users.filter((u) => u.role === 'engineer');
  // Contributors review/approve — anyone but the requester pool, and not the lead.
  const contributorPool = users.filter((u) => u.role !== 'requester' && u.id !== leadEngineerId);

  return (
    <div className="space-y-4">
      <Section label="Lead engineer" hint={requireLead ? 'required' : undefined}>
        <SearchableSelect
          options={engineers.map((e) => ({ value: e.id, label: e.name }))}
          value={leadEngineerId ?? ''}
          onChange={(v) => onChange({ leadEngineerId: v || undefined })}
          placeholder="Choose the engineer who will build it…"
          searchable
          clearable
          className="w-full"
        />
      </Section>

      <Section label="Contributors" hint="review & approve changes">
        <PeoplePicker
          pool={contributorPool}
          selectedIds={contributorIds}
          onChange={(ids) => onChange({ contributorIds: ids })}
          emptyHint="No contributors yet."
        />
      </Section>

      <Section label="Stakeholders" hint="consulted for delivery">
        <PeoplePicker
          pool={users}
          selectedIds={stakeholderUserIds}
          onChange={(ids) => onChange({ stakeholderUserIds: ids })}
          emptyHint="No stakeholders yet."
        />
      </Section>
    </div>
  );
}
