import { Minus, ArrowUp, AlertTriangle, type LucideIcon } from 'lucide-react'
import { Badge, type BadgeProps } from '@/components/ui/badge'
import { ar } from '@/i18n/ar'
import type { Priority } from '@/types/schema'

const MAP: Record<Priority, { variant: BadgeProps['variant']; icon: LucideIcon }> = {
  routine: { variant: 'muted', icon: Minus },
  urgent: { variant: 'warning', icon: ArrowUp },
  emergency: { variant: 'destructive', icon: AlertTriangle },
}

export function PriorityChip({ priority }: { priority: Priority }) {
  const { variant, icon: Icon } = MAP[priority]
  return (
    <Badge variant={variant}>
      <Icon className="size-3.5" aria-hidden />
      {ar.priority[priority]}
    </Badge>
  )
}
