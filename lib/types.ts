export type Direction = 'BUY' | 'SELL'
export type TradeStatus = 'OPEN' | 'CLOSED'
export type TradeResult = 'TP' | 'SL' | 'BE'
export type ImageKind = 'entry' | 'exit' | 'review'

export interface Project {
  id: string
  name: string
  description: string | null
  createdAt: string
}

export interface TradeImages {
  entry: string | null
  exit: string | null
  review: string | null
}

export interface Trade {
  id: string
  code: string
  projectId: string
  symbol: string
  direction: Direction
  status: TradeStatus
  entryDate: string
  exitDate: string | null
  result: TradeResult | null
  resultR: number | null
  note: string | null
  createdAt: string
  images: TradeImages
}
