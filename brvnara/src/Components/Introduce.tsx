import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, FileUp, House, KeyRound, TriangleAlert } from 'lucide-react'
import { useI18n } from '../i18n/LanguageContext'
import { percent } from '../i18n/translations'
import { buildDeadline, packagePlans } from '../data/packages'
import { showsPrices } from '../lib/pricing'
import { softEase } from '../lib/motion'
import CountUp from './fx/CountUp'
import ErrorBoundary from './fx/ErrorBoundary'
import Eyebrow from './fx/Eyebrow'
import Lightbox from './Lightbox'
import TreeRings from './intro/TreeRings'
import { EXTERIOR_FULL, INTERIOR_FULL } from './intro/photos'
import { logoMask } from './process/scene'

// three.js — preuzima se tek kada se posetilac približi uvodu
const PhotoRibbon = lazy(() => import('./intro/PhotoRibbon'))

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
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 92%', 'end 62%'] })
  const words = splitHighlight(text)
  const n = words.length
  return (
    <h2
      ref={ref}
      className="max-w-[20ch] text-balance text-[2rem] font-bold leading-[1.08] tracking-tight text-brand-green sm:max-w-3xl sm:text-[2.7rem] lg:text-[3.3rem] lg:leading-[1.06]"
    >
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / n, (i + 1) / n]} highlight={w.highlight}>
          {w.text}
        </Word>
      ))}
    </h2>
  )
}

/* ---------- Delovi table ---------- */

/** Mala oznaka iznad vrednosti */
function CellLabel({ children, dark = false }: { children: string; dark?: boolean }) {
  return (
    <p
      className={`text-[10px] font-bold uppercase leading-[1.5] tracking-[0.18em] hyphens-auto [overflow-wrap:anywhere] max-[359px]:tracking-[0.08em] ${dark ? 'text-brand-cream/65' : 'text-brand-brown/60'}`}
    >
      {children}
    </p>
  )
}

const cornerArrow =
  'grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-brown text-brand-cream transition-transform duration-300 group-hover/cell:-translate-y-0.5 group-hover/cell:translate-x-0.5'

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

