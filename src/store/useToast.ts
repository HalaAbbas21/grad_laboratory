import { create } from 'zustand'
import { makeId } from '@/lib/utils'

export type ToastVariant = 'success' | 'error' | 'info' | 'celebrate'

export interface Toast {
  id: string
  title: string
  description?: string
  variant: ToastVariant
  action?: { label: string; onClick: () => void }
  duration: number
}

interface ToastState {
  toasts: Toast[]
  show: (t: Omit<Toast, 'id' | 'duration'> & { duration?: number }) => void
  dismiss: (id: string) => void
}

export const useToast = create<ToastState>((set) => ({
  toasts: [],
  show: (t) =>
    set((s) => ({
      toasts: [
        ...s.toasts,
        { ...t, id: makeId('TST'), duration: t.duration ?? 4500 },
      ],
    })),
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}))

// Convenience helpers
export const toast = {
  success: (title: string, description?: string) =>
    useToast.getState().show({ title, description, variant: 'success' }),
  error: (title: string, description?: string) =>
    useToast.getState().show({ title, description, variant: 'error' }),
  info: (title: string, description?: string) =>
    useToast.getState().show({ title, description, variant: 'info' }),
  celebrate: (title: string, description?: string) =>
    useToast.getState().show({ title, description, variant: 'celebrate' }),
  withAction: (
    title: string,
    action: { label: string; onClick: () => void },
    variant: ToastVariant = 'success',
    description?: string,
  ) => useToast.getState().show({ title, description, variant, action, duration: 7000 }),
}
