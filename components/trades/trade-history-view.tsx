'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'
import { FileSpreadsheet, History, Search, Trash2 } from 'lucide-react'
import { useJournal } from '@/components/journal-provider'
import { Button } from '@/components/ds/button'
import { Input, Select } from '@/components/ds/field'
import { EmptyState, Notice, PageHeader, type NoticeState } from '@/components/ds/feedback'
import { CleanupBanner } from '@/components/ds/cleanup-banner'
import { DirectionTag, ResultBadge, RValue } from '@/components/ds/badge'
import { computeMetrics } from '@/lib/metrics'
import { formatDateTime, formatR, formatShortDate, rTone } from '@/lib/format'
import { EXPORT_LIMIT, ExportLimitError, exportClosedTrades } from '@/lib/excel-export'
import { TODAY } from '@/lib/mock-data'
import type { Direction, Trade } from '@/lib/types'
import { cn } from '@/lib/utils'
import { DeleteTradeDialog } from './trade-dialogs'

type Sort = 'exit-desc' | 'exit-asc' | 'r-desc' | 'r-asc'

const SORTERS: Record<Sort, (a: Trade, b: Trade) => number> = {
  'exit-desc': (a, b) => (b.exitDate as string).localeCompare(a.exitDate as string) || b.createdAt.localeCompare(a.createdAt),
  'exit-asc': (a, b) => (a.exitDate as string).localeCompare(b.exitDate as string) || a.createdAt.localeCompare(b.createdAt),
  'r-desc': (a, b) => (b.resultR ?? 0) - (a.resultR ?? 0),
  'r-asc': (a, b) => (a.resultR ?? 0) - (b.resultR ?? 0),
}

