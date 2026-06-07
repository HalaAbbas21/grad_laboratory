import { useRef, useState } from 'react'
import { ImagePlus, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/misc'
import { cn } from '@/lib/utils'

/** Mock logo uploader — reads the file into a data URL (no backend). */
export function LogoUploader({
  name,
  value,
  onChange,
}: {
  name: string
  value?: string
  onChange: (dataUrl: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const pick = (file?: File) => {
    if (!file) return
    setError('')
    if (!file.type.startsWith('image/')) {
      setError('الملف يجب أن يكون صورة')
      return
    }
    setBusy(true)
    const reader = new FileReader()
    reader.onload = () => {
      // Simulate upload latency.
      setTimeout(() => {
        onChange(reader.result as string)
        setBusy(false)
      }, 500)
    }
    reader.onerror = () => {
      setError('تعذّر قراءة الملف')
      setBusy(false)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <Avatar name={name} src={value} className="size-20 rounded-2xl text-lg" />
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-foreground/40">
            <Loader2 className="size-6 animate-spin text-white" />
          </div>
        )}
      </div>
      <div className="space-y-1.5">
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          <ImagePlus className="size-4" />
          {value ? 'تغيير الشعار' : 'رفع الشعار'}
        </Button>
        <p className={cn('text-xs', error ? 'text-destructive' : 'text-muted-foreground')}>
          {error || 'PNG أو JPG · يُحفظ محلياً (محاكاة)'}
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0])}
      />
    </div>
  )
}
