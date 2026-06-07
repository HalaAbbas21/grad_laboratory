import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound, LogOut, User2, Lock } from 'lucide-react'
import { useLabStore } from '@/store/useLabStore'
import { ar } from '@/i18n/ar'
import { toast } from '@/store/useToast'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function AccountScreen() {
  const navigate = useNavigate()
  const lab = useLabStore((s) => s.lab)
  const password = useLabStore((s) => s.password)
  const changePassword = useLabStore((s) => s.changePassword)
  const logout = useLabStore((s) => s.logout)

  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (current !== password) {
      setError(ar.login.invalid)
      return
    }
    if (next.length < 8) {
      setError(ar.account.passwordTooShort)
      return
    }
    if (next !== confirm) {
      setError(ar.account.passwordMismatch)
      return
    }
    changePassword(next)
    setCurrent('')
    setNext('')
    setConfirm('')
    toast.success(ar.account.passwordChanged)
  }

  return (
    <div>
      <PageHeader title={ar.account.title} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Account info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User2 className="size-5 text-primary" />
              {ar.account.info}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Row label={ar.account.username}>
              <span dir="ltr" className="font-mono text-sm">{lab.accountUsername}</span>
            </Row>
            <Row label={ar.fields.name}>{lab.name}</Row>
            <Row label={ar.account.labKind}>
              <Badge variant="primarySoft">
                {lab.kind === 'internal' ? ar.fields.kindInternal : ar.fields.kindExternal}
              </Badge>
            </Row>
            <Button
              variant="outline"
              className="mt-2 w-full"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              <LogOut className="size-4" />
              {ar.common.logout}
            </Button>
          </CardContent>
        </Card>

        {/* Change password */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="size-5 text-accent" />
              {ar.account.changePassword}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <Pwd
                id="current"
                label={ar.account.currentPassword}
                value={current}
                onChange={setCurrent}
              />
              <Pwd id="new" label={ar.account.newPassword} value={next} onChange={setNext} />
              <Pwd
                id="confirm"
                label={ar.account.confirmPassword}
                value={confirm}
                onChange={setConfirm}
              />
              {error && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-bold text-destructive">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full">
                {ar.account.changePassword}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2.5">
      <span className="text-xs font-bold text-muted-foreground">{label}</span>
      <span className="text-sm font-bold">{children}</span>
    </div>
  )
}

function Pwd({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Lock className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
        <Input
          id={id}
          type="password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="ps-9"
          placeholder="••••••••"
        />
      </div>
    </div>
  )
}