/** „Naš model" ↔ „Vaš projekat" — samo se smenjuje, a može i klikom */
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

  return (
    <div ref={ref}>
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
            <span className="relative inline-flex items-center gap-1.5 whitespace-nowrap">
              <o.Icon className="h-3.5 w-3.5 max-[359px]:hidden lg:max-xl:hidden" strokeWidth={2} aria-hidden="true" />
              {o.label}
            </span>
          </button>
        ))}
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
  const reduce = !!useReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const aboveRef = useRef<HTMLDivElement>(null)
  const belowRef = useRef<HTMLDivElement>(null)
  const near = useInView(heroRef, { once: true, margin: '700px 0px' })
  const [photo, setPhoto] = useState<number | null>(null)

  // Papirologija za uknjižbu je takođe u ceni
  const included = [...t('intro.included.items').split('|'), t('process.papers.title')]
  const paySteps = t('intro.pay.steps').split('|')
  const maxPrice = Math.max(...packagePlans.map((p) => p.priceValue))
  const gallery = [
    ...EXTERIOR_FULL.map((src) => ({ src, caption: t('intro.exterior') })),
    ...INTERIOR_FULL.map((src) => ({ src, caption: t('intro.interior') })),
  ]
  // Ime partnera se u tekstu istakne, na svakom jeziku
  const [before, after] = t('intro.body1').split('Jela Komerc')

  const fadeUp = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10% 0px' },
    transition: { duration: 0.8, delay, ease: softEase },
  })
  const pop = (x: number, delay: number) => ({
    initial: reduce ? false : { opacity: 0, x, scale: 0.8 },
    whileInView: { opacity: 1, x: 0, scale: 1 },
    viewport: { once: true, margin: '0px 0px -18% 0px' },
    transition: { duration: 0.8, delay, ease: softEase },
  })
  const armLabel =
    'pointer-events-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-brand-brown/12 bg-[#faf6ec]/92 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-brown shadow-[0_10px_24px_-12px_rgba(42,26,15,0.7)] max-[359px]:gap-1 max-[359px]:px-2.5 max-[359px]:tracking-[0.05em] transition-colors duration-300 hover:bg-brand-brown hover:text-brand-cream sm:h-9 sm:px-4 sm:tracking-[0.18em]'

  return (
    <section className="relative pb-20 sm:pb-28">
      {/* Scena: fotografije izlaze iz sredine — levo eksterijer, desno enterijer */}
      <div
        ref={heroRef}
        className="relative flex flex-col items-center justify-center overflow-x-clip pb-14 pt-20 sm:pt-24 lg:min-h-[min(100svh,960px)] lg:pb-16 lg:pt-28"
      >
        <TreeRings stage={stageRef} above={aboveRef} below={belowRef} still={reduce} />
        {near && (
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <PhotoRibbon
                stage={stageRef}
                above={aboveRef}
                below={belowRef}
                still={reduce}
                onOpen={(arm, i) => setPhoto(arm === 0 ? i : EXTERIOR_FULL.length + i)}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        <div className="pointer-events-none relative z-10 flex flex-col items-center px-5 text-center">
          <Eyebrow text={t('intro.eyebrow')} />
          <div ref={aboveRef} className="mt-6">
            <RevealHeadline text={t('intro.headline')} />
          </div>
        </div>

        {/* Sredina trake: znak iz kog izlaze fotografije */}
        <div
          ref={stageRef}
          className="pointer-events-none relative z-10 my-5 flex h-[210px] items-center justify-center gap-2 sm:my-8 sm:h-[200px] sm:gap-3 lg:my-7 lg:h-[196px]"
        >
          <motion.button type="button" {...pop(40, 0.35)} onClick={() => setPhoto(0)} className={armLabel}>
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
            {t('intro.exterior')}
          </motion.button>
          <motion.span
            {...pop(0, 0.1)}
            className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-brown shadow-[0_18px_40px_-14px_rgba(42,26,15,0.9),0_0_0_6px_rgba(250,246,236,0.9)] sm:h-[72px] sm:w-[72px]"
            aria-hidden="true"
          >
            {!reduce && (
              <motion.span
                className="absolute inset-0 rounded-full border border-brand-brown"
                animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            <span className="h-8 w-9 bg-brand-cream sm:h-10 sm:w-12" style={logoMask} />
          </motion.span>
          <motion.button
            type="button"
            {...pop(-40, 0.35)}
            onClick={() => setPhoto(EXTERIOR_FULL.length)}
            className={armLabel}
          >
            {t('intro.interior')}
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
          </motion.button>
        </div>

        <div ref={belowRef} className="pointer-events-none relative z-10 flex flex-col items-center px-5 text-center">
          <motion.p {...fadeUp(0.1)} className="max-w-[30rem] text-pretty text-base leading-relaxed text-brand-brown/85 sm:text-lg">
            {before}
            <strong className="font-bold text-brand-brown">Jela Komerc</strong>
            {after}
          </motion.p>
          <motion.div {...fadeUp(0.2)} className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
            <Link
              to="/modeli"
              className="group pointer-events-auto flex h-[52px] items-center gap-4 rounded-full bg-brand-brown pl-7 pr-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream shadow-[0_18px_40px_-18px_rgba(107,66,38,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#7c4e2f]"
            >
              {t('intro.cta')}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-cream text-brand-brown transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              </span>
            </Link>
            <Link
              to="/proces"
              className="group/link pointer-events-auto relative inline-flex items-center gap-2 pb-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-brown"
            >
              {t('intro.cta2')}
              <span aria-hidden="true" className="transition-transform duration-500 group-hover/link:translate-x-1">→</span>
              <span className="absolute bottom-0 left-0 h-px w-full bg-brand-brown/30" />
              <span className="absolute bottom-0 left-0 h-px w-full origin-right scale-x-0 bg-brand-brown transition-transform duration-500 group-hover/link:origin-left group-hover/link:scale-x-100" />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Tabla: rok, paketi, plaćanje, projekat i šta je uključeno */}
      <div className="relative z-10 px-5 sm:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-8% 0px' }}
          transition={{ duration: 0.9, ease: softEase }}
          className="mx-auto max-w-7xl overflow-hidden rounded-[34px] border border-brand-brown/12 bg-[#faf6ec]/90 p-2.5 shadow-[0_44px_90px_-52px_rgba(53,71,51,0.7)] backdrop-blur-sm"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {/* 1 — Rok izrade */}
            <div className="relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-[26px] bg-brand-brown p-5 text-brand-cream sm:p-6 lg:min-h-[264px]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(240,230,210,0.16),transparent_65%)]"
              />
              <CellLabel dark>{t('intro.days.label')}</CellLabel>
              <div className="relative">
                <span className="font-serif text-6xl font-bold leading-none sm:text-7xl">
                  <CountUp to={buildDeadline.days} />
                </span>
                {/* Duga reč („calendaristice") na uskom telefonu se rastavlja na kraju reda */}
                <p
                  className={`mt-1 text-[11px] font-bold uppercase text-brand-cream/75 hyphens-auto [overflow-wrap:anywhere] max-[359px]:tracking-[0.06em] sm:tracking-[0.18em] ${
                    /\S{12,}/.test(t('intro.days.unit')) ? 'tracking-[0.06em]' : 'tracking-[0.18em]'
                  }`}
                >
                  {t('intro.days.unit')}
                </p>
                <DaysTimeline days={buildDeadline.days} />
                <p className="mt-3 text-xs leading-snug text-brand-cream/65 hyphens-auto [overflow-wrap:anywhere]">{t('intro.days.text')}</p>
              </div>
            </div>

            {/* 2 — Tri paketa */}
            <Link to="/paketi" className="group/cell flex min-w-0 flex-col justify-between gap-5 p-4 sm:p-6">
              <div className="flex items-start justify-between gap-2">
                <CellLabel>{t('intro.pkg.label')}</CellLabel>
                <span className={`${cornerArrow} max-sm:hidden`}>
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
                      /\S{11,}/.test(t('price.onRequestLong')) ? 'text-[17px] max-[359px]:text-[14px]' : 'text-2xl max-[359px]:text-[19px]'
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
                <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-brown/60 underline-offset-4 group-hover/cell:underline hyphens-auto [overflow-wrap:anywhere] max-[359px]:tracking-[0.06em]">
                  {t('intro.pkg.cta')}
                </p>
              </div>
            </Link>

            {/* 3 — Plaćanje 50 / 20 / 30 */}
            <Link
              to="/paketi#rok"
              className="group/cell col-span-2 flex flex-col justify-between gap-5 border-t border-brand-brown/10 p-4 max-sm:mt-2.5 sm:col-span-1 sm:p-6 lg:border-l lg:border-t-0"
            >
              <div className="flex items-start justify-between gap-2">
                <CellLabel>{t('intro.pay.title')}</CellLabel>
                <span className={cornerArrow}>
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

            {/* 4 — Vaš projekat ili naš model */}
            <div className="col-span-2 flex min-w-0 flex-col justify-between gap-5 border-t border-brand-brown/10 p-4 sm:col-span-1 sm:border-l sm:p-6 lg:border-t-0">
              <div>
                <CellLabel>{t('intro.project.title')}</CellLabel>
                <p className="mt-3 text-[15px] font-medium leading-relaxed text-brand-brown/85">{t('intro.project.text')}</p>
              </div>
              <div className="space-y-3">
                <ProjectSwitch />
                <Link
                  to="/konfigurator"
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-brown underline-offset-4 hover:underline"
                >
                  {t('intro.project.cta')}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* 5 — Ključ u ruke: šta je uključeno */}
          <div className="mt-2.5 rounded-[26px] bg-brand-brown/[0.06] p-4 sm:p-6">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:gap-7">
              <div className="flex shrink-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-brown text-brand-cream">
                  <KeyRound className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <p className="text-base font-bold leading-snug text-brand-brown xl:max-w-[11.5rem]">{t('intro.included.title')}</p>
              </div>
              <ul className="grid flex-1 grid-cols-2 gap-x-3 gap-y-2.5 sm:grid-cols-3 xl:flex xl:flex-wrap xl:gap-x-6">
                {included.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: 0.2 + i * 0.07, ease: softEase }}
                    className="flex min-w-0 items-center gap-2 text-[13px] font-semibold leading-tight text-brand-brown hyphens-auto [overflow-wrap:anywhere] sm:text-sm"
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-brown text-brand-cream">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {item}
                  </motion.li>
                ))}
              </ul>
            </div>
            <p className="mt-4 flex items-start gap-2 border-t border-brand-brown/10 pt-3.5 text-xs leading-snug text-brand-brown/70">
              <TriangleAlert className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              {t('intro.included.note')}
            </p>
          </div>
        </motion.div>
      </div>

      <Lightbox images={gallery} index={photo} onIndex={setPhoto} onClose={() => setPhoto(null)} />
    </section>
  )
}
