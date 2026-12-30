import type { Direction, Project, Trade, TradeResult } from './types'

export const TODAY = new Date('2026-12-30T12:00:00Z')
export const USER_EMAIL = 'trader@example.com'

const P_MAIN = 'p-main'
const P_LONDON = 'p-london'
const P_GOLD = 'p-gold'

export const initialProjects: Project[] = [
  {
    id: P_LONDON,
    name: 'London Breakout Tests',
    description: 'Testing the 08:00 London range break.',
    createdAt: '2026-12-03T09:00:00Z',
  },
  { id: P_GOLD, name: 'Gold Volatility Play', description: null, createdAt: '2026-11-18T09:00:00Z' },
  {
    id: P_MAIN,
    name: 'Main Strategy — Q1 2026',
    description: 'Core EURUSD and GBPUSD intraday setups.',
    createdAt: '2026-01-12T09:00:00Z',
  },
]

const SHOT = {
  entryA: '/shots/entry-1.png',
  entryB: '/shots/entry-2.png',
  exit: '/shots/exit-1.png',
  review: '/shots/review-1.png',
}

function code(iso: string, seq: number) {
  return `TRD-${iso.slice(0, 10).replaceAll('-', '')}-${String(seq).padStart(6, '0')}`
}

const canonical: Trade[] = [
  {
    id: 't-147',
    code: 'TRD-20261229-000147',
    projectId: P_MAIN,
    symbol: 'EURUSD',
    direction: 'BUY',
    status: 'OPEN',
    entryDate: '2026-12-29T09:15:00Z',
    exitDate: null,
    result: null,
    resultR: null,
    note: 'Break and retest of the 1.0860 zone.',
    createdAt: '2026-12-29T09:16:00Z',
    images: { entry: SHOT.entryA, exit: null, review: null },
  },
  {
    id: 't-141',
    code: 'TRD-20261227-000141',
    projectId: P_GOLD,
    symbol: 'XAUUSD',
    direction: 'SELL',
    status: 'OPEN',
    entryDate: '2026-12-27T13:40:00Z',
    exitDate: null,
    result: null,
    resultR: null,
    note: null,
    createdAt: '2026-12-27T13:41:00Z',
    images: { entry: null, exit: null, review: null },
  },
  {
    id: 't-146',
    code: 'TRD-20261228-000146',
    projectId: P_MAIN,
    symbol: 'GBPUSD',
    direction: 'SELL',
    status: 'CLOSED',
    entryDate: '2026-12-28T08:40:00Z',
    exitDate: '2026-12-28T16:20:00Z',
    result: 'TP',
    resultR: 2.5,
    note: 'London session breakdown below the range low.',
    createdAt: '2026-12-28T08:41:00Z',
    images: { entry: SHOT.entryB, exit: SHOT.exit, review: SHOT.review },
  },
  {
    id: 't-145',
    code: 'TRD-20261227-000145',
    projectId: P_GOLD,
    symbol: 'XAUUSD',
    direction: 'BUY',
    status: 'CLOSED',
    entryDate: '2026-12-27T11:05:00Z',
    exitDate: '2026-12-27T15:48:00Z',
    result: 'SL',
    resultR: -1,
    note: 'Faded the NY open too early.',
    createdAt: '2026-12-27T11:06:00Z',
    images: { entry: SHOT.entryA, exit: SHOT.exit, review: null },
  },
  {
    id: 't-144',
    code: 'TRD-20261226-000144',
    projectId: P_MAIN,
    symbol: 'USDJPY',
    direction: 'BUY',
    status: 'CLOSED',
    entryDate: '2026-12-26T07:30:00Z',
    exitDate: '2026-12-26T10:12:00Z',
    result: 'BE',
    resultR: 0,
    note: null,
    createdAt: '2026-12-26T07:31:00Z',
    images: { entry: SHOT.entryB, exit: null, review: null },
  },
  {
    id: 't-143',
    code: 'TRD-20261224-000143',
    projectId: P_LONDON,
    symbol: 'EURUSD',
    direction: 'SELL',
    status: 'CLOSED',
    entryDate: '2026-12-24T14:15:00Z',
    exitDate: '2026-12-25T09:02:00Z',
    result: 'TP',
    resultR: 1.75,
    note: null,
    createdAt: '2026-12-24T14:16:00Z',
    images: { entry: SHOT.entryA, exit: SHOT.exit, review: null },
  },
]

// Remaining closed trades sized so the all-time dashboard matches the spec:
// 36 closed · TP 14 · SL 10 · BE 12 · Net +12.45R · PF 1.78
const tpValues = [2.1, 1.8, 2.4, 1.5, 2.0, 1.95, 2.2, 1.6, 2.3, 2.05, 1.85, 2.5]
const slValues = [-1.0, -2.05, -1.5, -1.8, -1.0, -2.2, -1.75, -2.0, -1.75]
const pattern: TradeResult[] = ['TP', 'BE', 'SL', 'TP', 'BE', 'TP', 'SL', 'BE']
const symbols = ['EURUSD', 'GBPUSD', 'XAUUSD', 'USDJPY', 'AUDUSD', 'EURJPY', 'GBPJPY']
const projectCycle = [P_MAIN, P_MAIN, P_LONDON, P_MAIN, P_GOLD, P_MAIN, P_LONDON]
const notes = [
  'Clean rejection from the daily level.',
  null,
  'Moved stop to entry after the first push.',
  null,
  'Entered late; spread widened into news.',
  null,
]

function generated(): Trade[] {
  const tp = [...tpValues]
  const sl = [...slValues]
  let be = 11
  const out: Trade[] = []
  let i = 0
  while (tp.length || sl.length || be > 0) {
    let result = pattern[i % pattern.length]
    if (result === 'TP' && !tp.length) result = sl.length ? 'SL' : 'BE'
    if (result === 'SL' && !sl.length) result = tp.length ? 'TP' : 'BE'
    if (result === 'BE' && be <= 0) result = tp.length ? 'TP' : 'SL'
    const r = result === 'TP' ? (tp.shift() as number) : result === 'SL' ? (sl.shift() as number) : 0
    if (result === 'BE') be--

    const day = new Date(Date.UTC(2026, 11, 23) - i * 2.6 * 86_400_000)
    day.setUTCHours(7 + ((i * 5) % 9), (i * 17) % 60)
    const entry = day.toISOString()
    const exit = new Date(day.getTime() + (2 + (i % 5)) * 3_600_000 + 23 * 60_000).toISOString()
    const seq = 140 - i
    out.push({
      id: `t-${seq}`,
      code: code(entry, seq),
      projectId: projectCycle[i % projectCycle.length],
      symbol: symbols[i % symbols.length],
      direction: (i % 3 === 0 ? 'SELL' : 'BUY') as Direction,
      status: 'CLOSED',
      entryDate: entry,
      exitDate: exit,
      result,
      resultR: r,
      note: notes[i % notes.length],
      createdAt: entry,
      images: {
        entry: i % 2 ? SHOT.entryA : SHOT.entryB,
        exit: SHOT.exit,
        review: i % 4 === 0 ? SHOT.review : null,
      },
    })
    i++
  }
  return out
}

export const initialTrades: Trade[] = [...canonical, ...generated()]
