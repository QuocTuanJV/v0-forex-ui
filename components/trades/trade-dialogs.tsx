'use client'

import { useState } from 'react'
import { useJournal, wait } from '@/components/journal-provider'
import { Button } from '@/components/ds/button'
import { Field, Input, Select, Textarea } from '@/components/ds/field'
import { Modal } from '@/components/ds/modal'
import { Notice } from '@/components/ds/feedback'
import { DirectionTag } from '@/components/ds/badge'
import { cn } from '@/lib/utils'
import { formatDateTime, fromLocalInput, toLocalInput } from '@/lib/format'
import { inconsistencyMessage } from '@/lib/metrics'
import { TODAY } from '@/lib/mock-data'
import type { Direction, ImageKind, Trade, TradeResult } from '@/lib/types'
import { ImageInput, type PickedImage } from './image-input'

const SYMBOL_RE = /^[A-Z0-9]{3,12}$/
const NOW_INPUT = toLocalInput(TODAY.toISOString())

function Segmented<T extends string>({
  id,
  options,
  value,
  onChange,
  disabled,
  invalid,
}: {
  id: string
  options: { value: T; label: string; tone?: string }[]
  value: T | null
  onChange: (v: T) => void
  disabled?: boolean
  invalid?: boolean
}) {
  return (
    <div
      id={id}
      role="radiogroup"
      className={cn('grid gap-1 rounded-lg border bg-secondary/60 p-1', invalid ? 'border-negative' : 'border-input')}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o) => {
        const active = value === o.value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(o.value)}
            className={cn(
              'h-8 rounded-md text-[13px] font-semibold tracking-wide transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              active ? cn('bg-card shadow-soft', o.tone ?? 'text-foreground') : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function CreateTradeDialog({
  open,
  onClose,
  defaultProjectId,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  defaultProjectId?: string
  onCreated?: (t: Trade) => void
}) {
  const { projects, createTrade } = useJournal()
  const [projectId, setProjectId] = useState(defaultProjectId ?? '')
  const [symbol, setSymbol] = useState('')
  const [direction, setDirection] = useState<Direction | null>(null)
  const [entry, setEntry] = useState(NOW_INPUT)
  const [note, setNote] = useState('')
  const [image, setImage] = useState<PickedImage | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  function reset() {
    setProjectId(defaultProjectId ?? '')
    setSymbol('')
    setDirection(null)
    setEntry(NOW_INPUT)
    setNote('')
    setImage(null)
    setErrors({})
  }

  async function submit() {
    const e: Record<string, string> = {}
    const sym = symbol.trim().toUpperCase()
    if (!projectId) e.project = 'Select a project.'
    if (!sym) e.symbol = 'Symbol is required.'
    else if (!SYMBOL_RE.test(sym)) e.symbol = 'Use 3–12 letters or digits, e.g. EURUSD.'
    if (!direction) e.direction = 'Choose BUY or SELL.'
    if (!entry) e.entry = 'Entry date is required.'
    else if (entry > NOW_INPUT) e.entry = 'Entry date cannot be in the future.'
    if (note.length > 2000) e.note = 'Note must be 2,000 characters or fewer.'
    if (!image) e.image = 'An entry screenshot is required.'
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    await wait(900)
    const t = createTrade({
      projectId,
      symbol: sym,
      direction: direction as Direction,
      entryDate: fromLocalInput(entry),
      note: note.trim() || null,
      entryImage: (image as PickedImage).url,
    })
    setSaving(false)
    reset()
    onCreated?.(t)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      closeDisabled={saving}
      title="New trade"
      description="Open a trade with its entry screenshot. You can close it later from Open Trades."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={() => { reset(); onClose() }} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={submit} loading={saving}>
            {saving ? 'Creating trade...' : 'Create trade'}
          </Button>
        </>
      }
    >
      {projects.length === 0 && <Notice tone="warning">Create a project before opening a trade.</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Project" htmlFor="ct-project" error={errors.project} required>
          <Select id="ct-project" value={projectId} disabled={saving} aria-invalid={!!errors.project} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">Select a project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Symbol" htmlFor="ct-symbol" error={errors.symbol} required>
          <Input
            id="ct-symbol"
            placeholder="EURUSD"
            value={symbol}
            maxLength={12}
            disabled={saving}
            autoCapitalize="characters"
            className="uppercase placeholder:normal-case"
            aria-invalid={!!errors.symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          />
        </Field>
        <Field label="Direction" htmlFor="ct-direction" error={errors.direction} required>
          <Segmented
            id="ct-direction"
            value={direction}
            onChange={setDirection}
            disabled={saving}
            invalid={!!errors.direction}
            options={[
              { value: 'BUY', label: 'BUY' },
              { value: 'SELL', label: 'SELL' },
            ]}
          />
        </Field>
        <Field label="Entry date (UTC)" htmlFor="ct-entry" error={errors.entry} required>
          <Input id="ct-entry" type="datetime-local" value={entry} max={NOW_INPUT} disabled={saving} aria-invalid={!!errors.entry} onChange={(e) => setEntry(e.target.value)} />
        </Field>
      </div>
      <Field label="Note" htmlFor="ct-note" error={errors.note} hint={`${note.length}/2000`}>
        <Textarea id="ct-note" placeholder="Setup, context, or reasoning (optional)" value={note} disabled={saving} onChange={(e) => setNote(e.target.value)} />
      </Field>
      <ImageInput id="ct-image" label="Entry screenshot" value={image} onChange={setImage} error={errors.image} disabled={saving} />
    </Modal>
  )
}

export function CloseTradeDialog({ trade, onClose }: { trade: Trade | null; onClose: () => void }) {
  const { closeTrade } = useJournal()
  const [exit, setExit] = useState(NOW_INPUT)
  const [result, setResult] = useState<TradeResult | null>(null)
  const [r, setR] = useState('')
  const [image, setImage] = useState<PickedImage | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  const rNum = r.trim() === '' || r === '-' ? null : Number(r)
  const warning = inconsistencyMessage(result, rNum !== null && Number.isFinite(rNum) ? rNum : null)

  function reset() {
    setExit(NOW_INPUT)
    setResult(null)
    setR('')
    setImage(null)
    setErrors({})
  }

  async function submit() {
    if (!trade) return
    const e: Record<string, string> = {}
    const entryInput = toLocalInput(trade.entryDate)
    if (!exit) e.exit = 'Exit date is required.'
    else if (exit < entryInput) e.exit = 'Exit date must be after the entry date.'
    else if (exit > NOW_INPUT) e.exit = 'Exit date cannot be in the future.'
    if (!result) e.result = 'Choose TP, SL, or BE.'
    if (rNum === null) e.r = 'ResultR is required.'
    else if (!Number.isFinite(rNum) || !/^-?\d{1,4}(\.\d{1,2})?$/.test(r.trim())) e.r = 'Enter a number with up to 2 decimals, e.g. 2.5 or -1.'
    if (!image) e.image = 'An exit screenshot is required.'
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    await wait(900)
    closeTrade(trade.id, {
      exitDate: fromLocalInput(exit),
      result: result as TradeResult,
      resultR: rNum as number,
      exitImage: (image as PickedImage).url,
    })
    setSaving(false)
    reset()
    onClose()
  }

  return (
    <Modal
      open={!!trade}
      onClose={() => {
        reset()
        onClose()
      }}
      closeDisabled={saving}
      title="Close trade"
      description={
        trade && (
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-mono text-xs">{trade.code}</span>
            <span aria-hidden>·</span>
            <span className="font-medium text-foreground">{trade.symbol}</span>
            <DirectionTag direction={trade.direction} />
            <span aria-hidden>·</span>
            <span>Entered {formatDateTime(trade.entryDate)}</span>
          </span>
        )
      }
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={() => { reset(); onClose() }} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={submit} loading={saving}>
            {saving ? 'Closing trade...' : 'Close trade'}
          </Button>
        </>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Exit date (UTC)" htmlFor="cl-exit" error={errors.exit} required className="sm:col-span-2">
          <Input id="cl-exit" type="datetime-local" value={exit} max={NOW_INPUT} disabled={saving} aria-invalid={!!errors.exit} onChange={(e) => setExit(e.target.value)} />
        </Field>
        <Field label="Result" htmlFor="cl-result" error={errors.result} required>
          <Segmented
            id="cl-result"
            value={result}
            onChange={(v) => {
              setResult(v)
              if (v === 'BE' && r.trim() === '') setR('0')
            }}
            disabled={saving}
            invalid={!!errors.result}
            options={[
              { value: 'TP', label: 'TP', tone: 'text-positive' },
              { value: 'SL', label: 'SL', tone: 'text-negative' },
              { value: 'BE', label: 'BE', tone: 'text-neutral-ink' },
            ]}
          />
        </Field>
        <Field label="ResultR" htmlFor="cl-r" error={errors.r} required>
          <div className="relative">
            <Input
              id="cl-r"
              inputMode="decimal"
              placeholder="e.g. 2.5 or -1"
              value={r}
              disabled={saving}
              aria-invalid={!!errors.r}
              className="pr-8"
              onChange={(e) => setR(e.target.value.replace(/[^\d.-]/g, ''))}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-subtle">R</span>
          </div>
        </Field>
      </div>
      {warning && <Notice tone="warning">{warning}</Notice>}
      <ImageInput id="cl-image" label="Exit screenshot" value={image} onChange={setImage} error={errors.image} disabled={saving} />
    </Modal>
  )
}

export function DeleteTradeDialog({
  trade,
  onClose,
  onDeleted,
}: {
  trade: Trade | null
  onClose: () => void
  onDeleted?: () => void
}) {
  const { deleteTrade } = useJournal()
  const [deleting, setDeleting] = useState(false)
  return (
    <Modal
      open={!!trade}
      onClose={onClose}
      closeDisabled={deleting}
      title="Delete trade?"
      description={
        trade && (
          <>
            <span className="font-mono text-xs text-foreground">{trade.code}</span> ({trade.symbol}) and all of its screenshots will be
            permanently deleted. This cannot be undone.
          </>
        )
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            loading={deleting}
            onClick={async () => {
              if (!trade) return
              setDeleting(true)
              await wait()
              deleteTrade(trade.id)
              setDeleting(false)
              onDeleted?.()
              onClose()
            }}
          >
            {deleting ? 'Deleting...' : 'Delete trade'}
          </Button>
        </>
      }
    />
  )
}

const IMAGE_COPY: Record<ImageKind, { label: string; add: string; replace: string }> = {
  entry: { label: 'Entry screenshot', add: 'Add entry screenshot', replace: 'Replace entry screenshot' },
  exit: { label: 'Exit screenshot', add: 'Add exit screenshot', replace: 'Replace exit screenshot' },
  review: { label: 'Review screenshot', add: 'Add review screenshot', replace: 'Replace review screenshot' },
}

export function ImageDialog({
  target,
  onClose,
  onSaved,
}: {
  target: { trade: Trade; kind: ImageKind } | null
  onClose: () => void
  onSaved?: (message: string) => void
}) {
  const { setImage } = useJournal()
  const [image, setPicked] = useState<PickedImage | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const kind = target?.kind ?? 'entry'
  const replacing = !!target?.trade.images[kind]
  const copy = IMAGE_COPY[kind]

  function close() {
    setPicked(null)
    setError(null)
    onClose()
  }

  return (
    <Modal
      open={!!target}
      onClose={close}
      closeDisabled={saving}
      title={replacing ? copy.replace : copy.add}
      description={
        replacing
          ? 'The current screenshot will be replaced once the new one uploads.'
          : `Attach a screenshot to ${target?.trade.code ?? 'this trade'}.`
      }
      footer={
        <>
          <Button variant="outline" onClick={close} disabled={saving}>
            Cancel
          </Button>
          <Button
            loading={saving}
            onClick={async () => {
              if (!target) return
              if (!image) {
                setError('Choose a screenshot to upload.')
                return
              }
              setSaving(true)
              await wait(900)
              setImage(target.trade.id, kind, image.url)
              setSaving(false)
              onSaved?.(`${copy.label} ${replacing ? 'replaced' : 'added'}.`)
              close()
            }}
          >
            {saving ? 'Uploading...' : replacing ? 'Replace' : 'Upload'}
          </Button>
        </>
      }
    >
      <ImageInput id="img-dialog" label={copy.label} value={image} onChange={(v) => { setPicked(v); setError(null) }} error={error} disabled={saving} />
    </Modal>
  )
}

export function DeleteReviewDialog({
  trade,
  onClose,
  onDeleted,
}: {
  trade: Trade | null
  onClose: () => void
  onDeleted?: () => void
}) {
  const { setImage } = useJournal()
  const [deleting, setDeleting] = useState(false)
  return (
    <Modal
      open={!!trade}
      onClose={onClose}
      closeDisabled={deleting}
      title="Delete review screenshot?"
      description="Only the review screenshot will be removed. Entry and exit screenshots are not affected."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            loading={deleting}
            onClick={async () => {
              if (!trade) return
              setDeleting(true)
              await wait()
              setImage(trade.id, 'review', null)
              setDeleting(false)
              onDeleted?.()
              onClose()
            }}
          >
            {deleting ? 'Deleting...' : 'Delete screenshot'}
          </Button>
        </>
      }
    />
  )
}
