import { create } from 'zustand'

// Notificações in-app (toasts).
export const useNotify = create((set, get) => ({
  toasts: [],
  push(message, type = 'info') {
    const id = Math.random().toString(36).slice(2)
    set({ toasts: [...get().toasts, { id, message, type }] })
    setTimeout(() => get().dismiss(id), 4000)
  },
  success(msg) {
    get().push(msg, 'success')
  },
  error(msg) {
    get().push(msg, 'error')
  },
  dismiss(id) {
    set({ toasts: get().toasts.filter((t) => t.id !== id) })
  },
}))
