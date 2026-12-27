import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { ArrowUpRight, Check, FileUp, House, KeyRound, ShieldCheck, TriangleAlert } from 'lucide-react'
import { useI18n } from '../i18n/LanguageContext'
import { percent } from '../i18n/translations'
import { buildDeadline, packagePlans } from '../data/packages'
import { showsPrices } from '../lib/pricing'
import { softEase } from '../lib/motion'
import CountUp from './fx/CountUp'
import Eyebrow from './fx/Eyebrow'

/* ---------- Naslov koji se „pali" reč po reč dok se skroluje ---------- */

function Word({
  progress,
  range,
  highlight,
  children,
}: {
  progress: MotionValue<number>
  range: [number, number]
  highlight: boolean
  children: string
}) {
  const reduce = useReducedMotion()
  const opacity = useTransform(progress, range, [0.14, 1])
  return (
    <>
      <motion.span
        style={reduce ? undefined : { opacity }}
        className={highlight ? 'font-normal italic text-brand-brown' : undefined}
      >
        {children}
      </motion.span>{' '}
    </>
  )
}

/** Deli tekst na reči; one između zvezdica (`*ključ u ruke*`) se ističu */
function splitHighlight(text: string) {
  const out: { text: string; highlight: boolean }[] = []
  let on = false
  for (const raw of text.split(' ')) {
    if (raw.startsWith('*')) on = true
    out.push({ text: raw.replace(/\*/g, ''), highlight: on })
    if (raw.endsWith('*')) on = false
  }
  return out
}

/** `*reči*` u tekstu se ističu braon kurzivom */
function RevealHeadline({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 88%', 'end 50%'] })
  const words = splitHighlight(text)
  const n = words.length
  return (
    <h2
      ref={ref}
      className="max-w-5xl text-[2.15rem] font-bold leading-[1.08] tracking-tight text-brand-green sm:text-5xl lg:text-[4rem]"
    >
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / n, (i + 1) / n]} highlight={w.highlight}>
          {w.text}
        </Word>
      ))}
    </h2>
  )
}

/* ---------- Kartice ---------- */

function Tile({
  className = '',
  delay = 0,
  children,
}: {
  className?: string
  delay?: number
  children: ReactNode
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.8, delay, ease: softEase }}
      className={`relative overflow-hidden rounded-[28px] ${className}`}
    >
      {children}
    </motion.div>
  )
}

const lightTile =
  'border border-brand-brown/12 bg-[#faf6ec]/85 shadow-[0_26px_60px_-40px_rgba(53,71,51,0.6)] backdrop-blur-sm'

