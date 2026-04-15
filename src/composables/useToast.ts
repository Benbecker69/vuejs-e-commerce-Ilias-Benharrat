import { reactive } from 'vue'

export type ToastKind = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: number
  kind: ToastKind
  title: string
  message?: string
}

const toasts = reactive<Toast[]>([])
let nextId = 1

function push(kind: ToastKind, title: string, message?: string) {
  const id = nextId++
  toasts.push({ id, kind, title, message })
  setTimeout(() => dismiss(id), kind === 'error' ? 6000 : 3500)
  return id
}

function dismiss(id: number) {
  const idx = toasts.findIndex((t) => t.id === id)
  if (idx !== -1) toasts.splice(idx, 1)
}

export function useToast() {
  return {
    toasts,
    success: (title: string, message?: string) => push('success', title, message),
    error: (title: string, message?: string) => push('error', title, message),
    info: (title: string, message?: string) => push('info', title, message),
    warning: (title: string, message?: string) => push('warning', title, message),
    dismiss,
  }
}
