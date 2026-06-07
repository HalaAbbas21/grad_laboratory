import { create } from 'zustand'
import type {
  Laboratory,
  LabTestRequest,
  LabResult,
  Notification,
  PatientLabRef,
  RequesterInfo,
} from '@/types/schema'
import {
  seedLaboratory,
  seedRequests,
  seedResults,
  seedNotifications,
  patientRefs,
  requesters,
} from '@/mock/data'
import { makeId } from '@/lib/utils'

interface LabState {
  // auth
  isAuthenticated: boolean
  lab: Laboratory
  password: string
  // set when the lab chooses "complete later" — lets a pending lab use the app
  // (with a persistent banner) instead of being hard-gated into onboarding.
  onboardingDeferred: boolean

  // data
  requests: LabTestRequest[]
  results: LabResult[]
  notifications: Notification[]
  patientRefs: PatientLabRef[]
  requesters: RequesterInfo[]

  // auth actions
  login: () => void
  logout: () => void
  changePassword: (next: string) => void
  deferOnboarding: () => void

  // lab profile
  updateProfile: (patch: Partial<NonNullable<Laboratory['profile']>>) => void
  updateLab: (patch: Partial<Laboratory>) => void
  completeOnboarding: () => void

  // request workflow
  acceptRequest: (id: string) => void
  rejectRequest: (id: string, reason: string) => void
  uploadResult: (input: {
    requestId: string
    fileName: string
    summary?: string
  }) => LabResult | null
  undoResult: (resultId: string) => void

  // notifications
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  pushNotification: (n: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void

  // helpers
  getRequest: (id: string) => LabTestRequest | undefined
  getResultsForRequest: (id: string) => LabResult[]
  getPatientRef: (fileNo: string) => PatientLabRef | undefined
  getRequester: (id: string) => RequesterInfo | undefined
}

export const useLabStore = create<LabState>((set, get) => ({
  isAuthenticated: false,
  lab: seedLaboratory,
  password: 'Basma@2024', // admin-provided initial password (mock)
  onboardingDeferred: false,

  requests: seedRequests,
  results: seedResults,
  notifications: seedNotifications,
  patientRefs,
  requesters,

  login: () => set({ isAuthenticated: true }),
  logout: () => set({ isAuthenticated: false, onboardingDeferred: false }),
  changePassword: (next) => set({ password: next }),
  deferOnboarding: () => set({ onboardingDeferred: true }),

  updateProfile: (patch) =>
    set((s) => ({
      lab: {
        ...s.lab,
        profile: { ...s.lab.profile, ...patch },
        lastActivity: new Date().toISOString(),
      },
    })),

  updateLab: (patch) => set((s) => ({ lab: { ...s.lab, ...patch } })),

  completeOnboarding: () =>
    set((s) => ({ lab: { ...s.lab, profileStatus: 'completed' } })),

  acceptRequest: (id) =>
    set((s) => ({
      requests: s.requests.map((r) =>
        r.id === id && r.status === 'pending' ? { ...r, status: 'accepted' } : r,
      ),
    })),

  rejectRequest: (id, reason) => {
    const req = get().getRequest(id)
    set((s) => ({
      requests: s.requests.map((r) =>
        r.id === id && r.status === 'pending'
          ? { ...r, status: 'rejected', rejectionReason: reason }
          : r,
      ),
    }))
    // Notify the requesting doctor (mock).
    if (req) {
      get().pushNotification({
        userId: req.requestedBy,
        type: 'alert',
        message: `تم رفض الطلب ${req.id} (${req.patientFileNo}). السبب: ${reason}`,
        relatedRequestId: req.id,
        relatedPatientFileNo: req.patientFileNo,
      })
    }
  },

  uploadResult: ({ requestId, fileName, summary }) => {
    const req = get().getRequest(requestId)
    if (!req || req.status === 'rejected' || req.status === 'pending') return null

    const existing = get().getResultsForRequest(requestId)
    const version = existing.length + 1
    const result: LabResult = {
      id: makeId('RES'),
      requestId,
      patientFileNo: req.patientFileNo,
      laboratoryId: get().lab.id,
      testType: req.testTypes[0] ?? '',
      resultFilePath: `/mock/results/${requestId}-v${version}-${fileName}`,
      resultDate: new Date().toISOString(),
      version,
      isRead: false,
      summary,
    }

    set((s) => ({
      results: [result, ...s.results],
      requests: s.requests.map((r) =>
        r.id === requestId ? { ...r, status: 'results-available' } : r,
      ),
    }))

    // Notify the requesting doctor (and admin) (mock).
    get().pushNotification({
      userId: req.requestedBy,
      type: 'info',
      message: `تم رفع نتيجة الطلب ${req.id} (${req.patientFileNo})${
        version > 1 ? ` — نسخة ${version} (تصحيح)` : ''
      }.`,
      relatedRequestId: req.id,
      relatedPatientFileNo: req.patientFileNo,
    })
    if (req.requestedBy !== 'admin-001') {
      get().pushNotification({
        userId: 'admin-001',
        type: 'info',
        message: `تم رفع نتيجة للطلب ${req.id} (${req.patientFileNo}).`,
        relatedRequestId: req.id,
        relatedPatientFileNo: req.patientFileNo,
      })
    }

    return result
  },

  // Undo a just-uploaded result: remove it and, if it was the only one, revert status.
  undoResult: (resultId) =>
    set((s) => {
      const target = s.results.find((r) => r.id === resultId)
      if (!target) return {}
      const remaining = s.results.filter((r) => r.id !== resultId)
      const stillHasResult = remaining.some((r) => r.requestId === target.requestId)
      return {
        results: remaining,
        requests: stillHasResult
          ? s.requests
          : s.requests.map((r) =>
              r.id === target.requestId ? { ...r, status: 'accepted' } : r,
            ),
      }
    }),

  markNotificationRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n,
      ),
    })),

  markAllNotificationsRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
    })),

  pushNotification: (n) =>
    set((s) => ({
      notifications: [
        {
          ...n,
          id: makeId('NTF'),
          timestamp: new Date().toISOString(),
          isRead: false,
        },
        ...s.notifications,
      ],
    })),

  getRequest: (id) => get().requests.find((r) => r.id === id),
  getResultsForRequest: (id) =>
    get()
      .results.filter((r) => r.requestId === id)
      .sort((a, b) => b.version - a.version),
  getPatientRef: (fileNo) => get().patientRefs.find((p) => p.fileNoBasma === fileNo),
  getRequester: (id) => get().requesters.find((r) => r.id === id),
}))
