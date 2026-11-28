import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLenis } from 'lenis/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useI18n } from '../i18n/LanguageContext'
import { softEase } from '../lib/motion'

export interface LightboxImage {
  src: string
  caption?: string
}

/** Pregled fotografija preko celog ekrana: strelice, tastatura i prevlačenje */
export default function Lightbox({
  images,
  index,
  onIndex,
  onClose,
}: {
  images: LightboxImage[]
  /** null = zatvoreno */
  index: number | null
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const lenis = useLenis()
  const open = index !== null
  const count = images.length

  const go = (dir: -1 | 1) => {
    if (index === null) return
    onIndex((index + dir + count) % count)
  }

  // Zaključaj skrol stranice dok je pregled otvoren
  useEffect(() => {
    if (!open) return
    lenis?.stop()
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      lenis?.start()
      document.documentElement.style.overflow = prev
    }
  }, [open, lenis])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const img = index !== null ? images[index] : null

  return (
    <AnimatePresence>
      {open && img && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={img.caption ?? t('homes.open')}
          data-lenis-prevent
          className="fixed inset-0 z-[100] flex flex-col bg-[#1d120a]/95 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          {/* Gornja traka */}
          <div className="flex items-center justify-between gap-4 px-4 py-4 text-brand-cream sm:px-8" onClick={(e) => e.stopPropagation()}>
            <span className="text-sm font-semibold tabular-nums text-brand-cream/70">
              {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('homes.close')}
              className="grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-brand-cream/10 transition-colors hover:bg-brand-cream/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Fotografija */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img
                key={img.src}
                src={img.src}
                alt={img.caption ?? ''}
                draggable={false}
                onClick={(e) => e.stopPropagation()}
                drag={reduce ? false : 'x'}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70) go(1)
                  else if (info.offset.x > 70) go(-1)
                }}
                initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35, ease: softEase }}
                className="max-h-full max-w-full cursor-grab select-none rounded-2xl object-contain shadow-2xl active:cursor-grabbing"
              />
            </AnimatePresence>

            {count > 1 && (
              <>
                <button
                  type="button"
                  aria-label={t('homes.prev')}
                  onClick={(e) => {
                    e.stopPropagation()
                    go(-1)
                  }}
                  className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-brand-cream/10 text-brand-cream transition-colors hover:bg-brand-cream/20 sm:grid sm:left-6"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label={t('homes.next')}
                  onClick={(e) => {
                    e.stopPropagation()
                    go(1)
                  }}
                  className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-brand-cream/10 text-brand-cream transition-colors hover:bg-brand-cream/20 sm:grid sm:right-6"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {/* Opis i sličice */}
          <div className="px-4 pb-5 pt-4 sm:px-8" onClick={(e) => e.stopPropagation()}>
            {img.caption && <p className="mb-3 text-center font-serif text-lg text-brand-cream sm:text-xl">{img.caption}</p>}
            {count > 1 && (
              <div className="mx-auto flex max-w-full justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
                {images.map((im, i) => (
                  <button
                    key={im.src}
                    type="button"
                    onClick={() => onIndex(i)}
                    aria-label={`${i + 1}`}
                    className={`h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg transition-all duration-300 sm:h-14 sm:w-20 ${
                      i === index ? 'opacity-100 ring-2 ring-brand-cream' : 'opacity-45 hover:opacity-80'
                    }`}
                  >
                    <img src={im.src} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
