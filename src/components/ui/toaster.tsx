import { useEffect } from 'react'
import { CheckCircle2, XCircle, Info, PartyPopper } from 'lucide-react'
import { useToast, type Toast } from '@/store/useToast'
import { cn } from '@/lib/utils'
import { Button } from './button'

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  celebrate: PartyPopper,
}

const STYLES: Record<Toast['variant'], string> = {
  success: 'border-secondary/40 bg-secondary-soft text-secondary-foreground',
  error: 'border-destructive/30 bg-destructive/10 text-destructive',
  info: 'border-primary/30 bg-primary-soft text-primary',
  celebrate: 'border-highlight/50 bg-highlight-soft text-highlight-foreground',
}

function ToastItem({ t }: { t: Toast }) {
  const dismiss = useToast((s) => s.dismiss)
  const Icon = ICONS[t.variant]

  useEffect(() => {
    const id = setTimeout(() => dismiss(t.id), t.duration)
    return () => clearTimeout(id)
  }, [t.id, t.duration, dismiss])

  return (
    <div
      role="status"
      className={cn(
        'pointer-events-auto flex w-full items-start gap-3 rounded-xl border p-4 shadow-lg animate-scale-in',
        STYLES[t.variant],
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{t.title}</p>
        {t.description && <p className="mt-0.5 text-xs opacity-90">{t.description}</p>}
      </div>
      {t.action && (
        <Button
          variant="ghost"
          size="sm"
          className="shrink-0 hover:bg-black/5"
          onClick={() => {
            t.action?.onClick()
            dismiss(t.id)
          }}
        >
          {t.action.label}
        </Button>
      )}
    </div>
  )
}

export function Toaster() {
  const toasts = useToast((s) => s.toasts)
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-2 p-4 sm:inset-auto sm:bottom-4 sm:start-4 sm:max-w-sm">
      {toasts.map((t) => (
        <ToastItem key={t.id} t={t} />
      ))}
    </div>
  )
}
