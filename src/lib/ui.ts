import type { BadgeProps, TagProps } from '@vsbs/portal-ui';
import type { Phase, Priority, RequestStatus, Urgency } from '@/domain/types';

type BadgeVariant = BadgeProps['variant'];
type Tone = TagProps['tone'];

export const requestStatusVariant: Record<RequestStatus, BadgeVariant> = {
  new: 'accent',
  in_triage: 'warning',
  needs_info: 'secondary',
  approved: 'success',
  rejected: 'destructive',
};

export const phaseVariant: Record<Phase, BadgeVariant> = {
  backlog: 'secondary',
  mock_build: 'accent',
  mock_gate: 'warning',
  integration_build: 'accent',
  integration_gate: 'warning',
  uat: 'warning',
  done: 'success',
};

export const priorityTone: Record<Priority, Tone> = {
  low: 'muted',
  medium: 'warning',
  high: 'danger',
};

export const urgencyTone: Record<Urgency, Tone> = {
  low: 'muted',
  medium: 'warning',
  high: 'danger',
};
