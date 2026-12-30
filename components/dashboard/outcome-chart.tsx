'use client'

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { TradeResult } from '@/lib/types'

const SLICES: { key: TradeResult; color: string }[] = [
  { key: 'TP', color: 'var(--positive)' },
  { key: 'SL', color: 'var(--negative)' },
  { key: 'BE', color: 'var(--neutral-ink)' },
]

const pct = (n: number, total: number) => (total ? `${((n / total) * 100).toFixed(1)}%` : '0.0%')

export function OutcomeChart({ counts }: { counts: Record<TradeResult, number> }) {
  const total = counts.TP + counts.SL + counts.BE
  const data = SLICES.map((s) => ({ ...s, value: counts[s.key] })).filter((d) => d.value > 0)
  const label = `Trade outcome donut chart. ${SLICES.map((s) => `${s.key} ${counts[s.key]} (${pct(counts[s.key], total)})`).join(', ')}.`

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[220px] w-full" role="img" aria-label={label}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="key"
              innerRadius="68%"
              outerRadius="100%"
              stroke="none"
              startAngle={90}
              endAngle={-270}
              isAnimationActive={false}
            >
              {data.map((d) => (
                <Cell key={d.key} fill={d.color} />
              ))}
            </Pie>
            <Tooltip
              isAnimationActive={false}
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <div className="rounded-md border border-border bg-card px-3 py-2 text-xs shadow-pop">
                    <span className="font-medium">{payload[0].name}</span>{' '}
                    <span className="tabular-nums text-muted-foreground">{payload[0].value} trades</span>
                  </div>
                ) : null
              }
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" aria-hidden>
          <span className="text-xs text-muted-foreground">Trades</span>
          <span className="text-xl font-semibold tabular-nums">{total}</span>
        </div>
      </div>
      <ul className="flex flex-col gap-2">
        {SLICES.map((s) => (
          <li key={s.key} className="flex items-center gap-2 text-sm">
            <span className="size-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
            <span className="font-medium">{s.key}</span>
            <span className="ml-auto tabular-nums text-muted-foreground">
              {counts[s.key]} {counts[s.key] === 1 ? 'trade' : 'trades'} ({pct(counts[s.key], total)})
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
