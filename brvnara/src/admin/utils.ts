import { createContext, useContext } from 'react'

export const inputClass =
  'block w-full rounded-xl border border-brand-brown/15 bg-white px-3.5 py-2.5 text-sm text-brand-brown placeholder:text-brand-brown/35 outline-none transition focus:border-brand-brown/50 focus:ring-4 focus:ring-brand-brown/10'

/* ---------- Dugmad ---------- */

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand-brown text-brand-cream hover:bg-[#7c4e2f] shadow-[0_10px_24px_-14px_rgba(74,45,25,0.9)]',
  secondary: 'bg-white text-brand-brown ring-1 ring-brand-brown/15 hover:ring-brand-brown/35',
  ghost: 'text-brand-brown/75 hover:bg-brand-brown/[0.07] hover:text-brand-brown',
  danger: 'bg-[#b4472f] text-white hover:bg-[#9c3b26]',
}

/** Klase dugmeta — i za linkove koji izgledaju kao dugme */
export const buttonClass = (variant: ButtonVariant = 'primary') =>
  `inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-55 ${VARIANTS[variant]}`

/* ---------- Kratka obaveštenja (toast) ---------- */

export interface Toast {
  id: number
  text: string
  kind: 'ok' | 'error'
}

export const ToastContext = createContext<(text: string, kind?: Toast['kind']) => void>(() => {})
export const useToast = () => useContext(ToastContext)

/* ---------- Pomoćne funkcije ---------- */

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString('sr-RS', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** „Javor kuća" → „javor-kuca" */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

export function errorText(e: unknown) {
  if (e instanceof Error) return e.message
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: unknown }).message)
  return 'Nepoznata greška.'
}
