import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useLenis } from 'lenis/react'
import { ArrowUpRight, Check } from 'lucide-react'
import { useI18n } from '../i18n/LanguageContext'
import { softEase } from '../lib/motion'
import SplitHeading from './fx/SplitHeading'

/**
 * Enterijer — prostorije kuća koje smo izgradili.
 * Desno velike fotografije sa manjom fotografijom preko (kolaž), levo tekst
 * koji prati prostoriju na ekranu. Stavke „Uključeno u gradnju" su iz
 * specifikacije paketa (nameštaj i kuhinja nisu deo paketa).
 */
const ROOMS = [
  { id: 'r1', main: '/brvnara_photo/Ent_6.jpg', mainPos: '50% 62%', inset: '/brvnara_photo/Ent_03.jpg', insetPortrait: false },
  { id: 'r2', main: '/brvnara_photo/Ent_7.jpg', mainPos: '35% 50%', inset: '/brvnara_photo/Ent_4.jpg', insetPortrait: true },
  { id: 'r3', main: '/brvnara_photo/Ent_3.jpg', mainPos: '50% 55%', inset: '/brvnara_photo/Ent_02.jpg', insetPortrait: false },
  { id: 'r4', main: '/brvnara_photo/Ent_2.jpg', mainPos: '50% 50%', inset: '/brvnara_photo/Ent_1.jpg', insetPortrait: true },
] as const

const num = (i: number) => String(i + 1).padStart(2, '0')

/** Naziv, opis i šta je uključeno u gradnju za jednu prostoriju */
function RoomText({ id, index, large = false }: { id: string; index: number; large?: boolean }) {
  const { t } = useI18n()
  const chips = t(`interior.${id}.chips`).split('|')
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="font-serif text-sm font-bold tabular-nums text-brand-brown/45">
          {num(index)} / {num(ROOMS.length - 1)}
        </span>
        <span className="h-px w-8 bg-brand-brown/30" />
        <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-brand-brown">{t(`interior.${id}.tag`)}</span>
      </div>
      <h3 className={`mt-4 leading-[1.05] tracking-tight text-brand-green ${large ? 'text-5xl xl:text-6xl' : 'text-3xl sm:text-4xl'}`}>
        {t(`interior.${id}.title`)}
      </h3>
      <p className={`mt-4 max-w-md leading-relaxed text-brand-brown/80 ${large ? 'text-lg' : ''}`}>{t(`interior.${id}.text`)}</p>
      <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-brown/50">{t('interior.inPackage')}</p>
      <ul className="mt-2.5 flex flex-wrap gap-2">
        {chips.map((c) => (
          <li
            key={c}
            className="flex items-center gap-2 rounded-full border border-brand-brown/12 bg-[#faf6ec]/85 py-1.5 pl-1.5 pr-3 text-[13px] font-semibold text-brand-brown backdrop-blur-sm"
          >
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-brown text-brand-cream">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            {c}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Velika fotografija + manja preko nje, sa blagim paralaksom */
function RoomCard({
  room,
  index,
  onActive,
}: {
  room: (typeof ROOMS)[number]
  index: number
  onActive: (i: number) => void
}) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const mainY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])
  const insetY = useTransform(scrollYProgress, [0, 1], [70, -70])
  const flip = index % 2 === 1

  return (
    <motion.div
      ref={ref}
      id={`enterijer-${index + 1}`}
      onViewportEnter={() => onActive(index)}
      viewport={{ amount: 0.55 }}
      className="relative scroll-mt-28"
    >
      <div className="relative">
        {/* Glavna fotografija — otkriva se odozdo */}
        <motion.div
          initial={reduce ? false : { clipPath: 'inset(100% 0% 0% 0% round 30px)' }}
          whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 30px)' }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 1.2, ease: softEase }}
          className="group relative h-[440px] overflow-hidden rounded-[30px] bg-[#2a1a0f] shadow-[0_44px_90px_-46px_rgba(53,40,25,0.8)] sm:h-[560px] lg:h-[min(74vh,660px)]"
        >
          <div className="absolute inset-0 transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]">
            <motion.img
              src={room.main}
              alt={t(`interior.${room.id}.title`)}
              loading="lazy"
              decoding="async"
              style={reduce ? { objectPosition: room.mainPos } : { y: mainY, objectPosition: room.mainPos }}
              className="absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover"
            />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1d120a]/35 via-transparent to-[#1d120a]/25" />
          <span
            className={`absolute top-5 flex items-center gap-2 rounded-full border border-white/25 bg-black/25 py-1.5 pl-1.5 pr-3.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream backdrop-blur-md sm:top-6 ${
              flip ? 'left-5 sm:left-6' : 'right-5 sm:right-6'
            }`}
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-cream font-serif text-[11px] text-brand-brown">
              {num(index)}
            </span>
            {t(`interior.${room.id}.title`)}
          </span>
        </motion.div>

        {/* Manja fotografija preko */}
        <motion.div
          style={reduce ? undefined : { y: insetY }}
          initial={reduce ? false : { opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.9, delay: 0.35, ease: softEase }}
          className={`absolute -bottom-10 overflow-hidden rounded-[22px] border-[6px] border-[#f4ebda] bg-[#2a1a0f] shadow-[0_30px_60px_-26px_rgba(53,40,25,0.75)] ${
            room.insetPortrait ? 'aspect-[3/4] w-[36%] sm:w-[28%]' : 'aspect-[4/3] w-[48%] sm:w-[40%]'
          } ${flip ? 'right-3 sm:-right-5' : 'left-3 sm:-left-5'}`}
        >
          <img src={room.inset} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
        </motion.div>
      </div>

      {/* Tekst ispod fotografije (telefon i tablet) */}
      <div className="mt-20 lg:hidden">
        <RoomText id={room.id} index={index} />
      </div>
    </motion.div>
  )
}

