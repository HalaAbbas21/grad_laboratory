import { useMemo, useState } from 'react'
import { Search, Download, History as HistoryIcon, FileText, Info } from 'lucide-react'
import { useLabStore } from '@/store/useLabStore'
import { useAsync } from '@/lib/useAsync'
import { ar } from '@/i18n/ar'
import type { Priority, RequestStatus } from '@/types/schema'
import { cn, formatDate } from '@/lib/utils'
import { toast } from '@/store/useToast'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton, EmptyState } from '@/components/ui/misc'
import { StatusBadge } from '@/components/status-badge'
import { PriorityChip } from '@/components/priority-chip'

export function HistoryScreen() {
  const requests = useLabStore((s) => s.requests)
  const getResultsForRequest = useLabStore((s) => s.getResultsForRequest)
  const { isLoading } = useAsync(() => null, [])

  const [q, setQ] = useState('')
  const [status, setStatus] = useState<RequestStatus | 'all'>('all')
  const [priority, setPriority] = useState<Priority | 'all'>('all')

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase()
    return [...requests]
      .filter((r) => {
        if (status !== 'all' && r.status !== status) return false
        if (priority !== 'all' && r.priority !== priority) return false
        if (
          term &&
          !r.id.toLowerCase().includes(term) &&
          !r.patientFileNo.toLowerCase().includes(term)
        )
          return false
        return true
      })
      .sort((a, b) => +new Date(b.requestDate) - +new Date(a.requestDate))
  }, [requests, q, status, priority])

  const download = (path: string) => toast.info(ar.common.download, path)

  return (
    <div>
      <PageHeader title={ar.history.title} subtitle={ar.history.subtitle} />

      <div className="mb-3 flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
        <Info className="size-4 shrink-0" />
        {ar.history.readonlyNote}
      </div>

      <Card className="mb-4">
        <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={ar.common.searchPlaceholder}
              className="ps-9"
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value as RequestStatus | 'all')}>
            <option value="all">{ar.requests.filters.status}: {ar.common.all}</option>
            <option value="pending">{ar.status.pending}</option>
            <option value="accepted">{ar.status.accepted}</option>
            <option value="results-available">{ar.status['results-available']}</option>
            <option value="rejected">{ar.status.rejected}</option>
          </Select>
          <Select value={priority} onChange={(e) => setPriority(e.target.value as Priority | 'all')}>
            <option value="all">{ar.requests.filters.priority}: {ar.common.all}</option>
            <option value="routine">{ar.priority.routine}</option>
            <option value="urgent">{ar.priority.urgent}</option>
            <option value="emergency">{ar.priority.emergency}</option>
          </Select>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <Card>
          <EmptyState icon={<HistoryIcon />} title={ar.history.empty} />
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border bg-card lg:block">
            <table className="w-full text-start text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-xs font-bold text-muted-foreground">
                  <th className="px-4 py-3 text-start">{ar.history.cols.ref}</th>
                  <th className="px-4 py-3 text-start">{ar.history.cols.fileNo}</th>
                  <th className="px-4 py-3 text-start">{ar.history.cols.tests}</th>
                  <th className="px-4 py-3 text-start">{ar.history.cols.priority}</th>
                  <th className="px-4 py-3 text-start">{ar.history.cols.requestDate}</th>
                  <th className="px-4 py-3 text-start">{ar.history.cols.resultDate}</th>
                  <th className="px-4 py-3 text-start">{ar.history.cols.status}</th>
                  <th className="px-4 py-3 text-start">{ar.history.cols.result}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const res = getResultsForRequest(r.id)
                  const latest = res[0]
                  return (
                    <tr key={r.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3 font-mono text-xs">{r.id}</td>
                      <td className="px-4 py-3 font-bold">{r.patientFileNo}</td>
                      <td className="px-4 py-3">{r.testTypes.join('، ')}</td>
                      <td className="px-4 py-3">
                        <PriorityChip priority={r.priority} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(r.requestDate)}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {latest ? formatDate(latest.resultDate) : ar.history.noResult}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-4 py-3">
                        <ResultLinks results={res} onDownload={download} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 lg:hidden">
            {rows.map((r) => {
              const res = getResultsForRequest(r.id)
              return (
                <div key={r.id} className="rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold">{r.patientFileNo}</p>
                      <p className="font-mono text-xs text-muted-foreground">{r.id}</p>
                    </div>
                    <PriorityChip priority={r.priority} />
                  </div>
                  <p className="mt-2 text-sm">{r.testTypes.join('، ')}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {ar.history.cols.requestDate}: {formatDate(r.requestDate)}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={r.status} />
                    <ResultLinks results={res} onDownload={download} />
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

function ResultLinks({
  results,
  onDownload,
}: {
  results: ReturnType<ReturnType<typeof useLabStore.getState>['getResultsForRequest']>
  onDownload: (path: string) => void
}) {
  if (results.length === 0) {
    return <span className="text-xs text-muted-foreground">{ar.history.noResult}</span>
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {results.map((res) => (
        <Button
          key={res.id}
          variant="outline"
          size="sm"
          onClick={() => onDownload(res.resultFilePath)}
          className={cn(res.version > 1 && 'border-highlight/50')}
        >
          <FileText className="size-3.5" />
          {ar.upload.versionLabel(res.version)}
          {results.length > 1 && res.version === results[0].version && (
            <Badge variant="secondary" className="ms-1 px-1.5 py-0 text-[10px]">
              الأحدث
            </Badge>
          )}
          <Download className="size-3.5" />
        </Button>
      ))}
    </div>
  )
}
