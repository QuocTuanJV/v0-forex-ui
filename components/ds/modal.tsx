'use client'

import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './button'

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  closeDisabled,
  size = 'md',
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: React.ReactNode
  children?: React.ReactNode
  footer?: React.ReactNode
  closeDisabled?: boolean
  size?: 'md' | 'lg' | 'xl'
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault()
        if (!closeDisabled) onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current && !closeDisabled) onClose()
      }}
      className={cn(
        'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-visible bg-transparent p-0 text-foreground',
        'max-sm:mt-4 max-sm:mb-auto',
        size === 'md' && 'max-w-lg',
        size === 'lg' && 'max-w-2xl',
        size === 'xl' && 'max-w-5xl',
      )}
    >
      {open && (
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col rounded-2xl border border-border bg-card shadow-pop">
          <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4">
            <div className="flex min-w-0 flex-col gap-1">
              <h2 id={titleId} className="text-base font-semibold tracking-tight text-balance">
                {title}
              </h2>
              {description && (
                <p id={descId} className="text-sm leading-relaxed text-muted-foreground text-pretty">
                  {description}
                </p>
              )}
            </div>
            <Button variant="ghost" size="icon-sm" onClick={onClose} disabled={closeDisabled} aria-label="Close dialog" className="-mr-2 -mt-1">
              <X />
            </Button>
          </div>
          {children && <div className="flex flex-col gap-5 overflow-y-auto px-6 pb-2">{children}</div>}
          {footer && (
            <div className="mt-4 flex flex-col-reverse gap-2 border-t border-border px-6 py-4 sm:flex-row sm:justify-end">
              {footer}
            </div>
          )}
        </div>
      )}
    </dialog>
  )
}
