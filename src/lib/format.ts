import { differenceInCalendarDays, format, formatDistanceToNow } from 'date-fns';

export const relativeTime = (iso: string): string =>
  formatDistanceToNow(new Date(iso), { addSuffix: true });

export const formatDate = (iso: string): string =>
  format(new Date(iso), 'd MMM yyyy');

export const daysSince = (iso: string): number =>
  differenceInCalendarDays(new Date(), new Date(iso));

export const daysBetween = (aIso: string, bIso: string): number =>
  differenceInCalendarDays(new Date(bIso), new Date(aIso));
