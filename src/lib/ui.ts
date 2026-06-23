import type { BadgeProps, TagProps } from '@vsbs/nocturne-ui';
import type {
  Phase,
  Priority,
  RequestKind,
  RequestStatus,
  TicketKind,
  TicketStatus,
  Urgency,
} from '@/domain/types';

type BadgeVariant = BadgeProps['variant'];
type Tone = TagProps['tone'];

export const requestStatusVariant: Record<RequestStatus, BadgeVariant> = {
  in_triage: 'accent',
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

export const ticketStatusVariant: Record<TicketStatus, BadgeVariant> = {
  backlog: 'secondary',
  in_progress: 'warning',
  waiting_deploy: 'accent',
  done: 'success',
};

export const requestKindTone: Record<RequestKind, Tone> = {
  new_app: 'muted',
  feature: 'accent',
  bug: 'danger',
};

export const ticketKindTone: Record<TicketKind, Tone> = {
  feature: 'accent',
  bug: 'danger',
};
