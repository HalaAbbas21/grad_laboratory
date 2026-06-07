import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Check,
  X,
  Upload,
  ShieldAlert,
  FileText,
  Stethoscope,
  CalendarClock,
  Activity,
  Info,
} from 'lucide-react'
import { useLabStore } from '@/store/useLabStore'
import { ar } from '@/i18n/ar'
import { formatDateTime } from '@/lib/utils'
import { toast } from '@/store/useToast'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea, Label } from '@/components/ui/input'
import { Dialog } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/status-badge'
import { PriorityChip } from '@/components/priority-chip'
import { EmptyState } from '@/components/ui/misc'

export function RequestDetailScreen() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const req = useLabStore((s) => s.getRequest(id))
  const acceptRequest = useLabStore((s) => s.acceptRequest)
  const rejectRequest = useLabStore((s) => s.rejectRequest)
  const getPatientRef = useLabStore((s) => s.getPatientRef)
  const getRequester = useLabStore((s) => s.getRequester)

  const [acceptOpen, setAcceptOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')

  if (!req) {
    return (
      <div>
        <PageHeader title={ar.detail.title} back="/requests" />
        <Card>
          <EmptyState icon={<FileText />} title={ar.common.empty} />
        </Card>
      </div>
    )
  }

  const pref = getPatientRef(req.patientFileNo)
  const requester = getRequester(req.requestedBy)
  const canDecide = req.status === 'pending'

  const onAccept = () => {
    acceptRequest(req.id)
    setAcceptOpen(false)
    toast.withAction(
      ar.detail.acceptedToast,
      { label: ar.detail.goUpload, onClick: () => navigate(`/requests/${req.id}/upload`) },
      'success',
    )
  }

  const onReject = () => {
    if (!reason.trim()) {
      setReasonError(ar.detail.rejectReasonRequired)
      return
    }
    rejectRequest(req.id, reason.trim())
    setRejectOpen(false)
    setReason('')
    toast.success(ar.detail.rejectedToast)
  }

  return (
    <div>
      <PageHeader
        title={`${ar.detail.title} · ${req.id}`}
        back="/requests"
        actions={<StatusBadge status={req.status} />}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-4 lg:col-span-2">
          {/* Request info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="size-5 text-primary" />
                {ar.detail.requestInfo}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <PriorityChip priority={req.priority} />
                <Badge variant="primarySoft">{req.patientFileNo}</Badge>
              </div>

              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Info2 icon={Activity} label={ar.requests.cols.tests}>
                  {req.testTypes.join('، ')}
                </Info2>
                <Info2 icon={Stethoscope} label={ar.detail.requestInfo + ' — ' + ar.requests.cols.stage}>
                  {req.treatmentStage}
                </Info2>
                <Info2 icon={Info} label={ar.requests.cols.indication} className="sm:col-span-2">
                  {req.clinicalIndication ?? '—'}
                </Info2>
                <Info2 icon={Stethoscope} label={ar.requests.cols.source}>
                  {requester?.name ?? req.requestedBy}
                </Info2>
                <Info2 icon={CalendarClock} label={ar.requests.cols.date}>
                  {formatDateTime(req.requestDate)}
                </Info2>
              </dl>

              {req.status === 'rejected' && req.rejectionReason && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3">
                  <p className="text-xs font-bold text-destructive">{ar.detail.rejectTitle}</p>
                  <p className="mt-1 text-sm text-destructive">{req.rejectionReason}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Least-privilege patient reference */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="size-5 text-accent" />
                {ar.detail.patientRef}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <RefChip label={ar.requests.cols.fileNo} value={req.patientFileNo} />
                <RefChip
                  label={ar.detail.age}
                  value={pref?.age != null ? `${pref.age}` : '—'}
                />
                <RefChip
                  label={ar.detail.gender}
                  value={
                    pref?.gender ? (pref.gender === 'male' ? ar.detail.male : ar.detail.female) : '—'
                  }
                />
              </div>
              <div className="flex items-start gap-2 rounded-lg bg-accent-soft p-3 text-xs text-accent">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <span>{ar.detail.leastPrivilegeNote}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action column */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{ar.detail.history}</CardTitle>
            </CardHeader>
            <CardContent>
              {canDecide ? (
                <div className="space-y-2">
                  <Button className="w-full" variant="secondary" onClick={() => setAcceptOpen(true)}>
                    <Check className="size-4" />
                    {ar.detail.acceptCta}
                  </Button>
                  <Button className="w-full" variant="outline" onClick={() => setRejectOpen(true)}>
                    <X className="size-4" />
                    {ar.detail.rejectCta}
                  </Button>
                  <p className="pt-1 text-center text-xs text-muted-foreground">
                    {ar.detail.notifyDoctor}
                  </p>
                </div>
              ) : req.status === 'accepted' ? (
                <Button className="w-full" onClick={() => navigate(`/requests/${req.id}/upload`)}>
                  <Upload className="size-4" />
                  {ar.upload.title}
                </Button>
              ) : req.status === 'results-available' ? (
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => navigate(`/requests/${req.id}/upload`)}
                >
                  <FileText className="size-4" />
                  {ar.upload.title}
                </Button>
              ) : (
                <div className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
                  {ar.detail.alreadyResolved}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Accept confirm */}
      <Dialog
        open={acceptOpen}
        onClose={() => setAcceptOpen(false)}
        title={ar.detail.acceptCta}
        description={ar.detail.acceptConfirm}
        footer={
          <>
            <Button variant="outline" onClick={() => setAcceptOpen(false)}>
              {ar.common.cancel}
            </Button>
            <Button variant="secondary" onClick={onAccept}>
              <Check className="size-4" />
              {ar.common.confirm}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">{ar.detail.notifyDoctor}</p>
      </Dialog>

      {/* Reject with reason */}
      <Dialog
        open={rejectOpen}
        onClose={() => {
          setRejectOpen(false)
          setReasonError('')
        }}
        title={ar.detail.rejectTitle}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setRejectOpen(false)
                setReasonError('')
              }}
            >
              {ar.common.cancel}
            </Button>
            <Button variant="destructive" onClick={onReject}>
              <X className="size-4" />
              {ar.detail.rejectCta}
            </Button>
          </>
        }
      >
        <div className="space-y-1.5">
          <Label htmlFor="reason">
            {ar.detail.rejectReasonLabel} <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="reason"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value)
              if (e.target.value.trim()) setReasonError('')
            }}
            placeholder={ar.detail.rejectReasonPlaceholder}
            autoFocus
          />
          {reasonError && <p className="text-sm font-bold text-destructive">{reasonError}</p>}
          <p className="text-xs text-muted-foreground">{ar.detail.notifyDoctor}</p>
        </div>
      </Dialog>
    </div>
  )
}

function Info2({
  icon: Icon,
  label,
  children,
  className,
}: {
  icon: typeof FileText
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <dt className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd className="mt-1 text-sm">{children}</dd>
    </div>
  )
}

function RefChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/60 px-3 py-2">
      <p className="text-xs font-bold text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-bold">{value}</p>
    </div>
  )
}
