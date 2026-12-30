const dateTimeFmt = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
})
const dateFmt = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const shortFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const timeFmt = new Intl.DateTimeFormat('en-US', { timeStyle: 'short', timeZone: 'UTC' })

export const MINUS = '\u2212'

export function formatDateTime(iso: string | null) {
  return iso ? dateTimeFmt.format(new Date(iso)) : '—'
}
export function formatDate(iso: string | null) {
  return iso ? dateFmt.format(new Date(iso)) : '—'
}
export function formatShortDate(iso: string) {
  return shortFmt.format(new Date(iso))
}
export function formatTime(iso: string) {
  return timeFmt.format(new Date(iso))
}

export function formatR(value: number | null | undefined, signed = true) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  const abs = Math.abs(value).toFixed(2)
  if (value === 0 || abs === '0.00') return '0.00R'
  if (value < 0) return `${MINUS}${abs}R`
  return signed ? `+${abs}R` : `${abs}R`
}

export function formatPct(value: number | null) {
  return value === null ? '—' : `${value.toFixed(1)}%`
}

export function rTone(value: number | null | undefined) {
  if (value === null || value === undefined || value === 0) return 'text-neutral-ink'
  return value > 0 ? 'text-positive' : 'text-negative'
}

/** ISO string → value for <input type="datetime-local"> in UTC */
export function toLocalInput(iso: string) {
  return iso.slice(0, 16)
}
export function fromLocalInput(value: string) {
  return new Date(`${value}:00Z`).toISOString()
}

export function pluralTrades(n: number) {
  return `${n} ${n === 1 ? 'trade' : 'trades'}`
}
