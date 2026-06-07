import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Upload,
  ShieldCheck,
  FileText,
  History as HistoryIcon,
  Info,
  Download,
} from 'lucide-react'
import { useLabStore } from '@/store/useLabStore'
import { ar } from '@/i18n/ar'
import { formatDateTime } from '@/lib/utils'
import { toast } from '@/store/useToast'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea, Label } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/misc'
import { PriorityChip } from '@/components/priority-chip'
import { ResultUploader, type PickedFile } from '@/components/result-uploader'

export function UploadResultScreen() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const req = useLabStore((s) => s.getRequest(id))
  const uploadResult = useLabStore((s) => s.uploadResult)
  const undoResult = useLabStore((s) => s.undoResult)
  const priorResults = useLabStore((s) => s.getResultsForRequest(id))

  const [file, setFile] = useState<PickedFile | null>(null)
  const [summary, setSummary] = useState('')
  const [busy, setBusy] = useState(false)

  if (!req) {
    return (
      <div>
        <PageHeader title={ar.upload.title} back="/requests" />
        <Card>
          <EmptyState icon={<FileText />} title={ar.common.empty} />
        </Card>
      </div>
    )
  }

  // Must be accepted (or already has results — corrections) to upload.
  const blocked = req.status === 'pending' || req.status === 'rejected'
  const isCorrection = priorResults.length > 0

  const onSubmit = () => {
    if (!file) return
    setBusy(true)
    setTimeout(() => {
      const result = uploadResult({ requestId: req.id, fileName: file.name, summary: summary.trim() || undefined })
      setBusy(false)
      if (!result) {
        toast.error(ar.upload.uploadFailed)
        return
      }
      toast.withAction(
        ar.upload.successToast,
        {
          label: ar.common.undo,
          onClick: () => {
            undoResult(result.id)
            toast.info(ar.common.undo)
          },
        },
        'celebrate',
      )
      navigate(`/requests/${req.id}`)
    }, 800)
  }

  return (
    <div>
      <PageHeader title={`${ar.upload.title} · ${req.id}`} back={`/requests/${req.id}`} />

      {blocked ? (
        <Card>
          <EmptyState
            icon={<Info />}
            title={ar.upload.needsAccepted}
            action={
              <Button variant="outline" onClick={() => navigate(`/requests/${req.id}`)}>
                {ar.common.back}
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Context (integrity guard) */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="size-5 text-accent" />
                {ar.upload.contextTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primarySoft">{req.patientFileNo}</Badge>
                <PriorityChip priority={req.priority} />
              </div>
              <Ctx label={ar.requests.cols.ref} value={req.id} mono />
              <Ctx label={ar.requests.cols.tests} value={req.testTypes.join('، ')} />
              <Ctx label={ar.requests.cols.stage} value={req.treatmentStage} />
              <div className="flex items-start gap-2 rounded-lg bg-accent-soft p-3 text-xs text-accent">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                <span>{ar.upload.contextNote}</span>
              </div>
            </CardContent>
          </Card>

          {/* Upload form */}
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="size-5 text-primary" />
                  {ar.upload.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isCorrection && (
                  <div className="flex items-start gap-2 rounded-lg border border-highlight/40 bg-highlight-soft p-3 text-xs text-highlight-foreground">
                    <Info className="mt-0.5 size-4 shrink-0" />
                    <span>{ar.upload.correctionNote}</span>
                  </div>
                )}

                <ResultUploader
                  file={file}
                  onPick={setFile}
                  onClear={() => setFile(null)}
                  disabled={busy}
                />

                <div className="space-y-1.5">
                  <Label htmlFor="summary">{ar.upload.summaryLabel}</Label>
                  <Textarea
                    id="summary"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder={ar.upload.summaryPlaceholder}
                    disabled={busy}
                  />
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  variant="secondary"
                  disabled={!file || busy}
                  onClick={onSubmit}
                >
                  <Upload className="size-4" />
                  {busy ? ar.common.loading : ar.upload.submit}
                </Button>
              </CardContent>
            </Card>

            {/* Prior versions (append-only history) */}
            {priorResults.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HistoryIcon className="size-5 text-muted-foreground" />
                    {ar.history.versions}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {priorResults.map((res) => (
                    <div
                      key={res.id}
                      className="flex items-center gap-3 rounded-lg border p-3"
                    >
                      <FileText className="size-5 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold">
                          {ar.upload.versionLabel(res.version)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(res.resultDate)}
                          {res.summary ? ` · ${res.summary}` : ''}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toast.info(ar.common.download, res.resultFilePath)}
                      >
                        <Download className="size-4" />
                        {ar.common.download}
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Ctx({
  label,
  value,
  mono,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div>
      <p className="text-xs font-bold text-muted-foreground">{label}</p>
      <p className={mono ? 'mt-0.5 font-mono text-sm' : 'mt-0.5 text-sm'}>{value}</p>
    </div>
  )
}
