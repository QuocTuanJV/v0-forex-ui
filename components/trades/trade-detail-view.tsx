'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowLeft, CircleCheckBig, FileQuestion, ImagePlus, RefreshCw, Trash2 } from 'lucide-react'
import { useJournal } from '@/components/journal-provider'
import { Button, buttonClass } from '@/components/ds/button'
import { EmptyState, Notice, type NoticeState } from '@/components/ds/feedback'
import { DirectionTag, ResultBadge, RValue, StatusBadge } from '@/components/ds/badge'
import { formatDateTime } from '@/lib/format'
import { inconsistencyMessage } from '@/lib/metrics'
import type { ImageKind, Trade } from '@/lib/types'
import { ImageFrame, ImagePlaceholder, useLightbox } from './image-panel'
import { CloseTradeDialog, DeleteReviewDialog, DeleteTradeDialog, ImageDialog } from './trade-dialogs'

const LABEL: Record<ImageKind, string> = { entry: 'Entry', exit: 'Exit', review: 'Review' }

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium tabular-nums">{children}</dd>
    </div>
  )
}

export function TradeDetailView({ id }: { id: string }) {
  const router = useRouter()
  const { trades, projectName } = useJournal()
  const trade = trades.find((t) => t.id === id)
  const { open: openLightbox, lightbox } = useLightbox()
  const [closing, setClosing] = useState<Trade | null>(null)
  const [deleting, setDeleting] = useState<Trade | null>(null)
  const [imageTarget, setImageTarget] = useState<{ trade: Trade; kind: ImageKind } | null>(null)
  const [deletingReview, setDeletingReview] = useState<Trade | null>(null)
  const [notice, setNotice] = useState<NoticeState | null>(null)

  if (!trade) {
    return (
      <EmptyState icon={FileQuestion} title="Trade not found" description="It may have been deleted, or the link is incorrect.">
        <Link href="/trade-history" className={buttonClass('outline', 'sm')}>
          Back to Trade History
        </Link>
      </EmptyState>
    )
  }

  const isOpen = trade.status === 'OPEN'
  const backHref = isOpen ? '/open-trades' : '/trade-history'
  const warning = inconsistencyMessage(trade.result, trade.resultR)

  function panel(kind: ImageKind) {
    const t = trade as Trade
    const src = t.images[kind]
    const title = `${LABEL[kind]} screenshot`
    let action: React.ReactNode = null
    let body: React.ReactNode

    if (src) {
      body = <ImageFrame src={src} alt={`${title} for ${t.code}`} onOpen={() => openLightbox({ src, alt: `${title} for ${t.code}`, title: `${title} · ${t.code}` })} />
      action = (
        <div className="flex">
          <Button variant="ghost" size="sm" onClick={() => setImageTarget({ trade: t, kind })}>
            <RefreshCw />
            Replace
          </Button>
          {kind === 'review' && (
            <Button variant="ghost-destructive" size="icon-sm" aria-label="Delete review screenshot" onClick={() => setDeletingReview(t)}>
              <Trash2 />
            </Button>
          )}
        </div>
      )
    } else if (kind === 'exit' && isOpen) {
      body = <ImagePlaceholder locked message="Available after the trade is closed." />
    } else if (kind === 'review' && isOpen) {
      body = <ImagePlaceholder locked message="Add a review screenshot once the trade is closed." />
    } else {
      const missing = kind !== 'review'
      body = (
        <ImagePlaceholder message={missing ? `The ${kind} screenshot is missing.` : 'Add a screenshot of how the trade played out.'}>
          <Button variant="outline" size="sm" onClick={() => setImageTarget({ trade: t, kind })}>
            <ImagePlus />
            Add {kind} screenshot
          </Button>
        </ImagePlaceholder>
      )
    }

    return (
      <section key={kind} aria-labelledby={`img-${kind}`} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <h2 id={`img-${kind}`} className="text-sm font-semibold">
            {title}
          </h2>
          {action}
        </div>
        {body}
      </section>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href={backHref} className="inline-flex w-fit items-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />
        {isOpen ? 'Open Trades' : 'Trade History'}
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight">{trade.symbol}</h1>
            <DirectionTag direction={trade.direction} />
            <StatusBadge status={trade.status} />
          </div>
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <span className="font-mono text-xs">{trade.code}</span>
            <span aria-hidden>·</span>
            <span>{projectName(trade.projectId)}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isOpen && (
            <Button onClick={() => setClosing(trade)}>
              <CircleCheckBig />
              Close trade
            </Button>
          )}
          <Button variant="outline" onClick={() => setDeleting(trade)}>
            <Trash2 />
            Delete
          </Button>
        </div>
      </div>

      {notice && (
        <Notice tone={notice.tone} onDismiss={() => setNotice(null)}>
          {notice.message}
        </Notice>
      )}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl border border-border bg-card p-5 shadow-soft sm:grid-cols-4">
        <Meta label="Entry date">{formatDateTime(trade.entryDate)}</Meta>
        <Meta label="Exit date">{formatDateTime(trade.exitDate)}</Meta>
        <Meta label="Result">
          <ResultBadge result={trade.result} />
        </Meta>
        <Meta label="ResultR">
          {trade.resultR === null ? <span className="text-muted-foreground">—</span> : <RValue value={trade.resultR} className="text-lg font-semibold" />}
        </Meta>
      </dl>

      {warning && <Notice tone="warning">{warning}</Notice>}

      <section aria-labelledby="note-h" className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 shadow-soft">
        <h2 id="note-h" className="text-sm font-semibold">
          Note
        </h2>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {trade.note ?? <span className="italic text-subtle">No note for this trade.</span>}
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {panel('entry')}
        {panel('exit')}
        <div className="lg:col-span-2">{panel('review')}</div>
      </div>

      {lightbox}
      <CloseTradeDialog trade={closing} onClose={() => setClosing(null)} />
      <DeleteTradeDialog trade={deleting} onClose={() => setDeleting(null)} onDeleted={() => router.push(backHref)} />
      <ImageDialog target={imageTarget} onClose={() => setImageTarget(null)} onSaved={(message) => setNotice({ tone: 'success', message })} />
      <DeleteReviewDialog trade={deletingReview} onClose={() => setDeletingReview(null)} onDeleted={() => setNotice({ tone: 'success', message: 'Review screenshot deleted.' })} />
    </div>
  )
}
