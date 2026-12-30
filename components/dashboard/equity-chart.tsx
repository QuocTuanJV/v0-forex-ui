'use client'

import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatR, formatShortDate } from '@/lib/format'

type Point = { x: number; r: number; code: string }

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: Point }[] }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-pop">
      <p className="font-mono text-muted-foreground">{p.code}</p>
      <p className="mt-0.5 flex justify-between gap-4">
        <span className="text-muted-foreground">{formatShortDate(new Date(p.x).toISOString())}</span>
        <span className="font-semibold tabular-nums">{formatR(p.r)}</span>
      </p>
    </div>
  )
}

export function EquityChart({ data }: { data: Point[] }) {
  const withStart = data.length ? [{ x: data[0].x - 86_400_000, r: 0, code: 'Start' }, ...data] : data
  return (
    <div className="h-64 w-full" role="img" aria-label={`Cumulative R over ${data.length} closed trades, ending at ${formatR(data.at(-1)?.r ?? 0)}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={withStart} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="eqFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-line)" stopOpacity={0.18} />
              <stop offset="100%" stopColor="var(--chart-line)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="x"
            type="number"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(v) => formatShortDate(new Date(v).toISOString())}
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            axisLine={false}
            tickLine={false}
            minTickGap={40}
          />
          <YAxis
            tickFormatter={(v) => `${v}R`}
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <ReferenceLine y={0} stroke="var(--subtle)" strokeDasharray="3 3" />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--subtle)', strokeWidth: 1 }} />
          <Area type="monotone" dataKey="r" stroke="var(--chart-line)" strokeWidth={2} fill="url(#eqFill)" dot={false} activeDot={{ r: 4 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
