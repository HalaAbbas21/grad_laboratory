import { useNavigate } from 'react-router-dom'
import { Eye, Check, Upload, FileText } from 'lucide-react'
import type { LabTestRequest } from '@/types/schema'
import { ar } from '@/i18n/ar'
import { cn, formatDateTime, timeAgo } from '@/lib/utils'
import { StatusBadge } from '@/components/status-badge'
import { PriorityChip } from '@/components/priority-chip'
import { Button } from '@/components/ui/button'
import { useLabStore } from '@/store/useLabStore'

function RowActions({ req, compact }: { req: LabTestRequest; compact?: boolean }) {
  const navigate = useNavigate()
  const size = compact ? 'sm' : 'sm'
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button
        variant="outline"
        size={size}
        onClick={() => navigate(`/requests/${req.id}`)}
      >
        <Eye className="size-4" />
        {ar.common.open}
      </Button>
      {req.status === 'pending' && (
        <Button
          variant="secondary"
          size={size}
          onClick={() => navigate(`/requests/${req.id}`)}
        >
          <Check className="size-4" />
          {ar.requests.accept}
        </Button>
      )}
      {req.status === 'accepted' && (
        <Button size={size} onClick={() => navigate(`/requests/${req.id}/upload`)}>
          <Upload className="size-4" />
          {ar.requests.upload}
        </Button>
      )}
      {req.status === 'results-available' && (
        <Button
          variant="ghost"
          size={size}
          onClick={() => navigate(`/requests/${req.id}/upload`)}
        >
          <FileText className="size-4" />
          {ar.upload.versionLabel(1).split(' ')[0]}
        </Button>
      )}
    </div>
  )
}

export function RequestsTable({ requests }: { requests: LabTestRequest[] }) {
  const getRequester = useLabStore((s) => s.getRequester)

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border bg-card lg:block">
        <table className="w-full text-start text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-xs font-bold text-muted-foreground">
              <Th>{ar.requests.cols.ref}</Th>
              <Th>{ar.requests.cols.fileNo}</Th>
              <Th>{ar.requests.cols.tests}</Th>
              <Th>{ar.requests.cols.priority}</Th>
              <Th>{ar.requests.cols.stage}</Th>
              <Th>{ar.requests.cols.source}</Th>
              <Th>{ar.requests.cols.date}</Th>
              <Th>{ar.requests.cols.status}</Th>
              <Th>{ar.requests.cols.actions}</Th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr
                key={r.id}
                className={cn(
                  'border-b last:border-0 transition-colors hover:bg-muted/30',
                  r.priority === 'emergency' && 'bg-destructive/5',
                )}
              >
                <Td className="font-mono text-xs">{r.id}</Td>
                <Td className="font-bold">{r.patientFileNo}</Td>
                <Td className="max-w-[12rem]">
                  <span className="line-clamp-2">{r.testTypes.join('، ')}</span>
                </Td>
                <Td>
                  <PriorityChip priority={r.priority} />
                </Td>
                <Td className="text-muted-foreground">{r.treatmentStage}</Td>
                <Td className="text-muted-foreground">
                  {getRequester(r.requestedBy)?.name ?? r.requestedBy}
                </Td>
                <Td className="whitespace-nowrap text-muted-foreground">
                  {timeAgo(r.requestDate)}
                </Td>
                <Td>
                  <StatusBadge status={r.status} />
                </Td>
                <Td>
                  <RowActions req={r} />
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile / tablet cards */}
      <div className="space-y-3 lg:hidden">
        {requests.map((r) => (
          <div
            key={r.id}
            className={cn(
              'rounded-xl border bg-card p-4 shadow-sm',
              r.priority === 'emergency' && 'border-destructive/30 bg-destructive/5',
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold">{r.patientFileNo}</p>
                <p className="font-mono text-xs text-muted-foreground">{r.id}</p>
              </div>
              <PriorityChip priority={r.priority} />
            </div>
            <p className="mt-2 text-sm">{r.testTypes.join('، ')}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span>{r.treatmentStage}</span>
              <span>·</span>
              <span>{getRequester(r.requestedBy)?.name}</span>
              <span>·</span>
              <span>{formatDateTime(r.requestDate)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <StatusBadge status={r.status} />
              <RowActions req={r} compact />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-3 text-start font-bold">{children}</th>
}
function Td({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <td className={cn('px-4 py-3 align-middle', className)}>{children}</td>
}