export function TradeHistoryView() {
  const { trades, projects, projectName } = useJournal()
  const params = useSearchParams()
  const [projectId, setProjectId] = useState(params.get('project') ?? 'all')
  const [result, setResult] = useState('all')
  const [direction, setDirection] = useState<'all' | Direction>('all')
  const [query, setQuery] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [sort, setSort] = useState<Sort>('exit-desc')
  const [deleting, setDeleting] = useState<Trade | null>(null)
  const [exporting, setExporting] = useState(false)
  const [notice, setNotice] = useState<NoticeState | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase()
    return trades
      .filter((t) => t.status === 'CLOSED')
      .filter((t) => projectId === 'all' || t.projectId === projectId)
      .filter((t) => result === 'all' || t.result === result)
      .filter((t) => direction === 'all' || t.direction === direction)
      .filter((t) => !q || t.symbol.includes(q) || t.code.includes(q))
      .filter((t) => !from || (t.exitDate as string).slice(0, 10) >= from)
      .filter((t) => !to || (t.exitDate as string).slice(0, 10) <= to)
      .sort(SORTERS[sort])
  }, [trades, projectId, result, direction, query, from, to, sort])

  const m = computeMetrics(filtered)
  const hasFilters = projectId !== 'all' || result !== 'all' || direction !== 'all' || query || from || to

  function clearFilters() {
    setProjectId('all')
    setResult('all')
    setDirection('all')
    setQuery('')
    setFrom('')
    setTo('')
  }

  async function onExport() {
    setExporting(true)
    setNotice(null)
    try {
      await exportClosedTrades([...filtered].sort(SORTERS['exit-desc']), projectName, TODAY.toISOString().slice(0, 10))
      setNotice({ tone: 'success', message: `Exported ${filtered.length} ${filtered.length === 1 ? 'trade' : 'trades'}.` })
    } catch (e) {
      setNotice({
        tone: 'error',
        message:
          e instanceof ExportLimitError
            ? `This workbook supports up to ${EXPORT_LIMIT} trades to protect browser memory. Filter to a smaller project and try again.`
            : 'The Excel export failed. No workbook was downloaded. Please try again.',
      })
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Trade History"
        actions={
          <Button onClick={onExport} loading={exporting} disabled={!filtered.length} aria-label="Export Excel">
            {!exporting && <FileSpreadsheet />}
            {exporting ? 'Exporting...' : 'Export Excel'}
          </Button>
        }
      >
        <p className="text-sm text-muted-foreground">
          <span className="tabular-nums">{filtered.length}</span> {filtered.length === 1 ? 'trade' : 'trades'} ·{' '}
          <span className={cn('font-medium tabular-nums', rTone(m.netR))}>{formatR(m.netR)}</span>
        </p>
      </PageHeader>

      {notice && (
        <Notice tone={notice.tone} onDismiss={() => setNotice(null)}>
          {notice.message}
        </Notice>
      )}
      <CleanupBanner />

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,0.75fr)_minmax(0,0.85fr)_minmax(0,0.95fr)_minmax(0,0.95fr)_minmax(0,0.95fr)]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <Input aria-label="Search symbol or trade code" placeholder="Symbol or code" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
        </div>
        <Select aria-label="Project" value={projectId} onChange={(e) => setProjectId(e.target.value)} disabled={exporting}>
          <option value="all">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <Select aria-label="Result" value={result} onChange={(e) => setResult(e.target.value)}>
          <option value="all">All results</option>
          <option value="TP">TP</option>
          <option value="SL">SL</option>
          <option value="BE">BE</option>
        </Select>
        <Select aria-label="Direction" value={direction} onChange={(e) => setDirection(e.target.value as 'all' | Direction)}>
          <option value="all">All directions</option>
          <option value="BUY">BUY</option>
          <option value="SELL">SELL</option>
        </Select>
        <Input type="date" aria-label="Exit date from" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
        <Input type="date" aria-label="Exit date to" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
        <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="exit-desc">Newest exit</option>
          <option value="exit-asc">Oldest exit</option>
          <option value="r-desc">Highest R</option>
          <option value="r-asc">Lowest R</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={History} title={hasFilters ? 'No matching trades' : 'No closed trades yet'}>
          {hasFilters && (
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
          <table className="hidden w-full text-sm md:table">
            <thead className="border-b border-border bg-secondary/40 text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">Trade</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Project</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Entry</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Exit</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Result</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">ResultR</th>
                <th scope="col" className="w-12 px-2 py-2.5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((t) => (
                <tr key={t.id} className="group relative transition-colors hover:bg-secondary/50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/trades/${t.id}`}
                      className="flex flex-col gap-0.5 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-semibold">{t.symbol}</span>
                        <DirectionTag direction={t.direction} />
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">{t.code}</span>
                    </Link>
                  </td>
                  <td className="max-w-48 truncate px-4 py-3 text-muted-foreground">{projectName(t.projectId)}</td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums text-muted-foreground">{formatDateTime(t.entryDate)}</td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums text-muted-foreground">{formatDateTime(t.exitDate)}</td>
                  <td className="px-4 py-3">
                    <ResultBadge result={t.result} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <RValue value={t.resultR} className="font-medium" />
                  </td>
                  <td className="relative z-10 px-2 py-3 text-right">
                    <Button variant="ghost-destructive" size="icon-sm" aria-label={`Delete trade ${t.code}`} onClick={() => setDeleting(t)}>
                      <Trash2 />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-border md:hidden">
            {filtered.map((t) => (
              <li key={t.id} className="flex items-center gap-2 pr-2">
                <Link href={`/trades/${t.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 focus-visible:outline-none focus-visible:bg-secondary/60">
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
                  <RValue value={t.resultR} className="w-16 text-right text-sm font-medium" />
                </Link>
                <Button variant="ghost-destructive" size="icon-sm" aria-label={`Delete trade ${t.code}`} onClick={() => setDeleting(t)}>
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <DeleteTradeDialog trade={deleting} onClose={() => setDeleting(null)} onDeleted={() => setNotice({ tone: 'success', message: 'Trade deleted.' })} />
    </div>
  )
}
