import { useState } from 'react'
import { Cloud, Info, FlaskConical } from 'lucide-react'
import { useLabStore } from '@/store/useLabStore'
import { ar } from '@/i18n/ar'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { LogoUploader } from '@/components/logo-uploader'
import { TestsEditor } from '@/components/tests-editor'
import { OnboardingBanner } from '@/components/onboarding-banner'

export function ProfileScreen() {
  const lab = useLabStore((s) => s.lab)
  const updateProfile = useLabStore((s) => s.updateProfile)
  const updateLab = useLabStore((s) => s.updateLab)
  const [saved, setSaved] = useState(false)
  const p = lab.profile ?? {}

  const flash = () => {
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1500)
  }
  const save = (patch: Parameters<typeof updateProfile>[0]) => {
    updateProfile(patch)
    flash()
  }

  return (
    <div>
      <PageHeader
        title={ar.profile.title}
        subtitle={ar.profile.subtitle}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={lab.profileStatus === 'completed' ? 'secondary' : 'warning'}>
              {lab.profileStatus === 'completed'
                ? ar.profile.statusCompleted
                : ar.profile.statusPending}
            </Badge>
            {saved && (
              <span className="flex items-center gap-1 text-xs font-bold text-secondary-foreground">
                <Cloud className="size-3.5" />
                {ar.common.saved}
              </span>
            )}
          </div>
        }
      />

      {lab.profileStatus === 'pendingLabCompletion' && (
        <div className="mb-4">
          <OnboardingBanner />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Identity */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FlaskConical className="size-5 text-primary" />
              {ar.onboarding.step1}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <LogoUploader name={lab.name} value={p.logoUrl} onChange={(url) => save({ logoUrl: url })} />
            <div className="space-y-1.5">
              <Label>{ar.fields.name}</Label>
              <Input value={lab.name} onChange={(e) => { updateLab({ name: e.target.value }); flash() }} />
            </div>
            <div className="space-y-1.5">
              <Label>{ar.fields.kind}</Label>
              <div className="flex items-center gap-2">
                <Badge variant="primarySoft">
                  {lab.kind === 'internal' ? ar.fields.kindInternal : ar.fields.kindExternal}
                </Badge>
                <span className="text-xs text-muted-foreground">{ar.fields.kindReadonly}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About + contact */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{ar.onboarding.step2}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>{ar.fields.bio}</Label>
                <Input value={p.bio ?? ''} onChange={(e) => save({ bio: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>{ar.fields.description}</Label>
                <Textarea
                  value={p.description ?? ''}
                  onChange={(e) => save({ description: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{ar.onboarding.step3}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>{ar.fields.address}</Label>
                <Input value={p.address ?? ''} onChange={(e) => save({ address: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>{ar.fields.lat}</Label>
                  <Input
                    inputMode="decimal"
                    value={p.location?.lat ?? ''}
                    onChange={(e) =>
                      save({ location: { lat: Number(e.target.value) || 0, lng: p.location?.lng ?? 0 } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>{ar.fields.lng}</Label>
                  <Input
                    inputMode="decimal"
                    value={p.location?.lng ?? ''}
                    onChange={(e) =>
                      save({ location: { lat: p.location?.lat ?? 0, lng: Number(e.target.value) || 0 } })
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>{ar.fields.contactPerson}</Label>
                <Input
                  value={p.contactPerson ?? ''}
                  onChange={(e) => save({ contactPerson: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>{ar.fields.phone}</Label>
                  <Input dir="ltr" value={p.phone ?? ''} onChange={(e) => save({ phone: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>{ar.fields.email}</Label>
                  <Input
                    dir="ltr"
                    type="email"
                    value={p.email ?? ''}
                    onChange={(e) => save({ email: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{ar.onboarding.step4}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>{ar.fields.availableTests}</Label>
                <TestsEditor
                  value={p.availableTests ?? []}
                  onChange={(next) => save({ availableTests: next })}
                />
                <div className="flex items-start gap-2 rounded-lg bg-primary-soft p-3 text-xs text-primary">
                  <Info className="mt-0.5 size-4 shrink-0" />
                  <span>{ar.profile.testsSyncNote}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>{ar.fields.workingHours}</Label>
                <Input
                  value={p.workingHours ?? ''}
                  onChange={(e) => save({ workingHours: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
