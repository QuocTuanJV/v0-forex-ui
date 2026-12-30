import type { Trade, TradeResult } from './types'

export interface DashboardMetrics {
  totalTrades: number
  netR: number | null
  grossProfitR: number
  grossLossR: number
  winRate: number | null
  expectancy: number | null
  profitFactor: number | null | 'infinite'
}

const toHundredths = (v: number) => Math.round(v * 100)

export function computeMetrics(closed: Trade[]): DashboardMetrics {
  let net = 0
  let profit = 0
  let loss = 0
  let wins = 0
  let losses = 0
  for (const t of closed) {
    const h = toHundredths(t.resultR ?? 0)
    net += h
    if (h > 0) {
      profit += h
      wins++
    } else if (h < 0) {
      loss += -h
      losses++
    }
  }
  const total = closed.length
  const decisive = wins + losses
  let profitFactor: DashboardMetrics['profitFactor'] = null
  if (loss > 0) profitFactor = profit / loss
  else if (profit > 0) profitFactor = 'infinite'

  return {
    totalTrades: total,
    netR: total ? net / 100 : null,
    grossProfitR: profit / 100,
    grossLossR: loss / 100,
    winRate: decisive ? (wins / decisive) * 100 : null,
    expectancy: total ? net / 100 / total : null,
    profitFactor,
  }
}

export function sortForSeries(trades: Trade[]) {
  return [...trades].sort(
    (a, b) =>
      (a.exitDate ?? '').localeCompare(b.exitDate ?? '') ||
      a.createdAt.localeCompare(b.createdAt) ||
      a.id.localeCompare(b.id),
  )
}

export function cumulativeSeries(closed: Trade[]) {
  let running = 0
  return sortForSeries(closed).map((t) => {
    running += toHundredths(t.resultR ?? 0)
    return { x: new Date(t.exitDate as string).getTime(), r: running / 100, code: t.code }
  })
}

export function outcomeCounts(closed: Trade[]) {
  const counts: Record<TradeResult, number> = { TP: 0, SL: 0, BE: 0 }
  for (const t of closed) if (t.result) counts[t.result]++
  return counts
}

export function isInconsistent(result: TradeResult | null, r: number | null) {
  if (!result || r === null) return false
  if (result === 'TP') return r < 0
  if (result === 'SL') return r > 0
  return r !== 0
}

export function inconsistencyMessage(result: TradeResult | null, r: number | null) {
  if (!isInconsistent(result, r)) return null
  if (result === 'TP') return 'Result is TP but ResultR is negative. Both values will be saved as entered.'
  if (result === 'SL') return 'Result is SL but ResultR is positive. Both values will be saved as entered.'
  return 'Result is BE but ResultR is not zero. Both values will be saved as entered.'
}
