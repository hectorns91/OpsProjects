import { format, isSameMonth, startOfMonth, subMonths } from 'date-fns';
import { daysBetween, daysSince } from '@/lib/format';
import {
  PHASE_LABEL,
  PHASE_ORDER,
  REQUEST_STATUS_LABEL,
  type Application,
  type Phase,
  type Request,
  type RequestStatus,
  type User,
} from './types';

const OPEN_STATUSES: RequestStatus[] = ['new', 'in_triage', 'needs_info'];
const isDelivered = (a: Application): boolean => a.phase === 'done';
const deliveredAt = (a: Application): string => a.uat.approvedAt ?? a.phaseEnteredAt;

export interface Kpis {
  totalRequests: number;
  openRequests: number;
  inTriage: number;
  appsInProgress: number;
  appsDelivered: number;
  avgCycleDays: number;
  deliveredThisMonth: number;
  deliveredDelta: number;
}

export function computeKpis(requests: Request[], applications: Application[]): Kpis {
  const now = new Date();
  const lastMonth = subMonths(now, 1);
  const delivered = applications.filter(isDelivered);

  const cycleDays = delivered.map((a) => daysBetween(a.createdAt, deliveredAt(a)));
  const avgCycleDays = cycleDays.length
    ? Math.round(cycleDays.reduce((s, n) => s + n, 0) / cycleDays.length)
    : 0;

  const deliveredThisMonth = delivered.filter((a) => isSameMonth(new Date(deliveredAt(a)), now)).length;
  const deliveredLastMonth = delivered.filter((a) => isSameMonth(new Date(deliveredAt(a)), lastMonth)).length;

  return {
    totalRequests: requests.length,
    openRequests: requests.filter((r) => OPEN_STATUSES.includes(r.status)).length,
    inTriage: requests.filter((r) => r.status === 'in_triage' || r.status === 'new').length,
    appsInProgress: applications.filter((a) => !isDelivered(a)).length,
    appsDelivered: delivered.length,
    avgCycleDays,
    deliveredThisMonth,
    deliveredDelta: deliveredThisMonth - deliveredLastMonth,
  };
}

export interface NamedCount {
  key: string;
  label: string;
  count: number;
}

export function requestsByStatus(requests: Request[]): NamedCount[] {
  return (Object.keys(REQUEST_STATUS_LABEL) as RequestStatus[]).map((status) => ({
    key: status,
    label: REQUEST_STATUS_LABEL[status],
    count: requests.filter((r) => r.status === status).length,
  }));
}

export function appsByPhase(applications: Application[]): NamedCount[] {
  return PHASE_ORDER.map((phase: Phase) => ({
    key: phase,
    label: PHASE_LABEL[phase],
    count: applications.filter((a) => a.phase === phase).length,
  }));
}

export function requestsByDepartment(requests: Request[]): NamedCount[] {
  const map = new Map<string, number>();
  for (const r of requests) map.set(r.department, (map.get(r.department) ?? 0) + 1);
  return [...map.entries()]
    .map(([label, count]) => ({ key: label, label, count }))
    .sort((a, b) => b.count - a.count);
}

export function appsByEngineer(applications: Application[], users: User[]): NamedCount[] {
  const engineers = users.filter((u) => u.role === 'engineer');
  return engineers
    .map((eng) => ({
      key: eng.id,
      label: eng.name,
      count: applications.filter((a) => !isDelivered(a) && a.assigneeIds.includes(eng.id)).length,
    }))
    .sort((a, b) => b.count - a.count);
}

export interface MonthPoint {
  month: string;
  value: number;
}

function lastMonths(n: number): Date[] {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => startOfMonth(subMonths(now, n - 1 - i)));
}

export function throughputByMonth(applications: Application[], n = 6): MonthPoint[] {
  const delivered = applications.filter(isDelivered);
  return lastMonths(n).map((d) => ({
    month: format(d, 'LLL'),
    value: delivered.filter((a) => isSameMonth(new Date(deliveredAt(a)), d)).length,
  }));
}

export function requestsCreatedByMonth(requests: Request[], n = 6): MonthPoint[] {
  return lastMonths(n).map((d) => ({
    month: format(d, 'LLL'),
    value: requests.filter((r) => isSameMonth(new Date(r.createdAt), d)).length,
  }));
}

const AGED_DAYS = 7;

export function agedRequests(requests: Request[]): Request[] {
  return requests
    .filter((r) => OPEN_STATUSES.includes(r.status) && daysSince(r.updatedAt) > AGED_DAYS)
    .sort((a, b) => daysSince(b.updatedAt) - daysSince(a.updatedAt));
}

export function stalledApps(applications: Application[]): Application[] {
  return applications
    .filter((a) => !isDelivered(a) && daysSince(a.phaseEnteredAt) > AGED_DAYS)
    .sort((a, b) => daysSince(b.phaseEnteredAt) - daysSince(a.phaseEnteredAt));
}
