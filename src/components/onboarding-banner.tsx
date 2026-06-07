import { useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { ar } from '@/i18n/ar'
import { Button } from '@/components/ui/button'

export function OnboardingBanner() {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-warning/40 bg-warning/15 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0 text-warning-foreground" />
        <div>
          <p className="font-bold text-warning-foreground">{ar.onboarding.bannerTitle}</p>
          <p className="text-sm text-warning-foreground/80">{ar.onboarding.bannerBody}</p>
        </div>
      </div>
      <Button
        variant="highlight"
        className="shrink-0"
        onClick={() => navigate('/onboarding')}
      >
        {ar.onboarding.bannerCta}
        <ArrowLeft className="size-4" />
      </Button>
    </div>
  )
}
