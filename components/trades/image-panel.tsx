'use client'

import { useState } from 'react'
import { ImageOff, Lock, Maximize2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Modal } from '@/components/ds/modal'

export function ImageFrame({
  src,
  alt,
  className,
  onOpen,
}: {
  src: string
  alt: string
  className?: string
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Preview ${alt}`}
      className={cn(
        'group relative block aspect-video w-full overflow-hidden rounded-xl border border-border bg-secondary/60',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card',
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" className="size-full object-contain" />
      <span className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-md bg-card/90 text-foreground opacity-0 shadow-soft transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <Maximize2 className="size-3.5" aria-hidden />
      </span>
    </button>
  )
}

export function ImagePlaceholder({
  message,
  locked,
  children,
}: {
  message: string
  locked?: boolean
  children?: React.ReactNode
}) {
  const Icon = locked ? Lock : ImageOff
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-border bg-secondary/30 px-6 text-center">
      <Icon className="size-5 text-subtle" aria-hidden />
      <p className="max-w-64 text-sm leading-relaxed text-muted-foreground text-pretty">{message}</p>
      {children}
    </div>
  )
}

export function useLightbox() {
  const [img, setImg] = useState<{ src: string; alt: string; title: string } | null>(null)
  const lightbox = (
    <Modal open={!!img} onClose={() => setImg(null)} title={img?.title ?? ''} size="xl">
      {img && (
        <div className="pb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img.src}
            alt={img.alt}
            className="max-h-[75dvh] w-full rounded-lg border border-border bg-secondary/40 object-contain"
          />
        </div>
      )}
    </Modal>
  )
  return { open: setImg, lightbox }
}
