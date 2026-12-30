import { cn } from '@/lib/utils'
import { formatR, rTone } from '@/lib/format'
import type { Direction, TradeResult, TradeStatus } from '@/lib/types'

const tones = {
  neutral: 'border-border bg-card text-muted-foreground',
  soft: 'border-transparent bg-secondary text-muted-foreground',
  open: 'border-primary/20 bg-primary/10 text-primary',
  tp: 'border-positive/20 bg-positive/10 text-positive',
  sl: 'border-negative/20 bg-negative/10 text-negative',
  be: 'border-transparent bg-secondary text-neutral-ink',
} as const

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: keyof typeof tones
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center rounded-md border px-1.5 text-[11px] font-semibold uppercase tracking-wide tabular-nums',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function ResultBadge({ result }: { result: TradeResult | null }) {
  if (!result) return <span className="text-muted-foreground">—</span>
  const tone = result === 'TP' ? 'tp' : result === 'SL' ? 'sl' : 'be'
  return <Badge tone={tone}>{result}</Badge>
}

export function StatusBadge({ status }: { status: TradeStatus }) {
  return <Badge tone={status === 'OPEN' ? 'open' : 'neutral'}>{status}</Badge>
}

export function DirectionTag({ direction }: { direction: Direction }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-semibold tracking-wide',
        'bg-secondary text-muted-foreground',
      )}
    >
      {direction}
    </span>
  )
}

export function RValue({ value, className }: { value: number | null; className?: string }) {
  return <span className={cn('font-medium tabular-nums', rTone(value), className)}>{formatR(value)}</span>
}
