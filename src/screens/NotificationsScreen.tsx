import { useNavigate } from 'react-router-dom'
import {
  Bell,
  AlertTriangle,
  Info as InfoIcon,
  Clock,
  CheckCheck,
  type LucideIcon,
} from 'lucide-react'
import { useLabStore } from '@/store/useLabStore'
import { ar } from '@/i18n/ar'
import type { Notification } from '@/types/schema'
import { cn, timeAgo } from '@/lib/utils'
import { PageHeader } from '@/components/page-header'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/misc'

const ICONS: Record<Notification['type'], LucideIcon> = {
  alert: AlertTriangle,
  info: InfoIcon,
  reminder: Clock,
}
const TONES: Record<Notification['type'], string> = {
  alert: 'bg-destructive/10 text-destructive',
  info: 'bg-primary-soft text-primary',
  reminder: 'bg-warning/20 text-warning-foreground',
}

export function NotificationsScreen() {
  const navigate = useNavigate()
  const lab = useLabStore((s) => s.lab)
  const notifications = useLabStore((s) =>
    s.notifications.filter((n) => n.userId === s.lab.id),
  )
  const markRead = useLabStore((s) => s.markNotificationRead)
  const markAllRead = useLabStore((s) => s.markAllNotificationsRead)
  const hasUnread = notifications.some((n) => !n.isRead)

  void lab

  return (
    <div>
      <PageHeader
        title={ar.notifications.title}
        actions={
          hasUnread ? (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCheck className="size-4" />
              {ar.notifications.markAllRead}
            </Button>
          ) : undefined
        }
      />

      {notifications.length === 0 ? (
        <Card>
          <EmptyState icon={<Bell />} title={ar.notifications.empty} />
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const Icon = ICONS[n.type]
            return (
              <Card
                key={n.id}
                className={cn(
                  'flex items-start gap-3 p-4 transition-colors',
                  !n.isRead && 'border-primary/30 bg-primary-soft/40',
                )}
              >
                <div className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', TONES[n.type])}>
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground">
                      {ar.notifications.types[n.type]}
                    </span>
                    {!n.isRead && <span className="size-2 rounded-full bg-primary" />}
                    <span className="text-xs text-muted-foreground">· {timeAgo(n.timestamp)}</span>
                  </div>
                  <p className="mt-1 text-sm">{n.message}</p>
                  {n.relatedPatientFileNo && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {ar.notifications.related}: {n.relatedPatientFileNo}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {n.relatedRequestId && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          markRead(n.id)
                          navigate(`/requests/${n.relatedRequestId}`)
                        }}
                      >
                        {ar.common.open}
                      </Button>
                    )}
                    {!n.isRead && (
                      <Button variant="ghost" size="sm" onClick={() => markRead(n.id)}>
                        {ar.notifications.markRead}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
