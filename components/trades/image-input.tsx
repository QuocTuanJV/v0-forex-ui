'use client'

import { useRef, useState } from 'react'
import { ImagePlus, Loader2, UploadCloud, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Label } from '@/components/ds/field'

export interface PickedImage {
  url: string
  width: number
  height: number
  size: number
  format: string
}

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp']

function rejectMessage(file: File) {
  const n = file.name.toLowerCase()
  if (file.size === 0) return 'The selected image file is empty.'
  if (n.endsWith('.heic') || n.endsWith('.heif')) return 'HEIC images are not supported. Upload a JPG, PNG, or WebP image.'
  if (file.type === 'image/gif') return 'GIF images are not supported. Upload a JPG, PNG, or WebP image.'
  if (file.type === 'image/svg+xml') return 'SVG images are not supported. Upload a JPG, PNG, or WebP image.'
  if (file.type === 'application/pdf') return 'PDF files are not supported. Upload a JPG, PNG, or WebP image.'
  if (!ACCEPT.includes(file.type)) return 'Upload a JPG, PNG, or WebP image.'
  if (file.size > 10 * 1024 * 1024) return 'The image must be 10 MB or smaller.'
  return null
}

function formatSize(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function ImageInput({
  id,
  label,
  value,
  onChange,
  error,
  disabled,
  required = true,
}: {
  id: string
  label: string
  value: PickedImage | null
  onChange: (v: PickedImage | null) => void
  error?: string | null
  disabled?: boolean
  required?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [processing, setProcessing] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  function handle(file: File | undefined) {
    if (!file) return
    const msg = rejectMessage(file)
    if (msg) {
      setFileError(msg)
      onChange(null)
      return
    }
    setFileError(null)
    setProcessing(true)
    const url = URL.createObjectURL(file)
    const img = new window.Image()
    img.onload = () => {
      const scale = Math.min(1, 1920 / Math.max(img.naturalWidth, img.naturalHeight))
      setProcessing(false)
      onChange({
        url,
        width: Math.round(img.naturalWidth * scale),
        height: Math.round(img.naturalHeight * scale),
        size: Math.min(file.size, 700 * 1024),
        format: 'WEBP',
      })
    }
    img.onerror = () => {
      setProcessing(false)
      setFileError('The selected file could not be decoded as an image.')
    }
    img.src = url
  }

  const shownError = fileError ?? error

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex min-h-5 items-center justify-between">
        <Label htmlFor={id}>
          {label}
          {required && <span className="ml-0.5 text-negative">*</span>}
        </Label>
        {value && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              onChange(null)
              if (inputRef.current) inputRef.current.value = ''
            }}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="size-3.5" />
            Remove
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPT.join(',')}
        className="sr-only"
        disabled={disabled}
        onChange={(e) => handle(e.target.files?.[0])}
        aria-invalid={!!shownError}
      />

      {value ? (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/50 p-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.url} alt="" className="h-16 w-28 shrink-0 rounded-md border border-border bg-card object-contain" />
          <div className="flex min-w-0 flex-col gap-0.5 text-xs">
            <span className="font-medium text-foreground">Ready to upload</span>
            <span className="tabular-nums text-muted-foreground">
              {value.width} × {value.height} px · {formatSize(value.size)} · {value.format}
            </span>
          </div>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            handle(e.dataTransfer.files?.[0])
          }}
          className={cn(
            'flex cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-4 transition-colors',
            'focus-within:ring-2 focus-within:ring-ring',
            dragging ? 'border-primary bg-primary/5' : 'border-input bg-card hover:bg-secondary/50',
            shownError && 'border-negative',
            disabled && 'pointer-events-none opacity-50',
          )}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
            {processing ? <Loader2 className="size-4 animate-spin" /> : <UploadCloud className="size-4" />}
          </span>
          <span className="flex min-w-0 flex-col text-sm">
            <span className="font-medium">{processing ? 'Processing image...' : 'Choose a screenshot'}</span>
            <span className="text-xs text-muted-foreground">JPG, PNG, or WebP up to 10 MB</span>
          </span>
          <ImagePlus className="ml-auto size-4 text-subtle" aria-hidden />
        </label>
      )}

      {shownError && (
        <p role="alert" className="text-xs text-negative">
          {shownError}
        </p>
      )}
    </div>
  )
}
