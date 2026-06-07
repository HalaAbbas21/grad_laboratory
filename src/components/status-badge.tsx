import {
  Clock,
  Loader2,
  CheckCircle2,
  XCircle,
  type LucideIcon,
} from 'lucide-react'
import { Badge, type BadgeProps } from '@/components/ui/badge'
import { ar } from '@/i18n/ar'
import type { RequestStatus } from '@/types/schema'

const MAP: Record<
  RequestStatus,
  { variant: BadgeProps['variant']; icon: LucideIcon }
> = {
  pending: { variant: 'warning', icon: Clock },
  accepted: { variant: 'primarySoft', icon: Loader2 },
  'results-available': { variant: 'secondary', icon: CheckCircle2 },
  rejected: { variant: 'destructive', icon: XCircle },
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  const { variant, icon: Icon } = MAP[status]
  return (
    <Badge variant={variant}>
      <Icon className="size-3.5" aria-hidden />
      {ar.status[status]}
    </Badge>
  )
}
