'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, BarChart3 } from 'lucide-react'
import { useJournal } from '@/components/journal-provider'
import { Button, buttonClass } from '@/components/ds/button'
import { Input, Select } from '@/components/ds/field'
import { EmptyState, PageHeader } from '@/components/ds/feedback'
import { DirectionTag, ResultBadge, RValue } from '@/components/ds/badge'
import { computeMetrics, cumulativeSeries, outcomeCounts, sortForSeries } from '@/lib/metrics'
import { formatPct, formatR, formatShortDate, rTone } from '@/lib/format'
import { cn } from '@/lib/utils'
import { EquityChart } from './equity-chart'

function Kpi({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-4 shadow-soft">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <span className={cn('text-2xl font-semibold tracking-tight tabular-nums', tone)}>{value}</span>
      {sub && <span className="text-xs tabular-nums text-muted-foreground">{sub}</span>}
    </div>
  )
}

function Outcomes({ counts }: { counts: { TP: number; SL: number; BE: number } }) {
  const total = counts.TP + counts.SL + counts.BE
  const rows = [
    { key: 'TP', label: 'Take profit', n: counts.TP, bar: 'bg-positive' },
    { key: 'SL', label: 'Stop loss', n: counts.SL, bar: 'bg-negative' },
    { key: 'BE', label: 'Breakeven', n: counts.BE, bar: 'bg-subtle' },
  ] as const
  return (
    <section aria-labelledby="outcomes-h" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-soft">
      <h2 id="outcomes-h" className="text-sm font-semibold">
        Outcomes
      </h2>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-secondary" aria-hidden>
        {rows.map((r) => (
          <div key={r.key} className={r.bar} style={{ width: total ? `${(r.n / total) * 100}%` : 0 }} />
        ))}
      </div>
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.key} className="flex items-center gap-3 text-sm">
            <span className={cn('size-2.5 rounded-sm', r.bar)} aria-hidden />
            <span className="flex-1 text-muted-foreground">{r.label}</span>
            <span className="font-semibold tabular-nums">{r.n}</span>
            <span className="w-12 text-right text-xs tabular-nums text-muted-foreground">
              {total ? `${Math.round((r.n / total) * 100)}%` : '—'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function DashboardView() {
  const { trades, projects, projectName } = useJournal()
  const [projectId, setProjectId] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const scoped = useMemo(() => (projectId === 'all' ? trades : trades.filter((t) => t.projectId === projectId)), [trades, projectId])
  const closed = useMemo(
    () =>
      scoped.filter((t) => {
        if (t.status !== 'CLOSED') return false
        const d = (t.exitDate as string).slice(0, 10)
        return (!from || d >= from) && (!to || d <= to)
      }),
    [scoped, from, to],
  )
  const openCount = scoped.filter((t) => t.status === 'OPEN').length
  const m = useMemo(() => computeMetrics(closed), [closed])
  const series = useMemo(() => cumulativeSeries(closed), [closed])
  const counts = useMemo(() => outcomeCounts(closed), [closed])
  const recent = useMemo(() => sortForSeries(closed).reverse().slice(0, 6), [closed])

  const pf = m.profitFactor === 'infinite' ? '∞' : m.profitFactor === null ? '—' : m.profitFactor.toFixed(2)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        actions={
          <>
            <Select aria-label="Filter by project" value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full sm:w-52">
              <option value="all">All projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
            <Input type="date" aria-label="Exit date from" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className="flex-1 sm:w-36 sm:flex-none" />
            <Input type="date" aria-label="Exit date to" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className="flex-1 sm:w-36 sm:flex-none" />
            {(from || to) && (
              <Button variant="ghost" size="sm" onClick={() => { setFrom(''); setTo('') }}>
                Clear dates
              </Button>
            )}
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          {closed.length} closed · {openCount} open
        </p>
      </PageHeader>

      {closed.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No closed trades yet"
          description="Performance metrics appear once you close your first trade in this scope."
        >
          <Link href="/open-trades" className={buttonClass('outline', 'sm')}>
            View open trades
          </Link>
        </EmptyState>
      ) : (
        <>
          <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            <div className="col-span-2 md:col-span-1">
              <Kpi
                label="Net R"
                value={formatR(m.netR)}
                tone={rTone(m.netR)}
                sub={`${formatR(m.grossProfitR, false)} won · ${formatR(-m.grossLossR)} lost`}
              />
            </div>
            <Kpi label="Closed trades" value={String(m.totalTrades)} />
            <Kpi label="Win rate" value={formatPct(m.winRate)} sub="Excludes breakeven" />
            <Kpi label="Expectancy" value={formatR(m.expectancy)} tone={rTone(m.expectancy)} />
            <Kpi label="Profit factor" value={pf} />
          </section>

          <div className="grid gap-4 lg:grid-cols-3">
            <section aria-labelledby="eq-h" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-soft lg:col-span-2">
              <div className="flex items-baseline justify-between gap-2">
                <h2 id="eq-h" className="text-sm font-semibold">
                  Cumulative R
                </h2>
                <span className={cn('text-sm font-semibold tabular-nums', rTone(m.netR))}>{formatR(m.netR)}</span>
              </div>
              <EquityChart data={series} />
            </section>
            <Outcomes counts={counts} />
          </div>

          <section aria-labelledby="recent-h" className="rounded-xl border border-border bg-card shadow-soft">
            <div className="flex items-center justify-between px-5 py-4">
              <h2 id="recent-h" className="text-sm font-semibold">
                Recently closed
              </h2>
              <Link href="/trade-history" className="inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:underline">
                Trade history
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <ul className="divide-y divide-border border-t border-border">
              {recent.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/trades/${t.id}`}
                    className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-secondary/50 focus-visible:outline-none focus-visible:bg-secondary/60"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{t.symbol}</span>
                        <DirectionTag direction={t.direction} />
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {projectName(t.projectId)} · {formatShortDate(t.exitDate as string)}
                      </span>
                    </div>
                    <ResultBadge result={t.result} />
                    <RValue value={t.resultR} className="w-16 text-right text-sm" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
