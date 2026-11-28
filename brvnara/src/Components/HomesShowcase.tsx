import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { useI18n } from '../i18n/LanguageContext'
import { softEase } from '../lib/motion'
import { realizations } from '../data/realizations'
import SplitHeading from './fx/SplitHeading'
import Lightbox, { type LightboxImage } from './Lightbox'

/** Koliko dugo jedna fotografija ostaje pre prelaska na sledeću */
const SLIDE_MS = 6000

/**
 * „Naše kuće" — realizovane brvnare: velika fotografija koja se sama
 * smenjuje, lista projekata i prikaz preko celog ekrana.
 */
export default function HomesShowcase({ viewAllHref }: { viewAllHref?: string }) {
  const { t } = useI18n()
  const reduce = !!useReducedMotion()
  const viewerRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const inView = useInView(viewerRef, { amount: 0.35 })

  const [active, setActive] = useState(0)
  const [photo, setPhoto] = useState(0)
  const [hover, setHover] = useState(false)
  const [box, setBox] = useState<number | null>(null)

  const project = realizations[active]
  const src = project.photos[photo]
  const title = (id: string) => t(`homes.${id}.title`)
  const num = (i: number) => String(i + 1).padStart(2, '0')

  const next = () => {
    if (photo < project.photos.length - 1) setPhoto(photo + 1)
    else {
      setActive((active + 1) % realizations.length)
      setPhoto(0)
    }
  }
  const prev = () => {
    if (photo > 0) setPhoto(photo - 1)
    else {
      const i = (active - 1 + realizations.length) % realizations.length
      setActive(i)
      setPhoto(realizations[i].photos.length - 1)
    }
  }
  const select = (i: number) => {
    setActive(i)
    setPhoto(0)
  }

  // Samostalno smenjivanje dok je sekcija na ekranu (pauza na hover i u pregledu)
  const playing = inView && !hover && !box && !reduce
  useEffect(() => {
    if (!playing) return
    const id = window.setTimeout(next, SLIDE_MS)
    return () => clearTimeout(id)
  })

  // Na telefonu se lista projekata sama pomeri do aktivne kuće (bez skrolovanja strane)
  useEffect(() => {
    const list = listRef.current
    const item = list?.children[active] as HTMLElement | undefined
    if (!list || !item || list.scrollWidth <= list.clientWidth) return
    list.scrollTo({ left: item.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' })
  }, [active, reduce])

  // Sve fotografije kuća za pregled preko celog ekrana
  const homeImages: LightboxImage[] = realizations.flatMap((r) =>
    r.photos.map((p) => ({ src: p, caption: title(r.id) })),
  )
  const flatIndex =
    realizations.slice(0, active).reduce((n, r) => n + r.photos.length, 0) + photo
  const onLightboxIndex = (i: number) => {
    setBox(i)
    // Glavni prikaz prati pregled
    let rest = i
    for (const [pi, r] of realizations.entries()) {
      if (rest < r.photos.length) {
        setActive(pi)
        setPhoto(rest)
        break
      }
      rest -= r.photos.length
    }
  }

  const reveal = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10% 0px' },
    transition: { duration: 0.8, delay, ease: softEase },
  })

  return (
    <section className="relative py-20 sm:py-28">
      {/* Zaglavlje */}
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <motion.div {...reveal()} className="flex items-center gap-4">
            <span className="h-px w-12 bg-brand-brown/40" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">{t('homes.eyebrow')}</span>
          </motion.div>
          <SplitHeading
            pre={t('homes.titlePre')}
            highlight={t('homes.titleHighlight')}
            className="mt-6 text-4xl leading-[1.05] tracking-tight text-brand-green sm:text-5xl"
          />
          <motion.p {...reveal(0.15)} className="mt-5 max-w-xl leading-relaxed text-brand-brown/80">
            {t('homes.body')}
          </motion.p>
        </div>
        {viewAllHref && (
          <Link
            to={viewAllHref}
            className="group flex h-[52px] w-fit shrink-0 items-center gap-4 rounded-full border border-brand-brown/25 bg-[#faf6ec]/70 pl-6 pr-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-brown/50"
          >
            {t('models.viewAll')}
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-brown text-brand-cream transition-transform duration-300 group-hover:translate-x-0.5">
              <ChevronRight className="h-4 w-4" />
            </span>
          </Link>
        )}
      </div>

      {/* Projekti */}
      <div className="mx-auto mt-12 grid max-w-7xl gap-4 px-5 sm:mt-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-5">
        {/* Velika fotografija */}
        <motion.div
          ref={viewerRef}
          {...reveal(0.1)}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          className="group relative aspect-[4/5] overflow-hidden rounded-[30px] bg-[#2a1a0f] shadow-[0_44px_90px_-46px_rgba(53,40,25,0.85)] sm:aspect-[16/10] sm:rounded-[34px]"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={src}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 1, ease: 'easeInOut' }}
            >
              <motion.img
                src={src}
                alt={title(project.id)}
                decoding="async"
                style={{ objectPosition: project.position ?? 'center' }}
                initial={reduce ? false : { scale: 1.12 }}
                animate={{ scale: 1 }}
                transition={{ duration: SLIDE_MS / 1000 + 1.5, ease: 'linear' }}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1d120a]/85 via-[#1d120a]/10 to-[#1d120a]/25" />

          {/* Klik na fotografiju otvara pregled */}
          <button
            type="button"
            aria-label={t('homes.open')}
            onClick={() => setBox(flatIndex)}
            className="absolute inset-0 cursor-zoom-in"
          />

          {/* Gore */}
          <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between sm:inset-x-6 sm:top-6">
            <span className="rounded-full border border-white/20 bg-black/25 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-cream backdrop-blur-md">
              {t('homes.project')} {num(active)} / {String(realizations.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              aria-label={t('homes.open')}
              onClick={() => setBox(flatIndex)}
              className="pointer-events-auto grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/25 text-brand-cream backdrop-blur-md transition-colors hover:bg-black/40"
            >
              <Expand className="h-4 w-4" />
            </button>
          </div>

          {/* Dole: naslov + kontrole */}
          <div className="pointer-events-none absolute inset-x-4 bottom-5 flex items-end justify-between gap-4 sm:inset-x-7 sm:bottom-7">
            <div className="min-w-0">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={project.id}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: softEase }}
                >
                  <p className="font-serif text-2xl font-bold leading-tight text-brand-cream sm:text-4xl">{title(project.id)}</p>
                  <p className="mt-1.5 text-sm text-brand-cream/75">{t(`homes.${project.id}.tag`)}</p>
                </motion.div>
              </AnimatePresence>
              {project.photos.length > 1 && (
                <div className="pointer-events-auto mt-3 flex gap-1.5">
                  {project.photos.map((p, i) => (
                    <button
                      key={p}
                      type="button"
                      aria-label={`${i + 1}`}
                      onClick={() => setPhoto(i)}
                      className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                        i === photo ? 'w-7 bg-brand-cream' : 'w-3 bg-brand-cream/40 hover:bg-brand-cream/70'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="pointer-events-auto flex shrink-0 gap-2">
              {[
                { dir: -1, label: t('homes.prev'), Icon: ChevronLeft, fn: prev },
                { dir: 1, label: t('homes.next'), Icon: ChevronRight, fn: next },
              ].map(({ dir, label, Icon, fn }) => (
                <button
                  key={dir}
                  type="button"
                  aria-label={label}
                  onClick={fn}
                  className="grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-brand-cream text-brand-brown shadow-lg transition-transform duration-300 hover:scale-105"
                >
                  <Icon className="h-5 w-5" />
                </button>
              ))}
            </div>
          </div>

          {/* Napredak do sledeće fotografije */}
          {!reduce && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/10">
              <motion.div
                key={`${active}-${photo}-${playing}`}
                className="h-full origin-left bg-brand-cream"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: playing ? 1 : 0 }}
                transition={{ duration: playing ? SLIDE_MS / 1000 : 0.2, ease: 'linear' }}
              />
            </div>
          )}
        </motion.div>

        {/* Lista projekata */}
        <motion.ol
          ref={listRef}
          {...reveal(0.2)}
          className="relative -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 lg:flex-col lg:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {realizations.map((r, i) => {
            const on = i === active
            return (
              <li key={r.id} className="w-[250px] shrink-0 snap-start lg:w-auto">
                <button
                  type="button"
                  onClick={() => select(i)}
                  aria-current={on}
                  className={`group/item relative flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-[20px] p-2.5 text-left transition-all duration-300 ${
                    on
                      ? 'bg-brand-brown text-brand-cream shadow-[0_18px_40px_-20px_rgba(74,45,25,0.85)]'
                      : 'bg-[#faf6ec]/80 text-brand-brown ring-1 ring-brand-brown/10 backdrop-blur-sm hover:bg-white'
                  }`}
                >
                  <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[14px]">
                    <img
                      src={r.photos[0]}
                      alt=""
                      loading="lazy"
                      style={{ objectPosition: r.position ?? 'center' }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover/item:scale-110"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[10px] font-bold tabular-nums tracking-[0.18em] ${on ? 'text-brand-cream/60' : 'text-brand-brown/45'}`}>
                      {num(i)}
                      {r.photos.length > 1 && ` · ${r.photos.length} foto`}
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold leading-snug">{title(r.id)}</span>
                    <span className={`mt-0.5 hidden truncate text-xs lg:block ${on ? 'text-brand-cream/65' : 'text-brand-brown/55'}`}>
                      {t(`homes.${r.id}.tag`)}
                    </span>
                  </span>
                  {on && !reduce && (
                    <span className="absolute inset-x-3 bottom-1.5 h-0.5 overflow-hidden rounded-full bg-brand-cream/20">
                      <motion.span
                        key={`${active}-${photo}-${playing}`}
                        className="block h-full origin-left bg-brand-cream"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: playing ? 1 : 0 }}
                        transition={{ duration: playing ? SLIDE_MS / 1000 : 0.2, ease: 'linear' }}
                      />
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </motion.ol>
      </div>

      <Lightbox
        images={homeImages}
        index={box}
        onIndex={onLightboxIndex}
        onClose={() => setBox(null)}
      />
    </section>
  )
}
