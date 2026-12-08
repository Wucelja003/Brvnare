import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/LanguageContext'

/** Zajednički stil polja forme */
export const fieldClass =
  'w-full rounded-2xl border border-brand-brown/20 bg-white/55 px-4 py-3.5 text-[15px] text-brand-brown placeholder:text-brand-brown/40 outline-none transition duration-200 focus:border-brand-brown focus:bg-white/80 focus:ring-4 focus:ring-brand-brown/10'

export const fieldErrorClass = 'border-[#b4472f]! bg-[#b4472f]/[0.04]! focus:ring-[#b4472f]/15!'

export function StepHeading({
  step,
  title,
  text,
}: {
  step: number
  title: string
  text?: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div>
      <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">
        {t('config.stepOf', { n: step, total: 5 })}
      </span>
      <h2 className="mt-3 text-3xl leading-tight tracking-tight text-brand-green sm:text-4xl">
        {title}
      </h2>
      {text && <p className="mt-3 max-w-2xl leading-relaxed text-brand-brown/75">{text}</p>}
    </div>
  )
}

export function FieldLabel({
  htmlFor,
  children,
  optional,
}: {
  htmlFor?: string
  children: ReactNode
  optional?: boolean
}) {
  const { t } = useI18n()
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 flex items-baseline justify-between text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown/70"
    >
      {children}
      {optional && (
        <span className="text-[10px] font-semibold normal-case tracking-normal text-brand-brown/45">
          {t('config.optional')}
        </span>
      )}
    </label>
  )
}

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const IconCheck = ({ className = 'h-3 w-3' }) => (
  <svg {...base} strokeWidth={2.8} className={className}>
    <path d="M4 12l5 5L20 6" />
  </svg>
)
export const IconArrow = ({ className = 'h-4 w-4' }) => (
  <svg {...base} strokeWidth={2.2} className={className}>
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
)
export const IconBack = ({ className = 'h-4 w-4' }) => (
  <svg {...base} strokeWidth={2.2} className={className}>
    <path d="M19 12H6M11 6l-6 6 6 6" />
  </svg>
)
export const IconClose = ({ className = 'h-5 w-5' }) => (
  <svg {...base} strokeWidth={2} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)
export const IconUpload = ({ className = 'h-6 w-6' }) => (
  <svg {...base} strokeWidth={1.7} className={className}>
    <path d="M12 15V4M7 9l5-5 5 5" />
    <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
  </svg>
)
export const IconDoc = ({ className = 'h-5 w-5' }) => (
  <svg {...base} strokeWidth={1.7} className={className}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
)
export const IconPin = ({ className = 'h-5 w-5' }) => (
  <svg {...base} strokeWidth={1.7} className={className}>
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
)
export const IconHouse = ({ className = 'h-5 w-5' }) => (
  <svg {...base} strokeWidth={1.7} className={className}>
    <path d="M3 11 12 4l9 7" />
    <path d="M5 10v10h14V10" />
    <path d="M10 20v-5h4v5" />
  </svg>
)
export const IconPencil = ({ className = 'h-5 w-5' }) => (
  <svg {...base} strokeWidth={1.7} className={className}>
    <path d="M4 20h4L19 9l-4-4L4 16z" />
    <path d="m13.5 6.5 4 4" />
  </svg>
)
export const IconPlan = ({ className = 'h-6 w-6' }) => (
  <svg {...base} strokeWidth={1.6} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="1.5" />
    <path d="M3 12h7v9M10 12V3M14 3v7h7M14 15h7" />
  </svg>
)
