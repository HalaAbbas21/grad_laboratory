import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, FileText } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useLabStore } from '@/store/useLabStore'
import { ar } from '@/i18n/ar'
import { StatusBadge } from '@/components/status-badge'
import { EmptyState } from '@/components/ui/misc'

export function CommandSearch({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const navigate = useNavigate()
  const requests = useLabStore((s) => s.requests)
  const [q, setQ] = useState('')

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return requests.slice(0, 6)
    return requests.filter(
      (r) =>
        r.id.toLowerCase().includes(term) ||
        r.patientFileNo.toLowerCase().includes(term),
    )
  }, [q, requests])

  const go = (id: string) => {
    setQ('')
    onClose()
    navigate(`/requests/${id}`)
  }

  return (
    <Dialog open={open} onClose={onClose} title={ar.common.search}>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
        <Input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={ar.common.searchPlaceholder}
          className="ps-9"
        />
      </div>
      <div className="max-h-80 space-y-1 overflow-y-auto scrollbar-thin">
        {results.length === 0 ? (
          <EmptyState icon={<Search />} title={ar.requests.empty} />
        ) : (
          results.map((r) => (
            <button
              key={r.id}
              onClick={() => go(r.id)}
              className="flex w-full items-center gap-3 rounded-lg p-3 text-start transition-colors hover:bg-muted"
            >
              <FileText className="size-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{r.patientFileNo}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {r.id} · {r.testTypes.join('، ')}
                </p>
              </div>
              <StatusBadge status={r.status} />
            </button>
          ))
        )}
      </div>
    </Dialog>
  )
}
