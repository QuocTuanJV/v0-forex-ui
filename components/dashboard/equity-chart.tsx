'use client'

import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatShortDate } from '@/lib/format'

type Point = { x: number; r: number; code: string }

const tooltipFmt = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
})

const axisR = (v: number) => `${v.toFixed(2)}R`

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: Point }[] }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 text-xs shadow-pop">
      <p className="tabular-nums text-muted-foreground">{tooltipFmt.format(new Date(p.x)).replace(',', '')}</p>
      <p className="mt-0.5 font-semibold tabular-nums">{axisR(p.r)}</p>
    </div>
  )
}

export function EquityChart({ data }: { data: Point[] }) {
  const finalR = data.at(-1)?.r ?? 0
  return (
    <div
      className="h-[300px] w-full"
      role="img"
      aria-label={`Cumulative R line chart with ${data.length} closed trades. Final cumulative R ${finalR >= 0 ? '+' : ''}${finalR.toFixed(2)}R.`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="x"
            type="number"
            scale="time"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(v) => formatShortDate(new Date(v).toISOString())}
            tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            axisLine={{ stroke: 'var(--chart-grid)' }}
            tickLine={false}
            minTickGap={48}
          />
          <YAxis
            tickFormatter={axisR}
            tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <ReferenceLine y={0} stroke="var(--subtle)" strokeWidth={1} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--subtle)', strokeWidth: 1 }} isAnimationActive={false} />
          <Line
            type="linear"
            dataKey="r"
            stroke="var(--chart-line)"
            strokeWidth={2}
            dot={data.length <= 20 ? { r: data.length === 1 ? 5 : 3, fill: 'var(--chart-line)', strokeWidth: 0 } : false}
            activeDot={{ r: 5, strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
