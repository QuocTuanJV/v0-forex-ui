import { cn } from '@/lib/utils'
import { formatR, rTone } from '@/lib/format'
import type { Direction, TradeResult, TradeStatus } from '@/lib/types'

const tones = {
  neutral: 'border-border bg-card text-muted-foreground',
  soft: 'border-transparent bg-secondary text-muted-foreground',
  open: 'border-info/25 bg-info/10 text-info-ink',
  tp: 'border-positive/25 bg-positive/10 text-positive',
  sl: 'border-negative/25 bg-negative/10 text-negative',
  be: 'border-neutral-ink/20 bg-neutral-ink/10 text-neutral-ink',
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
        'inline-flex h-5 items-center rounded-md border px-2 text-xs font-medium tabular-nums',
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

export function DirectionTag({ direction, colored = false }: { direction: Direction; colored?: boolean }) {
  const tone = colored ? (direction === 'BUY' ? 'tp' : 'sl') : 'neutral'
  return <Badge tone={tone}>{direction}</Badge>
}

export function RValue({ value, className }: { value: number | null; className?: string }) {
  return <span className={cn('font-medium tabular-nums', rTone(value), className)}>{formatR(value)}</span>
}
