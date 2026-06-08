// Componentes de UI reutilizáveis (mobile-first, tema rosa).

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40'
  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-[13px] px-4 py-2',
    lg: 'text-sm px-5 py-3',
  }
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-hover shadow-sm',
    soft: 'bg-primary-light text-primary-dark hover:bg-[#f8d4e3]',
    outline:
      'border border-primary/30 text-primary-dark hover:bg-primary-light',
    ghost: 'text-ink/70 hover:bg-black/5',
    danger: 'bg-red-500 text-white hover:bg-red-600',
  }
  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`bg-white rounded-[14px] border border-primary/10 shadow-[0_1px_2px_rgba(233,30,140,0.04)] ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function Field({ label, children, hint }) {
  return (
    <label className="block">
      {label && (
        <span className="block text-sm font-medium text-ink/70 mb-1.5">
          {label}
        </span>
      )}
      {children}
      {hint && <span className="block text-xs text-ink/40 mt-1">{hint}</span>}
    </label>
  )
}

const inputClass =
  'w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-ink/30'

export function Input({ className = '', ...props }) {
  return <input className={`${inputClass} ${className}`} {...props} />
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      rows={3}
      className={`${inputClass} resize-y ${className}`}
      {...props}
    />
  )
}

export function Select({ className = '', children, ...props }) {
  return (
    <select className={`${inputClass} ${className}`} {...props}>
      {children}
    </select>
  )
}

export function Badge({ children, color = 'gray' }) {
  const colors = {
    gray: 'bg-black/5 text-ink/60',
    pink: 'bg-primary-light text-primary',
    blue: 'bg-sky-100 text-sky-700',
    green: 'bg-emerald-100 text-emerald-700',
    yellow: 'bg-amber-100 text-amber-700',
    red: 'bg-red-100 text-red-600',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${colors[color]}`}
    >
      {children}
    </span>
  )
}

const STATUS_STYLES = {
  confirmado: { label: 'Confirmado', cls: 'bg-[#e8f5e9] text-[#2e7d32]' },
  agendado: { label: 'Agendado', cls: 'bg-[#e3f2fd] text-[#1565c0]' },
  concluido: { label: 'Concluído', cls: 'bg-[#f5f5f5] text-[#666]' },
  cancelado: { label: 'Cancelado', cls: 'bg-[#ffebee] text-[#c62828]' },
}

export function StatusBadge({ status, onClick }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.agendado
  const Tag = onClick ? 'button' : 'span'
  return (
    <Tag
      onClick={onClick}
      className={`inline-flex items-center rounded-full px-2 py-[3px] text-[10px] font-medium ${s.cls} ${onClick ? 'transition hover:opacity-80' : ''}`}
    >
      {s.label}
    </Tag>
  )
}

export function Spinner({ className = '' }) {
  return (
    <div
      className={`h-6 w-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary ${className}`}
    />
  )
}

export function EmptyState({ title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 text-4xl">✨</div>
      <p className="font-display text-lg text-ink">{title}</p>
      {subtitle && <p className="mt-1 text-sm text-ink/50">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-xl animate-fadeup max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-black/5 px-5 py-4 sticky top-0 bg-white rounded-t-3xl">
          <h3 className="font-display text-lg text-ink">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-ink/40 hover:bg-black/5"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 border-t border-black/5 px-5 py-4 sticky bottom-0 bg-white">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export function StatCard({ label, value, hint, icon, highlight, alert }) {
  if (highlight) {
    return (
      <div className="rounded-[14px] bg-primary p-4 text-white shadow-[0_4px_14px_rgba(233,30,140,0.3)]">
        <div className="flex items-start justify-between">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/20 text-lg">
            {icon}
          </span>
        </div>
        <p className="mt-3 text-[11px] font-medium uppercase tracking-wide text-white/70">
          {label}
        </p>
        <p className="mt-0.5 text-[22px] font-medium leading-tight">{value}</p>
        {hint && <p className="text-xs text-white/70">{hint}</p>}
      </div>
    )
  }
  return (
    <Card className="p-4">
      <span
        className={`grid h-9 w-9 place-items-center rounded-xl text-lg ${
          alert ? 'bg-orange-100 text-warn' : 'bg-primary-light text-primary'
        }`}
      >
        {icon}
      </span>
      <p className="mt-3 text-[11px] font-medium uppercase tracking-wide text-ink/40">
        {label}
      </p>
      <p
        className={`mt-0.5 text-[22px] font-medium leading-tight ${alert ? 'text-warn' : 'text-ink'}`}
      >
        {value}
      </p>
      {hint && <p className="text-xs text-ink/50">{hint}</p>}
    </Card>
  )
}
