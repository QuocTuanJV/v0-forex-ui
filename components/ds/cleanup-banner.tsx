'use client'

import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { useJournal } from '@/components/journal-provider'
import { Button } from './button'
import { Notice } from './feedback'

export function CleanupBanner() {
  const { pendingCleanups, retryCleanup } = useJournal()
  const [retrying, setRetrying] = useState(false)

  if (!pendingCleanups) return null

  return (
    <Notice
      tone="warning"
      action={
        <Button
          variant="outline"
          size="sm"
          loading={retrying}
          className="-my-1 shrink-0"
          onClick={async () => {
            setRetrying(true)
            await retryCleanup()
            setRetrying(false)
          }}
        >
          {!retrying && <RefreshCw />}
          {retrying ? 'Retrying...' : 'Retry cleanup'}
        </Button>
      }
    >
      {pendingCleanups} deleted {pendingCleanups === 1 ? 'image is' : 'images are'} still in storage.
    </Notice>
  )
}
