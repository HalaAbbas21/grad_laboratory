import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ar } from '@/i18n/ar'

export function PageHeader({
  title,
  subtitle,
  back,
  actions,
}: {
  title: string
  subtitle?: string
  back?: boolean | string
  actions?: React.ReactNode
}) {
  const navigate = useNavigate()
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2">
        {back && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={ar.common.back}
            className="-ms-2 shrink-0"
            onClick={() =>
              typeof back === 'string' ? navigate(back) : navigate(-1)
            }
          >
            {/* RTL: "back" points right */}
            <ChevronRight />
          </Button>
        )}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
