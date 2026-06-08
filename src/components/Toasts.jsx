import { useNotify } from '../store/notify'

export default function Toasts() {
  const { toasts, dismiss } = useNotify()
  const styles = {
    info: 'bg-white text-ink border-black/10',
    success: 'bg-emerald-600 text-white border-emerald-700',
    error: 'bg-red-600 text-white border-red-700',
  }
  return (
    <div className="fixed bottom-20 sm:bottom-6 right-4 z-[60] flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={`cursor-pointer rounded-xl border px-4 py-3 text-sm shadow-lg animate-fadeup max-w-xs ${styles[t.type]}`}
        >
          {t.message}
        </div>
      ))}
    </div>
  )
}
