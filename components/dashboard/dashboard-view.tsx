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
import { OutcomeChart } from './outcome-chart'

function Panel({ title, id, children, className }: { title: string; id: string; children: React.ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={cn('flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-soft', className)}>
      <h2 id={id} className="text-base font-semibold">
        {title}
      </h2>
      {children}
    </section>
  )
}

function PrimaryKpi({ label, value, help, tone }: { label: string; value: string; help: string; tone?: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 shadow-soft">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className={cn('text-3xl font-semibold tracking-tight tabular-nums', tone)}>{value}</span>
      <span className="text-xs leading-relaxed text-muted-foreground">{help}</span>
    </div>
  )
}

function StatCell({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex flex-col gap-1 bg-card px-4 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('text-lg font-semibold tabular-nums', tone)}>{value}</dd>
    </div>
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

  const winners = closed.filter((t) => (t.resultR ?? 0) > 0).length
  const losers = closed.filter((t) => (t.resultR ?? 0) < 0).length
  const avgWin = winners ? m.grossProfitR / winners : null
  const avgLoss = losers ? -m.grossLossR / losers : null
  const pf = m.profitFactor === 'infinite' ? '∞' : m.profitFactor === null ? '—' : m.profitFactor.toFixed(2)
  const hasFilters = projectId !== 'all' || from || to

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Dashboard">
        <p className="text-sm text-muted-foreground">Performance from closed trades, measured in R.</p>
      </PageHeader>

      <section aria-label="Filters" className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft md:flex-row md:items-end">
        <label className="flex flex-col gap-1.5 md:w-60">
          <span className="text-xs font-medium text-muted-foreground">Project</span>
          <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="all">All projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </label>
        <div className="flex gap-3">
          <label className="flex flex-1 flex-col gap-1.5 md:w-40 md:flex-none">
            <span className="text-xs font-medium text-muted-foreground">Exit from</span>
            <Input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="flex flex-1 flex-col gap-1.5 md:w-40 md:flex-none">
            <span className="text-xs font-medium text-muted-foreground">Exit to</span>
            <Input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          </label>
        </div>
        <div className="flex items-center gap-3 md:ml-auto">
          <span className="text-sm tabular-nums text-muted-foreground">
            {closed.length} closed · {openCount} open
          </span>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setProjectId('all')
                setFrom('')
                setTo('')
              }}
            >
              Reset
            </Button>
          )}
        </div>
      </section>

      {closed.length === 0 ? (
        <EmptyState icon={BarChart3} title="No closed trades yet" description="Performance metrics appear once you close your first trade in this scope.">
          <Link href="/open-trades" className={buttonClass('outline', 'sm')}>
            View open trades
          </Link>
        </EmptyState>
      ) : (
        <>
          <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <PrimaryKpi label="Net R" value={formatR(m.netR)} tone={rTone(m.netR)} help="Sum of R across closed trades" />
            <PrimaryKpi label="Win rate" value={formatPct(m.winRate)} help="Winning ÷ (winning + losing), excludes BE" />
            <PrimaryKpi label="Expectancy" value={formatR(m.expectancy)} tone={rTone(m.expectancy)} help="Average R per closed trade" />
            <PrimaryKpi label="Profit factor" value={pf} help="Gross profit R ÷ gross loss R" />
          </section>

          <dl
            aria-label="Trade breakdown"
            className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border shadow-soft sm:grid-cols-3 lg:grid-cols-6"
          >
            <StatCell label="Closed trades" value={String(m.totalTrades)} />
            <StatCell label="TP" value={String(counts.TP)} tone="text-positive" />
            <StatCell label="SL" value={String(counts.SL)} tone="text-negative" />
            <StatCell label="BE" value={String(counts.BE)} tone="text-neutral-ink" />
            <StatCell label="Avg win" value={formatR(avgWin)} tone={rTone(avgWin)} />
            <StatCell label="Avg loss" value={formatR(avgLoss)} tone={rTone(avgLoss)} />
          </dl>

          <div className="grid gap-4 lg:grid-cols-3">
            <Panel title="Cumulative R" id="eq-h" className="lg:col-span-2">
              <EquityChart data={series} />
            </Panel>
            <Panel title="Trade outcomes" id="outcomes-h">
              <OutcomeChart counts={counts} />
            </Panel>
          </div>

          <section aria-labelledby="recent-h" className="rounded-xl border border-border bg-card shadow-soft">
            <div className="flex items-center justify-between px-6 py-4">
              <h2 id="recent-h" className="text-base font-semibold">
                Recently closed
              </h2>
              <Link href="/trade-history" className="inline-flex items-center gap-1 text-sm font-medium text-info-ink hover:underline">
                Trade history
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
            <ul className="divide-y divide-border border-t border-border">
              {recent.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/trades/${t.id}`}
                    className="flex items-center gap-3 px-6 py-3 transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"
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
