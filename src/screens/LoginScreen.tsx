import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FlaskConical, Lock, ShieldCheck, Info } from 'lucide-react'
import { useLabStore } from '@/store/useLabStore'
import { ar } from '@/i18n/ar'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'

const MAX_ATTEMPTS = 5

export function LoginScreen() {
  const navigate = useNavigate()
  const lab = useLabStore((s) => s.lab)
  const password = useLabStore((s) => s.password)
  const login = useLabStore((s) => s.login)

  const [username, setUsername] = useState(lab.accountUsername)
  const [pwd, setPwd] = useState('')
  const [mfa, setMfa] = useState('')
  const [error, setError] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [busy, setBusy] = useState(false)

  const locked = attempts >= MAX_ATTEMPTS

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (locked) return
    setBusy(true)
    setError('')
    setTimeout(() => {
      const ok = username.trim() === lab.accountUsername && pwd === password
      if (ok) {
        login()
        navigate(lab.profileStatus === 'pendingLabCompletion' ? '/onboarding' : '/')
      } else {
        const next = attempts + 1
        setAttempts(next)
        setError(next >= MAX_ATTEMPTS ? ar.login.locked : ar.login.invalid)
      }
      setBusy(false)
    }, 600)
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex size-16 items-center justify-center rounded-3xl bg-brand-gradient text-white shadow-lg">
            <FlaskConical className="size-8" />
          </div>
          <h1 className="font-display text-3xl font-bold">{ar.brand.app}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {ar.brand.org} · {ar.brand.tagline}
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-bold">{ar.login.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{ar.login.subtitle}</p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="username">{ar.login.username}</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  disabled={locked}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">{ar.login.password}</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    value={pwd}
                    onChange={(e) => setPwd(e.target.value)}
                    autoComplete="current-password"
                    className="ps-9"
                    disabled={locked}
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="mfa">{ar.login.mfaLabel}</Label>
                <div className="relative">
                  <ShieldCheck className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
                  <Input
                    id="mfa"
                    inputMode="numeric"
                    value={mfa}
                    onChange={(e) => setMfa(e.target.value)}
                    className="ps-9"
                    placeholder="------"
                    disabled={locked}
                  />
                </div>
                <p className="text-xs text-muted-foreground">{ar.login.mfaHint}</p>
              </div>

              {error && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-bold text-destructive">
                  {error}
                </p>
              )}
              {!locked && attempts > 0 && (
                <p className="text-xs text-warning-foreground">
                  {ar.login.attemptsLeft(MAX_ATTEMPTS - attempts)}
                </p>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={busy || locked}>
                {busy ? ar.common.loading : ar.login.submit}
              </Button>
            </form>

            <div className="mt-5 flex items-start gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" />
              <span>{ar.login.adminNote}</span>
            </div>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              للتجربة: <span dir="ltr" className="font-mono">{lab.accountUsername}</span> /{' '}
              <span dir="ltr" className="font-mono">{password}</span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
