import {
  CHART_AXIS_PROPS,
  CHART_COLORS,
  CHART_PALETTE,
  CHART_TOOLTIP_STYLE,
} from '@vsbs/nocturne-ui';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonthPoint, NamedCount } from '@/domain/kpis';

const cursorFill = { fill: 'hsl(var(--surface-2))' };

/** Monthly trend area chart. */
export function TrendArea({ data }: { data: MonthPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} vertical={false} />
        <XAxis {...CHART_AXIS_PROPS} dataKey="month" />
        <YAxis {...CHART_AXIS_PROPS} allowDecimals={false} width={28} />
        <Tooltip {...CHART_TOOLTIP_STYLE} />
        <Area
          type="monotone"
          dataKey="value"
          name="Requests"
          stroke={CHART_COLORS.primary}
          fill={CHART_COLORS.primaryFill}
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Single-color vertical bars. */
export function CountBars({ data, color }: { data: MonthPoint[]; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} vertical={false} />
        <XAxis {...CHART_AXIS_PROPS} dataKey="month" />
        <YAxis {...CHART_AXIS_PROPS} allowDecimals={false} width={28} />
        <Tooltip {...CHART_TOOLTIP_STYLE} cursor={cursorFill} />
        <Bar dataKey="value" name="Deliveries" fill={color ?? CHART_COLORS.success} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Vertical bars with palette colors (one per category). */
export function CategoryBars({ data }: { data: NamedCount[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} vertical={false} />
        <XAxis {...CHART_AXIS_PROPS} dataKey="label" />
        <YAxis {...CHART_AXIS_PROPS} allowDecimals={false} width={28} />
        <Tooltip {...CHART_TOOLTIP_STYLE} cursor={cursorFill} />
        <Bar dataKey="count" name="Total" radius={[4, 4, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={d.key} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Horizontal bars (e.g. load per engineer). */
export function HorizontalBars({ data }: { data: NamedCount[] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(140, data.length * 52)}>
      <BarChart layout="vertical" data={data} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} horizontal={false} />
        <XAxis type="number" {...CHART_AXIS_PROPS} allowDecimals={false} />
        <YAxis type="category" dataKey="label" {...CHART_AXIS_PROPS} width={96} />
        <Tooltip {...CHART_TOOLTIP_STYLE} cursor={cursorFill} />
        <Bar dataKey="count" name="Active apps" fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} barSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
