import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Inbox, AlertTriangle, RefreshCw } from 'lucide-react'
import { useLabStore } from '@/store/useLabStore'
import { useAsync } from '@/lib/useAsync'
import { ar } from '@/i18n/ar'
import type { Priority, RequestStatus } from '@/types/schema'
import { PageHeader } from '@/components/page-header'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton, EmptyState } from '@/components/ui/misc'
import { RequestsTable } from '@/components/requests-table'

const PRIORITY_RANK = { emergency: 0, urgent: 1, routine: 2 }

export function RequestsScreen() {
  const [params] = useSearchParams()
  const requests = useLabStore((s) => s.requests)

  const [q, setQ] = useState('')
  const [status, setStatus] = useState<RequestStatus | 'all'>(
    (params.get('status') as RequestStatus) ?? 'all',
  )
  const [priority, setPriority] = useState<Priority | 'all'>(
    (params.get('priority') as Priority) ?? 'all',
  )
  const [testType, setTestType] = useState<string>('all')
  const [sort, setSort] = useState<'newest' | 'priority'>('newest')
  const [forceError, setForceError] = useState(false)

  const { isLoading, isError, reload } = useAsync(() => null, [forceError], { forceError })

  const testTypes = useMemo(
    () => Array.from(new Set(requests.flatMap((r) => r.testTypes))),
    [requests],
  )

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    let list = requests.filter((r) => {
      if (status !== 'all' && r.status !== status) return false
      if (priority !== 'all' && r.priority !== priority) return false
      if (testType !== 'all' && !r.testTypes.includes(testType)) return false
      if (
        term &&
        !r.id.toLowerCase().includes(term) &&
        !r.patientFileNo.toLowerCase().includes(term)
      )
        return false
      return true
    })
    list = list.sort((a, b) =>
      sort === 'priority'
        ? PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          +new Date(b.requestDate) - +new Date(a.requestDate)
        : +new Date(b.requestDate) - +new Date(a.requestDate),
    )
    return list
  }, [requests, q, status, priority, testType, sort])

  return (
    <div>
      <PageHeader
        title={ar.requests.title}
        subtitle={ar.requests.subtitle}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setForceError((v) => !v)}
            title="محاكاة حالة الخطأ"
          >
            <AlertTriangle className="size-4" />
            {forceError ? 'إيقاف الخطأ' : 'محاكاة خطأ'}
          </Button>
        }
      />

      {/* Filters */}
      <Card className="mb-4">
        <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={ar.common.searchPlaceholder}
              className="ps-9"
            />
          </div>
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as RequestStatus | 'all')}
            aria-label={ar.requests.filters.status}
          >
            <option value="all">{ar.requests.filters.status}: {ar.common.all}</option>
            <option value="pending">{ar.status.pending}</option>
            <option value="accepted">{ar.status.accepted}</option>
            <option value="results-available">{ar.status['results-available']}</option>
            <option value="rejected">{ar.status.rejected}</option>
          </Select>
          <Select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority | 'all')}
            aria-label={ar.requests.filters.priority}
          >
            <option value="all">{ar.requests.filters.priority}: {ar.common.all}</option>
            <option value="routine">{ar.priority.routine}</option>
            <option value="urgent">{ar.priority.urgent}</option>
            <option value="emergency">{ar.priority.emergency}</option>
          </Select>
          <Select
            value={testType}
            onChange={(e) => setTestType(e.target.value)}
            aria-label={ar.requests.filters.testType}
          >
            <option value="all">{ar.requests.filters.testType}: {ar.common.all}</option>
            {testTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'newest' | 'priority')}
            aria-label={ar.requests.filters.sort}
          >
            <option value="newest">{ar.requests.filters.sortNewest}</option>
            <option value="priority">{ar.requests.filters.sortPriority}</option>
          </Select>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <Card>
          <EmptyState
            icon={<AlertTriangle />}
            title={ar.common.error}
            description={ar.common.errorBody}
            action={
              <Button onClick={reload} variant="outline">
                <RefreshCw className="size-4" />
                {ar.common.retry}
              </Button>
            }
          />
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<Inbox />} title={ar.requests.empty} />
        </Card>
      ) : (
        <RequestsTable requests={filtered} />
      )}
    </div>
  )
}
