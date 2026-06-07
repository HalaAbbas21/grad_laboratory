import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useLabStore } from '@/store/useLabStore'
import { Toaster } from '@/components/ui/toaster'
import { AppShell } from '@/app/AppShell'
import { LoginScreen } from '@/screens/LoginScreen'
import { OnboardingScreen } from '@/screens/OnboardingScreen'
import { DashboardScreen } from '@/screens/DashboardScreen'
import { RequestsScreen } from '@/screens/RequestsScreen'
import { RequestDetailScreen } from '@/screens/RequestDetailScreen'
import { UploadResultScreen } from '@/screens/UploadResultScreen'
import { HistoryScreen } from '@/screens/HistoryScreen'
import { ProfileScreen } from '@/screens/ProfileScreen'
import { NotificationsScreen } from '@/screens/NotificationsScreen'
import { AccountScreen } from '@/screens/AccountScreen'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useLabStore((s) => s.isAuthenticated)
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return <>{children}</>
}

/**
 * Gate: a freshly-onboarding lab is routed into profile setup on first arrival.
 * It may choose "complete later" (deferOnboarding) to use the app meanwhile, with
 * a persistent reminder banner until the profile is completed.
 */
function OnboardingGate({ children }: { children: React.ReactNode }) {
  const profileStatus = useLabStore((s) => s.lab.profileStatus)
  const deferred = useLabStore((s) => s.onboardingDeferred)
  if (profileStatus === 'pendingLabCompletion' && !deferred) {
    return <Navigate to="/onboarding" replace />
  }
  return <>{children}</>
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route
          path="/onboarding"
          element={
            <RequireAuth>
              <OnboardingScreen />
            </RequireAuth>
          }
        />
        <Route
          element={
            <RequireAuth>
              <OnboardingGate>
                <AppShell />
              </OnboardingGate>
            </RequireAuth>
          }
        >
          <Route path="/" element={<DashboardScreen />} />
          <Route path="/requests" element={<RequestsScreen />} />
          <Route path="/requests/:id" element={<RequestDetailScreen />} />
          <Route path="/requests/:id/upload" element={<UploadResultScreen />} />
          <Route path="/history" element={<HistoryScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/notifications" element={<NotificationsScreen />} />
          <Route path="/account" element={<AccountScreen />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  )
}
