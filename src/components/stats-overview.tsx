import { useNavigate } from 'react-router-dom'
import {
  Inbox,
  Loader2,
  CheckCircle2,
  AlarmClock,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'
import type { LabTestRequest } from '@/types/schema'
import { ar } from '@/i18n/ar'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/misc'

// Status palette (oklch — matches the design tokens / color semantics).
const COLORS = {
  pending: 'oklch(0.82 0.15 80)', // warning amber
  accepted: 'oklch(0.62 0.16 240)', // primary blue
  completed: 'oklch(0.74 0.16 150)', // secondary green
  rejected: 'oklch(0.62 0.22 25)', // destructive red
} as const

type SegKey = keyof typeof COLORS

interface Seg {
  key: SegKey
  label: string
  value: number
  color: string
  filter: string // requests route query
}

// ---- SVG donut chart ----
function Donut({ segments, total }: { segments: Seg[]; total: number }) {
  const size = 168
  const stroke = 20
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  let offset = 0

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {/* track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="oklch(0.965 0.012 240)"
          strokeWidth={stroke}
        />
        {total > 0 &&
          segments
            .filter((s) => s.value > 0)
            .map((s) => {
              const len = (s.value / total) * c
              const el = (
                <circle
                  key={s.key}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${len} ${c - len}`}
                  strokeDashoffset={-offset}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              )
              offset += len
              return el
            })}
      </svg>
      {/* center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold tabular-nums">{total}</span>
        <span className="text-[11px] font-bold text-muted-foreground">
          {ar.dashboard.statsTotal}
        </span>
      </div>
    </div>
  )
}

// ---- KPI tile with share-of-total bar ----
function KpiTile({
  icon: Icon,
  label,
  value,
  total,
  color,
  tint,
  onClick,
}: {
  icon: LucideIcon
  label: string
  value: number
  total: number
  color: string
  tint: string
  onClick: () => void
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <button
      onClick={onClick}
      className="group rounded-xl border bg-card p-4 text-start shadow-sm transition-all hover:-translate-y-0.5 hover:shadow"
    >
      <div className="flex items-center justify-between">
        <div className={cn('flex size-9 items-center justify-center rounded-xl', tint)}>
          <Icon className="size-5" />
        </div>
        <span className="text-xs font-bold text-muted-foreground tabular-nums">{pct}%</span>
      </div>
      <p className="mt-3 text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-xs font-bold text-muted-foreground">{label}</p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </button>
  )
}

export function StatsOverview({
  requests,
  loading,
}: {
  requests: LabTestRequest[]
  loading?: boolean
}) {
  const navigate = useNavigate()
  const total = requests.length
  const count = (s: LabTestRequest['status']) =>
    requests.filter((r) => r.status === s).length

  const pending = count('pending')
  const accepted = count('accepted')
  const completed = count('results-available')
  const rejected = count('rejected')

  const segments: Seg[] = [
    { key: 'pending', label: ar.dashboard.stats.pending, value: pending, color: COLORS.pending, filter: '/requests?status=pending' },
    { key: 'accepted', label: ar.dashboard.stats.accepted, value: accepted, color: COLORS.accepted, filter: '/requests?status=accepted' },
    { key: 'completed', label: ar.dashboard.stats.completed, value: completed, color: COLORS.completed, filter: '/history' },
    { key: 'rejected', label: ar.dashboard.stats.rejected, value: rejected, color: COLORS.rejected, filter: '/requests?status=rejected' },
  ]

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <Skeleton className="mx-auto size-40 rounded-full lg:col-span-2" />
          <div className="grid grid-cols-2 gap-3 lg:col-span-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>{ar.dashboard.statsTitle}</CardTitle>
          <CardDescription>{ar.dashboard.statsSubtitle}</CardDescription>
        </div>
        <div className="hidden items-center gap-2 rounded-full bg-secondary-soft px-3 py-1.5 text-secondary-foreground sm:flex">
          <TrendingUp className="size-4" />
          <span className="text-xs font-bold">
            {ar.dashboard.statsCompletionRate}: {completionRate}%
          </span>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Donut + legend */}
        <div className="flex flex-col items-center gap-4 lg:col-span-2">
          <Donut segments={segments} total={total} />
          <div className="grid w-full grid-cols-2 gap-x-4 gap-y-2">
            {segments.map((s) => {
              const pct = total > 0 ? Math.round((s.value / total) * 100) : 0
              return (
                <button
                  key={s.key}
                  onClick={() => navigate(s.filter)}
                  className="flex items-center gap-2 rounded-lg px-1 py-1 text-start transition-colors hover:bg-muted"
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="flex-1 truncate text-xs font-bold text-muted-foreground">
                    {s.label}
                  </span>
                  <span className="text-xs font-bold tabular-nums">
                    {s.value}
                    <span className="ms-1 font-normal text-muted-foreground">({pct}%)</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* KPI tiles */}
        <div className="lg:col-span-3">
          <div className="grid grid-cols-2 gap-3">
            <KpiTile
              icon={Inbox}
              label={ar.dashboard.stats.received}
              value={total}
              total={total}
              color={COLORS.accepted}
              tint="bg-primary-soft text-primary"
              onClick={() => navigate('/requests')}
            />
            <KpiTile
              icon={AlarmClock}
              label={ar.dashboard.stats.pending}
              value={pending}
              total={total}
              color={COLORS.pending}
              tint="bg-warning/20 text-warning-foreground"
              onClick={() => navigate('/requests?status=pending')}
            />
            <KpiTile
              icon={Loader2}
              label={ar.dashboard.stats.accepted}
              value={accepted}
              total={total}
              color={COLORS.accepted}
              tint="bg-accent-soft text-accent"
              onClick={() => navigate('/requests?status=accepted')}
            />
            <KpiTile
              icon={CheckCircle2}
              label={ar.dashboard.stats.completed}
              value={completed}
              total={total}
              color={COLORS.completed}
              tint="bg-secondary-soft text-secondary-foreground"
              onClick={() => navigate('/history')}
            />
          </div>

          {/* Stacked distribution bar */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground">
                {ar.dashboard.statsDistribution}
              </span>
              <span className="text-xs text-muted-foreground">
                {rejected} {ar.dashboard.stats.rejected}
              </span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
              {total > 0 &&
                segments
                  .filter((s) => s.value > 0)
                  .map((s) => (
                    <div
                      key={s.key}
                      className="h-full transition-all duration-500"
                      style={{
                        width: `${(s.value / total) * 100}%`,
                        backgroundColor: s.color,
                      }}
                      title={`${s.label}: ${s.value}`}
                    />
                  ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
