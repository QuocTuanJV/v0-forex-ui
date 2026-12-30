'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { CircleCheckBig, ImageOff, ListChecks, Plus, Trash2 } from 'lucide-react'
import { useJournal } from '@/components/journal-provider'
import { Button } from '@/components/ds/button'
import { Select } from '@/components/ds/field'
import { EmptyState, Notice, PageHeader, type NoticeState } from '@/components/ds/feedback'
import { DirectionTag } from '@/components/ds/badge'
import { formatDateTime } from '@/lib/format'
import { TODAY } from '@/lib/mock-data'
import type { Direction, Trade } from '@/lib/types'
import { CloseTradeDialog, CreateTradeDialog, DeleteTradeDialog } from './trade-dialogs'

function age(iso: string) {
  const h = Math.max(0, Math.round((TODAY.getTime() - new Date(iso).getTime()) / 3_600_000))
  return h < 24 ? `${h}h` : `${Math.floor(h / 24)}d ${h % 24}h`
}

export function OpenTradesView() {
  const { trades, projects, projectName } = useJournal()
  const [projectId, setProjectId] = useState('all')
  const [creating, setCreating] = useState(false)
  const [closing, setClosing] = useState<Trade | null>(null)
  const [deleting, setDeleting] = useState<Trade | null>(null)
  const [notice, setNotice] = useState<NoticeState | null>(null)

  const [symbol, setSymbol] = useState('all')
  const [direction, setDirection] = useState<'all' | Direction>('all')

  const symbols = useMemo(
    () => Array.from(new Set(trades.filter((t) => t.status === 'OPEN').map((t) => t.symbol))).sort(),
    [trades],
  )

  const open = useMemo(
    () =>
      trades
        .filter(
          (t) =>
            t.status === 'OPEN' &&
            (projectId === 'all' || t.projectId === projectId) &&
            (symbol === 'all' || t.symbol === symbol) &&
            (direction === 'all' || t.direction === direction),
        )
        .sort((a, b) => b.entryDate.localeCompare(a.entryDate)),
    [trades, projectId, symbol, direction],
  )

  const filtered = projectId !== 'all' || symbol !== 'all' || direction !== 'all'
  const resetFilters = () => {
    setProjectId('all')
    setSymbol('all')
    setDirection('all')
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Open Trades"
        actions={
          <Button onClick={() => setCreating(true)} disabled={!projects.length}>
            <Plus />
            New trade
          </Button>
        }
      >
        <p className="text-sm text-muted-foreground">
          {open.length} open {open.length === 1 ? 'position' : 'positions'} awaiting an exit.
        </p>
      </PageHeader>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1.5 text-xs font-medium text-muted-foreground">
          Project
          <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="all">All projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground sm:w-40">
          Symbol
          <Select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
            <option value="all">All symbols</option>
            {symbols.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground sm:w-36">
          Direction
          <Select value={direction} onChange={(e) => setDirection(e.target.value as 'all' | Direction)}>
            <option value="all">All</option>
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
          </Select>
        </label>
        {filtered && (
          <Button variant="ghost" onClick={resetFilters}>
            Clear
          </Button>
        )}
      </div>

      {notice && (
        <Notice tone={notice.tone} onDismiss={() => setNotice(null)}>
          {notice.message}
        </Notice>
      )}

      {open.length === 0 && filtered ? (
        <EmptyState icon={ListChecks} title="No matching open trades" description="No open position matches these filters.">
          <Button size="sm" variant="outline" onClick={resetFilters}>
            Clear filters
          </Button>
        </EmptyState>
      ) : open.length === 0 ? (
        <EmptyState icon={ListChecks} title="No open trades" description="Every trade in this scope is closed. Open a new one when you enter a position.">
          <Button size="sm" onClick={() => setCreating(true)} disabled={!projects.length}>
            <Plus />
            New trade
          </Button>
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {open.map((t) => (
            <li key={t.id} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-soft sm:flex-row sm:items-center">
              <Link
                href={`/trades/${t.id}`}
                className="flex min-w-0 flex-1 items-center gap-4 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary/60">
                  {t.images.entry ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.images.entry} alt="" className="size-full object-cover" />
                  ) : (
                    <ImageOff className="size-4 text-subtle" aria-label="Entry screenshot missing" />
                  )}
                </div>
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold">{t.symbol}</span>
                    <DirectionTag direction={t.direction} colored />
                    <span className="font-mono text-xs text-muted-foreground">{t.code}</span>
                  </span>
                  <span className="truncate text-sm text-muted-foreground">
                    {projectName(t.projectId)} · Entered {formatDateTime(t.entryDate)} · <span className="tabular-nums">{age(t.entryDate)}</span>
                  </span>
                  {!t.images.entry && <span className="text-xs font-medium text-warning-ink">Entry screenshot missing</span>}
                </div>
              </Link>
              <div className="flex items-center gap-2 sm:shrink-0">
                <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => setClosing(t)}>
                  <CircleCheckBig />
                  Close trade
                </Button>
                <Button variant="ghost-destructive" size="icon" aria-label={`Delete ${t.code}`} onClick={() => setDeleting(t)}>
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <CreateTradeDialog
        open={creating}
        onClose={() => setCreating(false)}
        defaultProjectId={projectId === 'all' ? undefined : projectId}
        onCreated={(t) => setNotice({ tone: 'success', message: `Trade ${t.code} opened.` })}
      />
      <CloseTradeDialog trade={closing} onClose={() => setClosing(null)} />
      <DeleteTradeDialog trade={deleting} onClose={() => setDeleting(null)} onDeleted={() => setNotice({ tone: 'success', message: 'Trade deleted.' })} />
    </div>
  )
}
