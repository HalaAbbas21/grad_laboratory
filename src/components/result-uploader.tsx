import { useRef, useState } from 'react'
import { UploadCloud, FileText, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ar } from '@/i18n/ar'
import { cn } from '@/lib/utils'

const MAX_BYTES = 10 * 1024 * 1024 // 10MB

export interface PickedFile {
  name: string
  size: number
}

export function ResultUploader({
  file,
  onPick,
  onClear,
  disabled,
}: {
  file: PickedFile | null
  onPick: (f: PickedFile) => void
  onClear: () => void
  disabled?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = (f?: File) => {
    if (!f) return
    setError('')
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      setError(ar.upload.invalidType)
      return
    }
    if (f.size > MAX_BYTES) {
      setError(ar.upload.tooLarge)
      return
    }
    // Simulate upload latency to mock storage.
    setLoading(true)
    setTimeout(() => {
      onPick({ name: f.name, size: f.size })
      setLoading(false)
    }, 700)
  }

  if (file) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-secondary/40 bg-secondary-soft p-4">
        <div className="flex size-11 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
          <FileText className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{file.name}</p>
          <p className="text-xs text-muted-foreground">
            {(file.size / 1024 / 1024).toFixed(2)} MB · PDF
          </p>
        </div>
        {!disabled && (
          <Button variant="ghost" size="icon" onClick={onClear} aria-label={ar.common.remove}>
            <X className="size-4" />
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => inputRef.current?.click()}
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
          'flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors',
          dragging ? 'border-primary bg-primary-soft' : 'border-border hover:border-primary/60',
          (disabled || loading) && 'cursor-not-allowed opacity-60',
        )}
      >
        {loading ? (
          <Loader2 className="size-8 animate-spin text-primary" />
        ) : (
          <UploadCloud className="size-8 text-primary" />
        )}
        <p className="text-sm font-bold">{loading ? ar.common.loading : ar.upload.dropzone}</p>
        <p className="text-xs text-muted-foreground">{ar.upload.dropzoneHint}</p>
      </button>
      {error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-bold text-destructive">
          {error}
        </p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => handle(e.target.files?.[0])}
      />
    </div>
  )
}
