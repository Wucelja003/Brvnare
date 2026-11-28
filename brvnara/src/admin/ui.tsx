import { useCallback, useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, Loader2, TriangleAlert, X } from 'lucide-react'
import { ToastContext, buttonClass, inputClass, type ButtonVariant, type Toast } from './utils'

/* ---------- Dugmad i polja ---------- */

export function Button({
  variant = 'primary',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  loading?: boolean
  icon?: ReactNode
}) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`${buttonClass(variant)} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  )
}

export function Field({
  label,
  hint,
  children,
  className = '',
}: {
  label: string
  hint?: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-[0.12em] text-brand-brown/60">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-brand-brown/50">{hint}</span>}
    </label>
  )
}

/** Lista teksta — jedna stavka po redu */
export function LinesInput({
  value,
  onChange,
  rows = 4,
  placeholder,
}: {
  value: string[]
  onChange: (v: string[]) => void
  rows?: number
  placeholder?: string
}) {
  const [text, setText] = useState(value.join('\n'))
  // Kada spolja stigne nova vrednost (npr. drugi paket), osveži tekst
  const joined = value.join('\n')
  const [last, setLast] = useState(joined)
  if (joined !== last) {
    setLast(joined)
    setText(joined)
  }
  return (
    <textarea
      rows={rows}
      value={text}
      placeholder={placeholder}
      onChange={(e) => {
        setText(e.target.value)
        const next = e.target.value
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
        setLast(next.join('\n'))
        onChange(next)
      }}
      className={`${inputClass} resize-y leading-relaxed`}
    />
  )
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex cursor-pointer items-center gap-3 text-sm font-semibold text-brand-brown"
    >
      <span
        className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${
          checked ? 'bg-brand-brown' : 'bg-brand-brown/20'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200 ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </span>
      {label}
    </button>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[20px] border border-brand-brown/10 bg-white shadow-[0_18px_40px_-34px_rgba(53,40,25,0.6)] ${className}`}>
      {children}
    </div>
  )
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-brand-brown/60">
      <Loader2 className="h-5 w-5 animate-spin" />
      {label}
    </div>
  )
}

export function PageHeader({
  title,
  text,
  actions,
}: {
  title: string
  text?: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-brand-green">{title}</h1>
        {text && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-brand-brown/65">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#b4472f]/25 bg-[#b4472f]/[0.06] p-4 text-sm text-[#8a3320]">
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">
        <p className="font-semibold">Došlo je do greške</p>
        <p className="mt-0.5 opacity-85">{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="h-8 px-3 text-xs">
          Pokušaj ponovo
        </Button>
      )}
    </div>
  )
}

/* ---------- Potvrda (npr. brisanje) ---------- */

export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel = 'Obriši',
  loading,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  text: string
  confirmLabel?: string
  loading?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-center bg-[#2a1a0f]/45 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[22px] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#b4472f]/10 text-[#b4472f]">
                <TriangleAlert className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-brand-brown">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-brand-brown/70">{text}</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="secondary" onClick={onClose} disabled={loading}>
                Otkaži
              </Button>
              <Button variant="danger" onClick={onConfirm} loading={loading}>
                {confirmLabel}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- Kratka obaveštenja (toast) ---------- */


export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback((text: string, kind: Toast['kind'] = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, text, kind }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6000 : 3200)
  }, [])

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 24 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl ${
                t.kind === 'ok' ? 'bg-brand-brown text-brand-cream' : 'bg-[#b4472f] text-white'
              }`}
            >
              {t.kind === 'ok' ? (
                <CheckCircle2 className="mt-px h-4 w-4 shrink-0" />
              ) : (
                <TriangleAlert className="mt-px h-4 w-4 shrink-0" />
              )}
              <span className="flex-1">{t.text}</span>
              <button
                type="button"
                aria-label="Zatvori"
                onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}
                className="cursor-pointer opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

