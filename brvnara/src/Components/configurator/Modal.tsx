import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLenis } from 'lenis/react'
import { softEase } from '../../lib/motion'
import { IconClose } from './ui'
import { useI18n } from '../../i18n/LanguageContext'

/** Modal preko cele strane (na telefonu izlazi odozdo) */
export default function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title: string
  eyebrow?: string
  children: ReactNode
  footer?: ReactNode
}) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const lenis = useLenis()

  useEffect(() => {
    if (!open) return
    lenis?.stop()
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, lenis, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <button
            type="button"
            aria-label={t('nav.close')}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-[#1c120a]/55 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 60, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.98 }}
            transition={{ duration: 0.45, ease: softEase }}
            className="relative flex max-h-[92svh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[30px] border border-brand-brown/15 bg-[#f5eddc] shadow-[0_40px_120px_-30px_rgba(28,18,10,0.6)] sm:rounded-[30px]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-brand-brown/10 px-6 py-5 sm:px-8">
              <div>
                {eyebrow && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-brown/55">
                    {eyebrow}
                  </span>
                )}
                <h3 className="mt-1 text-2xl text-brand-green sm:text-3xl">{title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('nav.close')}
                className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border border-brand-brown/20 text-brand-brown transition hover:bg-brand-brown hover:text-brand-cream"
              >
                <IconClose />
              </button>
            </div>
            <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8">
              {children}
            </div>
            {footer && (
              <div className="border-t border-brand-brown/10 bg-[#f5eddc] px-6 py-4 sm:px-8">{footer}</div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