export default function InteriorShowcase() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const lenis = useLenis()
  const [active, setActive] = useState(0)

  const goTo = (i: number) => {
    const el = document.getElementById(`enterijer-${i + 1}`)
    if (!el) return
    if (lenis) lenis.scrollTo(el, { offset: -110 })
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const reveal = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10% 0px' },
    transition: { duration: 0.8, delay, ease: softEase },
  })

  const cta = (
    <Link
      to="/paketi#specifikacija"
      className="group inline-flex h-[52px] items-center gap-4 rounded-full bg-brand-brown pl-6 pr-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream shadow-[0_18px_40px_-18px_rgba(107,66,38,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#7c4e2f]"
    >
      {t('interior.cta')}
      <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-cream text-brand-brown transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </Link>
  )

  return (
    <section className="relative px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        {/* Zaglavlje */}
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <motion.div {...reveal()} className="flex items-center gap-4">
              <span className="h-px w-12 bg-brand-brown/40" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">{t('interior.eyebrow')}</span>
            </motion.div>
            <SplitHeading
              pre={t('interior.titlePre')}
              highlight={t('interior.titleHighlight')}
              className="mt-6 text-4xl leading-[1.05] tracking-tight text-brand-green sm:text-5xl lg:text-6xl"
            />
          </div>
          <motion.p {...reveal(0.15)} className="max-w-md leading-relaxed text-brand-brown/80 lg:justify-self-end lg:pb-2">
            {t('interior.body')}
          </motion.p>
        </div>

        <div className="mt-14 lg:mt-20 lg:grid lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 xl:gap-24">
          {/* Levo: tekst koji prati prostoriju (desktop) */}
          <div className="hidden lg:block">
            <div className="sticky top-28 flex min-h-[calc(100svh-9rem)] flex-col justify-center py-4">
              {/* Napredak kroz prostorije */}
              <div className="mb-10 flex gap-2" role="tablist">
                {ROOMS.map((r, i) => (
                  <button
                    key={r.id}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    aria-label={t(`interior.${r.id}.title`)}
                    onClick={() => goTo(i)}
                    className="group/seg flex cursor-pointer flex-col items-start gap-2"
                  >
                    <span className={`font-serif text-xs font-bold tabular-nums transition-colors ${i === active ? 'text-brand-brown' : 'text-brand-brown/35 group-hover/seg:text-brand-brown/60'}`}>
                      {num(i)}
                    </span>
                    <span className="relative h-1 w-14 overflow-hidden rounded-full bg-brand-brown/15">
                      <motion.span
                        className="absolute inset-0 origin-left rounded-full bg-brand-brown"
                        initial={false}
                        animate={{ scaleX: i <= active ? 1 : 0 }}
                        transition={{ duration: 0.5, ease: softEase }}
                      />
                    </span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.45, ease: softEase }}
                >
                  <RoomText id={ROOMS[active].id} index={active} large />
                </motion.div>
              </AnimatePresence>

              <div className="mt-10">{cta}</div>
            </div>
          </div>

          {/* Desno: prostorije */}
          <div className="space-y-24 sm:space-y-28 lg:space-y-32 lg:py-[6vh]">
            {ROOMS.map((room, i) => (
              <RoomCard key={room.id} room={room} index={i} onActive={setActive} />
            ))}
          </div>
        </div>

        <div className="mt-16 lg:hidden">{cta}</div>
      </div>
    </section>
  )
}
