import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Pointer, RotateCcw } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageContext'
import { ease } from './scene'

const DOTS = ['#c98b5a', '#dcc196', '#8c9a78']

/** Prozor aplikacije: tačkice, naslov (ili uputstvo šta da se proba) i „Ponovi" */
export function Window({
  title,
  hint,
  onReplay,
  children,
}: {
  title: string
  /** kada postoji, umesto naslova stoji kratko uputstvo */
  hint?: string | null
  onReplay: () => void
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[18px] bg-[#fffaf1] shadow-[inset_0_0_0_1px_rgba(107,66,38,0.12),0_30px_60px_-34px_rgba(53,40,25,0.55)] sm:rounded-[20px]">
      <div className="relative flex h-9 shrink-0 items-center border-b border-brand-brown/10 px-3">
        <div className="flex gap-1.5" aria-hidden="true">
          {DOTS.map((c) => (
            <span key={c} className="h-2 w-2 rounded-full" style={{ backgroundColor: c }} />
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-14 flex justify-center sm:inset-x-24">
          <AnimatePresence mode="wait" initial={false}>
            {hint ? (
              <motion.span
                key="hint"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease }}
                className="flex min-w-0 items-center gap-1.5 rounded-full bg-brand-brown py-1 pl-1.5 pr-2.5 text-[11px] font-semibold text-brand-cream shadow-[0_8px_20px_-10px_rgba(74,45,25,0.9)]"
              >
                <motion.span
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                  className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-cream/20"
                >
                  <Pointer className="h-2.5 w-2.5" strokeWidth={2.4} />
                </motion.span>
                <span className="truncate">{hint}</span>
              </motion.span>
            ) : (
              <motion.span
                key="title"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease }}
                className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-brown/55"
              >
                {title}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={onReplay}
          aria-label={t('process.v.replay')}
          className="ml-auto flex h-6 cursor-pointer items-center gap-1 rounded-full px-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-brown/55 transition-colors hover:bg-brand-brown/10 hover:text-brand-brown sm:px-2"
        >
          <RotateCcw className="h-3 w-3" strokeWidth={2.4} />
          <span className="hidden sm:inline">{t('process.v.replay')}</span>
        </button>
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  )
}

/** Oznaka „gotovo" koja iskoči kada se scena završi */
export function Badge({
  show,
  children,
  className = '',
}: {
  show: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.96 }}
          transition={{ duration: 0.5, ease }}
          className={`pointer-events-none absolute z-20 flex items-center gap-2 whitespace-nowrap rounded-full bg-brand-brown py-1.5 pl-1.5 pr-3.5 text-[11px] font-bold text-brand-cream shadow-[0_16px_36px_-14px_rgba(74,45,25,0.9)] max-[359px]:gap-1 max-[359px]:pr-2.5 max-[359px]:text-[9px] ${className}`}
        >
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-cream text-brand-brown max-[359px]:h-4 max-[359px]:w-4">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