/** Fotografija sa blagim paralaksom dok se skroluje i uvećanjem na hover */
function Photo({ src, alt, position = 'center' }: { src: string; alt: string; position?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-7%', '7%'])
  return (
    <div ref={ref} className="absolute inset-0 transition-transform duration-[1.4s] ease-out group-hover:scale-[1.04]">
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={reduce ? { objectPosition: position } : { y, scale: 1.16, objectPosition: position }}
        className="h-full w-full object-cover"
      />
    </div>
  )
}

/** Mala oznaka u uglu kartice */
function Label({
  children,
  dark = false,
  onPhoto = false,
}: {
  children: ReactNode
  dark?: boolean
  /** preko fotografije — tamnija podloga, da se uvek čita */
  onPhoto?: boolean
}) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-2 rounded-2xl px-3 py-1.5 text-[10px] font-bold uppercase leading-[1.5] tracking-[0.14em] hyphens-auto max-[359px]:px-2 max-[359px]:text-[9px] max-[359px]:tracking-[0.02em] sm:whitespace-nowrap sm:rounded-full sm:tracking-[0.18em] lg:max-xl:tracking-[0.12em] ${
        onPhoto
          ? 'bg-[#1d120a]/45 text-brand-cream ring-1 ring-inset ring-brand-cream/20 backdrop-blur-md'
          : dark
            ? 'bg-brand-cream/12 text-brand-cream/80'
            : 'bg-brand-brown/[0.07] text-brand-brown/70'
      }`}
    >
      {children}
    </span>
  )
}

/** Rok izrade kao traka sa po jednim delom na 10 dana; delovi se pune redom */
function DaysTimeline({ days }: { days: number }) {
  const reduce = useReducedMotion()
  const parts = Math.round(days / 10)
  return (
    // Ulazak u ekran prati cela traka: deo širine 0 pregledač ume da ne primeti
    <motion.div
      className="mt-4 flex gap-1"
      aria-hidden="true"
      initial={reduce ? false : 'empty'}
      whileInView="full"
      viewport={{ once: true }}
    >
      {Array.from({ length: parts }, (_, i) => (
        <span key={i} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-brand-cream/15">
          <motion.span
            className="absolute inset-0 origin-left rounded-full bg-brand-cream"
            variants={{
              empty: { scaleX: 0 },
              full: { scaleX: 1, transition: { duration: 0.25, delay: 0.4 + (i / parts) * 1.17, ease: 'easeOut' } },
            }}
          />
        </span>
      ))}
    </motion.div>
  )
}

/** Naslov, tekst i izbor „Naš model" ↔ „Vaš projekat" — izbor se sam smenjuje, a može i klikom */
function ProjectSwitch() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-10% 0px' })
  const [own, setOwn] = useState(false)
  const [manual, setManual] = useState(false)

  useEffect(() => {
    if (!inView || manual || reduce) return
    const id = window.setInterval(() => setOwn((o) => !o), 2600)
    return () => clearInterval(id)
  }, [inView, manual, reduce])

  const options = [
    { own: false, label: t('intro.project.a'), Icon: House },
    { own: true, label: t('intro.project.b'), Icon: FileUp },
  ]
  const Icon = own ? FileUp : House

  return (
    <div ref={ref} className="flex h-full flex-col justify-between gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-bold leading-snug text-brand-brown">{t('intro.project.title')}</p>
          <p className="mt-2 text-sm leading-relaxed text-brand-brown/70">{t('intro.project.text')}</p>
        </div>
        <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-brown text-brand-cream">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={own ? 'own' : 'catalog'}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.45, ease: softEase }}
            >
              <Icon className="h-5 w-5" strokeWidth={1.8} />
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
      <div className="space-y-3">
        {/* Kada oba natpisa ne staju u red (duži jezici), prelaze jedan ispod drugog */}
        <div className="flex flex-wrap rounded-[22px] bg-brand-brown/[0.07] p-1">
          {options.map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={own === o.own}
              onClick={() => {
                setManual(true)
                setOwn(o.own)
              }}
              className={`relative flex-auto cursor-pointer rounded-full px-2.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors duration-300 ${
                own === o.own ? 'text-brand-cream' : 'text-brand-brown/65 hover:text-brand-brown'
              }`}
            >
              {own === o.own && (
                <motion.span
                  layoutId="intro-project-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-brand-brown"
                />
              )}
              <span className="relative whitespace-nowrap">{o.label}</span>
            </button>
          ))}
        </div>
        <Link
          to="/konfigurator"
          className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-brown underline-offset-4 hover:underline"
        >
          {t('intro.project.cta')}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  )
}

const PAY = [
  { percent: 50, color: 'bg-brand-brown' },
  { percent: 20, color: 'bg-[#8d5f3b]' },
  { percent: 30, color: 'bg-[#b78d62]' },
]

/* ---------- Sekcija ---------- */

export default function Introduce() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  // Papirologija za uknjižbu je takođe u ceni
  const included = [...t('intro.included.items').split('|'), t('process.papers.title')]
  // Ime partnera se u tekstu istakne, na svakom jeziku
  const [before, after] = t('intro.body1').split('Jela Komerc')
  const paySteps = t('intro.pay.steps').split('|')
  const maxPrice = Math.max(...packagePlans.map((p) => p.priceValue))

  const fadeUp = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10% 0px' },
    transition: { duration: 0.8, delay, ease: softEase },
  })

  return (
    <section className="relative px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        {/* Zaglavlje */}
        <Eyebrow text={t('intro.eyebrow')} />

        <div className="mt-7">
          <RevealHeadline text={t('intro.headline')} />
        </div>

        <div className="mt-8 flex flex-col gap-7 lg:mt-10 lg:flex-row lg:items-end lg:justify-between">
          <motion.p {...fadeUp(0.1)} className="max-w-xl text-lg leading-relaxed text-brand-brown/85">
            {before}
            <strong className="font-bold text-brand-brown">Jela Komerc</strong>
            {after}
          </motion.p>
          <motion.div {...fadeUp(0.2)} className="flex shrink-0 flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              to="/modeli"
              className="group flex h-[52px] items-center gap-4 rounded-full bg-brand-brown pl-7 pr-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream shadow-[0_18px_40px_-18px_rgba(107,66,38,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#7c4e2f]"
            >
              {t('intro.cta')}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-cream text-brand-brown transition-transform duration-300 group-hover:translate-x-0.5">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                  <path d="M5 12h13M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            <Link
              to="/proces"
              className="group/link relative inline-flex items-center gap-2 pb-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-brown"
            >
              {t('intro.cta2')}
              <span aria-hidden="true" className="transition-transform duration-500 group-hover/link:translate-x-1">→</span>
              <span className="absolute bottom-0 left-0 h-px w-full bg-brand-brown/30" />
              <span className="absolute bottom-0 left-0 h-px w-full origin-right scale-x-0 bg-brand-brown transition-transform duration-500 group-hover/link:origin-left group-hover/link:scale-x-100" />
            </Link>
          </motion.div>
        </div>

        {/* Mreža kartica */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-16 lg:grid-cols-4 lg:grid-rows-[repeat(3,minmax(232px,auto))]">
          {/* 1 — Velika fotografija + partner */}
          <Tile className="group col-span-2 h-[360px] bg-[#2a1a0f] sm:h-[440px] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-auto">
            <Photo src="/brvnara_photo/Photo_1.jpg" alt={t('intro.exterior')} position="58% 50%" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1d120a]/80 via-[#1d120a]/5 to-transparent" />
            <div className="absolute left-5 top-5 sm:left-6 sm:top-6">
              <Label onPhoto>Dream of Home</Label>
            </div>
            <div className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-cream/90">
                {t('intro.partner')}
              </p>
              <p className="mt-1 font-serif text-4xl font-bold leading-none text-brand-cream sm:text-5xl">Jela Komerc</p>
            </div>
          </Tile>

          {/* 2 — Rok izrade */}
          <Tile
            delay={0.08}
            className="flex min-h-[220px] flex-col justify-between border border-[#4a2d19] bg-brand-brown p-5 text-brand-cream shadow-[0_30px_70px_-40px_rgba(74,45,25,0.85)] sm:p-6 lg:col-start-3 lg:row-start-1"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(240,230,210,0.16),transparent_65%)]"
            />
            <div>
              <Label dark>{t('intro.days.label')}</Label>
            </div>
            <div className="relative">
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-6xl font-bold leading-none sm:text-7xl">
                  <CountUp to={buildDeadline.days} />
                </span>
              </div>
              {/* Duga reč („calendaristice") na uskom telefonu se rastavlja na kraju reda */}
              <p
                className={`mt-1 text-[11px] font-bold uppercase text-brand-cream/75 hyphens-auto [overflow-wrap:anywhere] max-[359px]:tracking-[0.06em] sm:tracking-[0.18em] ${
                  /\S{12,}/.test(t('intro.days.unit')) ? 'tracking-[0.06em]' : 'tracking-[0.18em]'
                }`}
              >
                {t('intro.days.unit')}
              </p>
              <DaysTimeline days={buildDeadline.days} />
              <p className="mt-3 text-xs leading-snug text-brand-cream/60 hyphens-auto [overflow-wrap:anywhere]">{t('intro.days.text')}</p>
            </div>
          </Tile>

          {/* 3 — Tri paketa */}
          <Tile delay={0.14} className={`${lightTile} lg:col-start-4 lg:row-start-1`}>
            <Link to="/paketi" className="group/pkg flex h-full min-h-[220px] flex-col justify-between p-5 sm:p-6">
              <div className="flex items-start justify-between gap-2">
                <Label>{t('intro.pkg.label')}</Label>
                <span className="hidden h-8 w-8 place-items-center rounded-full bg-brand-brown text-brand-cream transition-transform duration-300 group-hover/pkg:-translate-y-0.5 group-hover/pkg:translate-x-0.5 sm:grid">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
              <div>
                {showsPrices() ? (
                  <p className="whitespace-nowrap font-serif text-brand-brown max-[359px]:whitespace-normal">
                    <span className="text-sm font-semibold">{t('intro.pkg.from')} </span>
                    <span className="text-2xl font-bold max-[359px]:text-xl sm:text-4xl">{packagePlans[0].pricePerM2}</span>
                    <span className="text-sm font-semibold"> / m²</span>
                  </p>
                ) : (
                  // Duga reč („povpraševanje") na telefonu ne staje u karticu u punoj veličini
                  <p
                    className={`font-serif font-bold leading-tight text-brand-brown sm:text-3xl lg:max-xl:text-2xl ${
                      /\S{11,}/.test(t('price.onRequestLong')) ? 'text-[17px] max-[359px]:text-[13px]' : 'text-2xl max-[359px]:text-[17px]'
                    }`}
                  >
                    {t('price.onRequestLong')}
                  </p>
                )}
                <ul className="mt-3 space-y-1.5">
                  {packagePlans.map((p, i) => (
                    <li key={p.id} className="flex items-center gap-2">
                      <span className="w-[62px] shrink-0 text-[10px] font-bold uppercase tracking-[0.08em] text-brand-brown/70 sm:w-[70px]">
                        {p.name}
                      </span>
                      <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-brand-brown/10">
                        <motion.span
                          className="absolute inset-y-0 left-0 origin-left rounded-full bg-brand-brown"
                          style={{ width: `${(p.priceValue / maxPrice) * 100}%` }}
                          initial={reduce ? false : { scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, delay: 0.3 + i * 0.15, ease: softEase }}
                        />
                      </span>
                      {showsPrices() && (
                        <span className="hidden w-12 shrink-0 text-right text-[11px] font-bold tabular-nums text-brand-brown sm:block">
                          {p.pricePerM2}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-brown/60 underline-offset-4 group-hover/pkg:underline hyphens-auto [overflow-wrap:anywhere] max-[359px]:tracking-[0.06em]">
                  {t('intro.pkg.cta')}
                </p>
              </div>
            </Link>
          </Tile>

          {/* 4 — Ključ u ruke: šta je uključeno */}
          <Tile delay={0.1} className={`${lightTile} col-span-2 p-5 sm:p-7 lg:col-start-3 lg:row-start-2`}>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-brown text-brand-cream">
                <KeyRound className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <p className="text-base font-bold leading-snug text-brand-brown sm:text-lg">{t('intro.included.title')}</p>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {included.map((item, i) => (
                <motion.li
                  key={item}
                  initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.25 + i * 0.08, ease: softEase }}
                  className="flex min-w-0 items-center gap-2 rounded-xl bg-white/60 px-2.5 py-2 text-[12px] font-semibold leading-tight text-brand-brown shadow-[inset_0_0_0_1px_rgba(107,66,38,0.08)] hyphens-auto [overflow-wrap:anywhere] sm:text-[13px]"
                >
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-brown text-brand-cream">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {item}
                </motion.li>
              ))}
              {/* Garancija i besplatan servis — istaknuto, popunjava poslednji red */}
              <motion.li
                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: 0.25 + included.length * 0.08, ease: softEase }}
                className="flex min-w-0 items-center gap-2 rounded-xl bg-brand-brown px-2.5 py-2 text-[12px] font-semibold leading-tight text-brand-cream hyphens-auto [overflow-wrap:anywhere] sm:col-span-2 sm:text-[13px]"
              >
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-cream text-brand-brown">
                  <ShieldCheck className="h-3 w-3" strokeWidth={2.6} />
                </span>
                {t('process.warranty.title')}
              </motion.li>
            </ul>
            <p className="mt-4 flex items-start gap-2 text-xs leading-snug text-brand-brown/65">
              <TriangleAlert className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              {t('intro.included.note')}
            </p>
          </Tile>

          {/* 5 — Vaš projekat ili naš model */}
          <Tile delay={0.06} className={`${lightTile} col-span-2 sm:col-span-1 lg:col-start-1 lg:row-start-3`}>
            <div className="h-full min-h-[220px] p-5 sm:p-6">
              <ProjectSwitch />
            </div>
          </Tile>

          {/* 6 — Plaćanje 50 / 20 / 30 */}
          <Tile delay={0.12} className={`${lightTile} col-span-2 sm:col-span-1 lg:col-start-2 lg:row-start-3`}>
            <Link to="/paketi#rok" className="group/pay flex h-full min-h-[220px] flex-col justify-between gap-5 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-2">
                <p className="text-base font-bold leading-snug text-brand-brown">{t('intro.pay.title')}</p>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-brown text-brand-cream transition-transform duration-300 group-hover/pay:-translate-y-0.5 group-hover/pay:translate-x-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
              <div>
                <p className="font-serif text-3xl font-bold tracking-tight text-brand-brown sm:text-4xl">
                  50<span className="text-brand-brown/35"> / </span>20<span className="text-brand-brown/35"> / </span>30
                </p>
                <div className="mt-3 flex h-2.5 gap-1" aria-hidden="true">
                  {PAY.map((s, i) => (
                    <motion.span
                      key={s.percent}
                      style={{ flexBasis: `${s.percent}%` }}
                      className={`h-full origin-left rounded-full ${s.color}`}
                      initial={reduce ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.3 + i * 0.3, ease: softEase }}
                    />
                  ))}
                </div>
                <ul className="mt-3 space-y-1">
                  {PAY.map((s, i) => (
                    <li key={s.percent} className="flex items-center gap-2 text-xs text-brand-brown/75">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${s.color}`} />
                      <span className="w-9 font-bold tabular-nums text-brand-brown">{percent(s.percent)}</span>
                      {paySteps[i]}
                    </li>
                  ))}
                </ul>
              </div>
            </Link>
          </Tile>

          {/* 7 — Enterijer */}
          <Tile delay={0.18} className="group col-span-2 h-[280px] bg-[#2a1a0f] sm:h-[320px] lg:col-start-3 lg:row-start-3 lg:h-auto">
            <Photo src="/brvnara_photo/Ent_8.jpg" alt={t('intro.interior')} position="50% 55%" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1d120a]/90 via-[#1d120a]/40 to-transparent" />
            <div className="absolute left-5 top-5 sm:left-6 sm:top-6">
              <Label onPhoto>{t('intro.interior')}</Label>
            </div>
            <p className="absolute inset-x-5 bottom-5 max-w-md font-serif text-2xl font-bold leading-snug text-brand-cream sm:inset-x-7 sm:bottom-6 sm:text-[1.7rem]">
              {t('intro.cardCaption')}
            </p>
          </Tile>
        </div>
      </div>
    </section>
  )
}
