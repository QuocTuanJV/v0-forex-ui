import type { Metadata } from 'next'
import { TradeDetailView } from '@/components/trades/trade-detail-view'

export const metadata: Metadata = { title: 'Trade Detail · Forex Trading Journal' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <TradeDetailView id={id} />
}
