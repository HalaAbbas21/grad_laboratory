import { useNavigate } from 'react-router-dom'
import {
  AlarmClock,
  Loader2,
  Upload,
  Siren,
  CheckCircle2,
  ArrowLeft,
  Bell,
  type LucideIcon,
} from 'lucide-react'
import { useLabStore } from '@/store/useLabStore'
import { useAsync } from '@/lib/useAsync'
import { ar } from '@/i18n/ar'
import { cn, isToday, timeAgo } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton, EmptyState } from '@/components/ui/misc'
import { RequestsTable } from '@/components/requests-table'
import { OnboardingBanner } from '@/components/onboarding-banner'
import { StatsOverview } from '@/components/stats-overview'

const PRIORITY_RANK = { emergency: 0, urgent: 1, routine: 2 }

export function DashboardScreen() {
  const navigate = useNavigate()
  const lab = useLabStore((s) => s.lab)
  const requests = useLabStore((s) => s.requests)
  const results = useLabStore((s) => s.results)
  const notifications = useLabStore((s) => s.notifications)
  const { isLoading } = useAsync(() => null, [])

  const pending = requests.filter((r) => r.status === 'pending')
  const inProgress = requests.filter((r) => r.status === 'accepted')
  const urgent = requests.filter(
    (r) =>
      (r.priority === 'urgent' || r.priority === 'emergency') &&
      r.status !== 'rejected' &&
      r.status !== 'results-available',
  )
  const completedToday = results.filter((r) => isToday(r.resultDate))

  // Incoming queue: open work, urgent/emergency pinned to the top.
  const queue = [...requests]
    .filter((r) => r.status === 'pending' || r.status === 'accepted')
    .sort((a, b) => {
      const pr = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
      if (pr !== 0) return pr
      return +new Date(b.requestDate) - +new Date(a.requestDate)
    })

  const recentNotifications = notifications.slice(0, 4)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {ar.dashboard.greeting(lab.profile?.contactPerson ?? lab.name)}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{ar.dashboard.subtitle}</p>
      </div>

      {lab.profileStatus === 'pendingLabCompletion' && <OnboardingBanner />}

      {/* Today's stats — infographic overview (top of page) */}
      <StatsOverview requests={requests} loading={isLoading} />

      {/* Action-needed cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <ActionCard
          loading={isLoading}
          icon={AlarmClock}
          label={ar.dashboard.cards.pending}
          count={pending.length}
          tone="warning"
          onClick={() => navigate('/requests?status=pending')}
        />
        <ActionCard
          loading={isLoading}
          icon={Loader2}
          label={ar.dashboard.cards.inProgress}
          count={inProgress.length}
          tone="primary"
          onClick={() => navigate('/requests?status=accepted')}
        />
        <ActionCard
          loading={isLoading}
          icon={Upload}
          label={ar.dashboard.cards.awaitingUpload}
          count={inProgress.length}
          tone="primary"
          onClick={() => navigate('/requests?status=accepted')}
        />
        <ActionCard
          loading={isLoading}
          icon={Siren}
          label={ar.dashboard.cards.urgent}
          count={urgent.length}
          tone="destructive"
          onClick={() => navigate('/requests?priority=urgent')}
        />
        <ActionCard
          loading={isLoading}
          icon={CheckCircle2}
          label={ar.dashboard.cards.completedToday}
          count={completedToday.length}
          tone="success"
          onClick={() => navigate('/history')}
        />
      </div>

      {/* Incoming queue */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>{ar.dashboard.queueTitle}</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/requests')}>
            {ar.common.viewAll}
            <ArrowLeft className="size-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <ListSkeleton />
          ) : queue.length === 0 ? (
            <EmptyState
              tone="success"
              icon={<CheckCircle2 />}
              title={ar.dashboard.queueEmpty}
            />
          ) : (
            <RequestsTable requests={queue} />
          )}
        </CardContent>
      </Card>

      <div>
        {/* Compact notifications */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>{ar.dashboard.notificationsTitle}</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => navigate('/notifications')}>
              <Bell className="size-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentNotifications.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                {ar.notifications.empty}
              </p>
            ) : (
              recentNotifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() =>
                    n.relatedRequestId && navigate(`/requests/${n.relatedRequestId}`)
                  }
                  className="flex w-full items-start gap-2 rounded-lg p-2 text-start transition-colors hover:bg-muted"
                >
                  <span
                    className={cn(
                      'mt-1.5 size-2 shrink-0 rounded-full',
                      n.isRead ? 'bg-transparent' : 'bg-primary',
                    )}
                  />
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-xs">{n.message}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {timeAgo(n.timestamp)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

const TONES: Record<string, string> = {
  warning: 'bg-warning/20 text-warning-foreground',
  primary: 'bg-primary-soft text-primary',
  destructive: 'bg-destructive/10 text-destructive',
  success: 'bg-secondary-soft text-secondary-foreground',
  accent: 'bg-accent-soft text-accent',
  muted: 'bg-muted text-muted-foreground',
}

function ActionCard({
  icon: Icon,
  label,
  count,
  tone,
  onClick,
  loading,
}: {
  icon: LucideIcon
  label: string
  count: number
  tone: keyof typeof TONES
  onClick: () => void
  loading?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className="group rounded-xl border bg-card p-4 text-start shadow-sm transition-all hover:-translate-y-0.5 hover:shadow"
    >
      <div className={cn('mb-3 flex size-9 items-center justify-center rounded-xl', TONES[tone])}>
        <Icon className="size-5" />
      </div>
      {loading ? (
        <Skeleton className="h-7 w-10" />
      ) : (
        <p className="text-2xl font-bold tabular-nums">{count}</p>
      )}
      <p className="mt-1 text-xs font-bold leading-snug text-muted-foreground">{label}</p>
    </button>
  )
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border p-4">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
      ))}
    </div>
  )
}
