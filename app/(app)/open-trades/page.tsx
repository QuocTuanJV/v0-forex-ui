import type { Metadata } from 'next'
import { OpenTradesView } from '@/components/trades/open-trades-view'

export const metadata: Metadata = { title: 'Open Trades · Forex Trading Journal' }

export default function Page() {
  return <OpenTradesView />
}
