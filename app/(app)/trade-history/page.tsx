import type { Metadata } from 'next'
import { Suspense } from 'react'
import { TradeHistoryView } from '@/components/trades/trade-history-view'

export const metadata: Metadata = { title: 'Trade History · Forex Trading Journal' }

export default function Page() {
  return (
    <Suspense>
      <TradeHistoryView />
    </Suspense>
  )
}
