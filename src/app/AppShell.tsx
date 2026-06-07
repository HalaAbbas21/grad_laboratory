import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Inbox,
  History,
  FlaskConical,
  Bell,
  UserCog,
  Search,
  LogOut,
  Menu,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ar } from '@/i18n/ar'
import { useLabStore } from '@/store/useLabStore'
import { Avatar } from '@/components/ui/misc'
import { Button } from '@/components/ui/button'
import { CommandSearch } from '@/components/command-search'

const NAV = [
  { to: '/', label: ar.nav.dashboard, icon: LayoutDashboard, end: true },
  { to: '/requests', label: ar.nav.requests, icon: Inbox, end: false },
  { to: '/history', label: ar.nav.history, icon: History, end: false },
  { to: '/profile', label: ar.nav.profile, icon: FlaskConical, end: false },
  { to: '/notifications', label: ar.nav.notifications, icon: Bell, end: false },
  { to: '/account', label: ar.nav.account, icon: UserCog, end: false },
]

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const unread = useLabStore(
    (s) => s.notifications.filter((n) => !n.isRead && n.userId === s.lab.id).length,
  )
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors',
              isActive
                ? 'bg-primary-soft text-primary'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )
          }
        >
          <Icon className="size-5 shrink-0" />
          <span className="flex-1">{label}</span>
          {to === '/notifications' && unread > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-destructive text-[11px] font-bold text-destructive-foreground">
              {unread}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

function Brand() {
  const lab = useLabStore((s) => s.lab)
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow">
        <FlaskConical className="size-5" />
      </div>
      <div className="leading-tight">
        <p className="font-display text-sm font-bold text-foreground">{lab.name}</p>
        <p className="text-xs text-muted-foreground">{ar.brand.tagline}</p>
      </div>
    </div>
  )
}

export function AppShell() {
  const navigate = useNavigate()
  const [mobileNav, setMobileNav] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const lab = useLabStore((s) => s.lab)
  const logout = useLabStore((s) => s.logout)
  const unread = useLabStore(
    (s) => s.notifications.filter((n) => !n.isRead && n.userId === s.lab.id).length,
  )

  return (
    <div className="min-h-screen">
      {/* ---- Desktop sidebar ---- */}
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col border-e bg-card/80 p-4 backdrop-blur lg:flex">
        <div className="px-2 py-3">
          <Brand />
        </div>
        <div className="mt-4 flex-1">
          <NavItems />
        </div>
        <Button
          variant="ghost"
          className="justify-start text-muted-foreground"
          onClick={() => {
            logout()
            navigate('/login')
          }}
        >
          <LogOut className="size-5" />
          {ar.common.logout}
        </Button>
      </aside>

      {/* ---- Main column ---- */}
      <div className="lg:ps-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b bg-card/80 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="القائمة"
              onClick={() => setMobileNav(true)}
            >
              <Menu />
            </Button>

            <div className="lg:hidden">
              <div className="flex size-9 items-center justify-center rounded-xl bg-brand-gradient text-white">
                <FlaskConical className="size-5" />
              </div>
            </div>

            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-input bg-background/60 px-3 text-sm text-muted-foreground transition-colors hover:border-ring"
            >
              <Search className="size-4" />
              <span className="truncate">{ar.common.searchPlaceholder}</span>
            </button>

            <Button
              variant="ghost"
              size="icon"
              aria-label={ar.nav.notifications}
              className="relative"
              onClick={() => navigate('/notifications')}
            >
              <Bell />
              {unread > 0 && (
                <span className="absolute end-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                  {unread}
                </span>
              )}
            </Button>

            <button
              onClick={() => navigate('/profile')}
              aria-label={ar.nav.profile}
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Avatar name={lab.name} src={lab.profile?.logoUrl} className="size-9" />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 lg:pb-10">
          <Outlet />
        </main>
      </div>

      {/* ---- Mobile bottom tab bar ---- */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {NAV.slice(0, 5).map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground',
                )
              }
            >
              <Icon className="size-5" />
              <span className="truncate">{label}</span>
              {to === '/notifications' && unread > 0 && (
                <span className="absolute end-5 top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                  {unread}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* ---- Mobile nav drawer ---- */}
      {mobileNav && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            onClick={() => setMobileNav(false)}
          />
          <div className="absolute inset-y-0 start-0 w-72 max-w-[85vw] animate-fade-in bg-card p-4 shadow-xl">
            <div className="px-2 py-3">
              <Brand />
            </div>
            <div className="mt-4">
              <NavItems onNavigate={() => setMobileNav(false)} />
            </div>
            <Button
              variant="ghost"
              className="mt-4 w-full justify-start text-muted-foreground"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              <LogOut className="size-5" />
              {ar.common.logout}
            </Button>
          </div>
        </div>
      )}

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
