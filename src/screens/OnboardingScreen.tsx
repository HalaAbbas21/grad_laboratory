import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  CircleCheck,
  Cloud,
  FlaskConical,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useLabStore } from '@/store/useLabStore'
import { ar } from '@/i18n/ar'
import { toast } from '@/store/useToast'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/misc'
import { LogoUploader } from '@/components/logo-uploader'
import { TestsEditor } from '@/components/tests-editor'
import { cn } from '@/lib/utils'

const STEPS = [ar.onboarding.step1, ar.onboarding.step2, ar.onboarding.step3, ar.onboarding.step4, ar.onboarding.review]

export function OnboardingScreen() {
  const navigate = useNavigate()
  const lab = useLabStore((s) => s.lab)
  const updateProfile = useLabStore((s) => s.updateProfile)
  const updateLab = useLabStore((s) => s.updateLab)
  const completeOnboarding = useLabStore((s) => s.completeOnboarding)
  const deferOnboarding = useLabStore((s) => s.deferOnboarding)

  const [step, setStep] = useState(0)
  const [savedAt, setSavedAt] = useState(false)
  const p = lab.profile ?? {}

  // Autosave: write straight to the store on each change + flash an indicator.
  const save = (patch: Parameters<typeof updateProfile>[0]) => {
    updateProfile(patch)
    setSavedAt(true)
    window.setTimeout(() => setSavedAt(false), 1500)
  }

  const completion = useMemo(() => {
    const checks = [
      !!lab.name,
      !!p.logoUrl,
      !!p.bio,
      !!p.description,
      !!p.address,
      !!p.contactPerson,
      !!p.phone,
      !!p.email,
      (p.availableTests?.length ?? 0) > 0,
      !!p.workingHours,
    ]
    return Math.round((checks.filter(Boolean).length / checks.length) * 100)
  }, [lab.name, p])

  const finish = () => {
    completeOnboarding()
    toast.celebrate(ar.onboarding.finishedToast)
    navigate('/')
  }

  const saveLater = () => {
    deferOnboarding() // stays pending; a persistent banner shows across the app
    toast.success(ar.onboarding.savedDraft)
    navigate('/')
  }

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow">
            <FlaskConical className="size-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{ar.onboarding.title}</h1>
            <p className="text-sm text-muted-foreground">{ar.onboarding.intro}</p>
          </div>
        </div>

        {/* Completion meter */}
        <Card className="mb-5">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex-1">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-sm font-bold">{ar.onboarding.completion(completion)}</span>
                {savedAt && (
                  <span className="flex items-center gap-1 text-xs font-bold text-secondary-foreground">
                    <Cloud className="size-3.5" />
                    {ar.onboarding.autosaved}
                  </span>
                )}
              </div>
              <Progress value={completion} />
            </div>
          </CardContent>
        </Card>

        {/* Stepper rail */}
        <ol className="mb-6 flex items-center gap-1 overflow-x-auto scrollbar-thin pb-1">
          {STEPS.map((label, i) => (
            <li key={label} className="flex items-center gap-1">
              <button
                onClick={() => setStep(i)}
                className={cn(
                  'flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition-colors',
                  i === step
                    ? 'bg-primary text-primary-foreground'
                    : i < step
                      ? 'bg-secondary-soft text-secondary-foreground'
                      : 'bg-muted text-muted-foreground',
                )}
              >
                <span className="flex size-5 items-center justify-center rounded-full bg-white/30">
                  {i < step ? <Check className="size-3.5" /> : i + 1}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </button>
              {i < STEPS.length - 1 && <span className="text-muted-foreground/40">·</span>}
            </li>
          ))}
        </ol>

        <Card>
          <CardContent className="space-y-5 p-6">
            {step === 0 && (
              <>
                <SectionTitle>{ar.onboarding.step1}</SectionTitle>
                <Field label={ar.fields.logo}>
                  <LogoUploader
                    name={lab.name}
                    value={p.logoUrl}
                    onChange={(url) => save({ logoUrl: url })}
                  />
                </Field>
                <Field label={ar.fields.name} required>
                  <Input
                    value={lab.name}
                    onChange={(e) => updateLab({ name: e.target.value })}
                  />
                </Field>
                <Field label={ar.fields.kind}>
                  <div className="flex items-center gap-2">
                    <Badge variant="primarySoft">
                      {lab.kind === 'internal' ? ar.fields.kindInternal : ar.fields.kindExternal}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {ar.fields.kindReadonly}
                    </span>
                  </div>
                </Field>
              </>
            )}

            {step === 1 && (
              <>
                <SectionTitle>{ar.onboarding.step2}</SectionTitle>
                <Field label={ar.fields.bio}>
                  <Input
                    value={p.bio ?? ''}
                    onChange={(e) => save({ bio: e.target.value })}
                    placeholder="نبذة مختصرة عن المخبر"
                  />
                </Field>
                <Field label={ar.fields.description}>
                  <Textarea
                    value={p.description ?? ''}
                    onChange={(e) => save({ description: e.target.value })}
                    placeholder="صف الخدمات التي يقدمها مخبرك"
                  />
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <SectionTitle>{ar.onboarding.step3}</SectionTitle>
                <Field label={ar.fields.address}>
                  <Input
                    value={p.address ?? ''}
                    onChange={(e) => save({ address: e.target.value })}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label={ar.fields.lat}>
                    <Input
                      inputMode="decimal"
                      value={p.location?.lat ?? ''}
                      onChange={(e) =>
                        save({
                          location: {
                            lat: Number(e.target.value) || 0,
                            lng: p.location?.lng ?? 0,
                          },
                        })
                      }
                    />
                  </Field>
                  <Field label={ar.fields.lng}>
                    <Input
                      inputMode="decimal"
                      value={p.location?.lng ?? ''}
                      onChange={(e) =>
                        save({
                          location: {
                            lat: p.location?.lat ?? 0,
                            lng: Number(e.target.value) || 0,
                          },
                        })
                      }
                    />
                  </Field>
                </div>
                <Field label={ar.fields.contactPerson} required>
                  <Input
                    value={p.contactPerson ?? ''}
                    onChange={(e) => save({ contactPerson: e.target.value })}
                  />
                </Field>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label={ar.fields.phone}>
                    <Input
                      dir="ltr"
                      value={p.phone ?? ''}
                      onChange={(e) => save({ phone: e.target.value })}
                    />
                  </Field>
                  <Field label={ar.fields.email}>
                    <Input
                      dir="ltr"
                      type="email"
                      value={p.email ?? ''}
                      onChange={(e) => save({ email: e.target.value })}
                    />
                  </Field>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <SectionTitle>{ar.onboarding.step4}</SectionTitle>
                <Field label={ar.fields.availableTests}>
                  <TestsEditor
                    value={p.availableTests ?? []}
                    onChange={(next) => save({ availableTests: next })}
                  />
                </Field>
                <Field label={ar.fields.workingHours}>
                  <Input
                    value={p.workingHours ?? ''}
                    onChange={(e) => save({ workingHours: e.target.value })}
                    placeholder="مثال: السبت – الخميس 8 ص – 6 م"
                  />
                </Field>
              </>
            )}

            {step === 4 && (
              <>
                <SectionTitle>{ar.onboarding.review}</SectionTitle>
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Review label={ar.fields.name} value={lab.name} />
                  <Review
                    label={ar.fields.kind}
                    value={lab.kind === 'internal' ? ar.fields.kindInternal : ar.fields.kindExternal}
                  />
                  <Review label={ar.fields.bio} value={p.bio} />
                  <Review label={ar.fields.contactPerson} value={p.contactPerson} />
                  <Review label={ar.fields.phone} value={p.phone} />
                  <Review label={ar.fields.email} value={p.email} />
                  <Review label={ar.fields.address} value={p.address} className="sm:col-span-2" />
                  <Review label={ar.fields.description} value={p.description} className="sm:col-span-2" />
                  <Review
                    label={ar.fields.availableTests}
                    value={p.availableTests?.join('، ')}
                    className="sm:col-span-2"
                  />
                  <Review label={ar.fields.workingHours} value={p.workingHours} className="sm:col-span-2" />
                </dl>
                <div className="flex items-center gap-2 rounded-xl bg-secondary-soft p-3 text-sm text-secondary-foreground">
                  <CircleCheck className="size-5 shrink-0" />
                  جاهز للإنهاء — يمكنك دائماً تعديل هذه المعلومات لاحقاً من ملف المخبر.
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Footer nav */}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="ghost" onClick={saveLater}>
            {ar.common.completeLater}
          </Button>
          <div className="flex gap-2">
            {step > 0 && (
              <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
                <ChevronRight className="size-4" />
                {ar.common.previous}
              </Button>
            )}
            {step < STEPS.length - 1 ? (
              <Button onClick={() => setStep((s) => s + 1)}>
                {ar.common.next}
                <ChevronLeft className="size-4" />
              </Button>
            ) : (
              <Button onClick={finish} variant="secondary">
                <Check className="size-4" />
                {ar.onboarding.finishCta}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-bold tracking-tight">{children}</h2>
}

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label}{' '}
        {required ? (
          <span className="text-destructive">*</span>
        ) : (
          <span className="text-xs font-normal text-muted-foreground">
            ({ar.common.optional})
          </span>
        )}
      </Label>
      {children}
    </div>
  )
}

function Review({
  label,
  value,
  className,
}: {
  label: string
  value?: string
  className?: string
}) {
  return (
    <div className={cn('rounded-lg bg-muted/60 p-3', className)}>
      <dt className="text-xs font-bold text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm">{value || '—'}</dd>
    </div>
  )
}
