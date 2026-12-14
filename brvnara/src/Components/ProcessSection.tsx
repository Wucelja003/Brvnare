import { useRef, type ComponentType, type SVGProps } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { ArrowUpRight, CalendarClock, Calculator, FileUp, Layers, Wallet, type LucideIcon } from 'lucide-react'
import { useI18n } from '../i18n/LanguageContext'
import { useIsDesktop } from '../lib/motion'
import SplitHeading from './fx/SplitHeading'
import Eyebrow from './fx/Eyebrow'
import ConsultVisual from './process/ConsultVisual'
import DesignVisual from './process/DesignVisual'
import BuildVisual from './process/BuildVisual'
import InteriorVisual from './process/InteriorVisual'
import HandoverVisual from './process/HandoverVisual'

const iconBase: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const ConsultIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconBase} {...p}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
)
const DesignIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconBase} {...p}>
    <path d="m12 19 7-7 3 3-7 7-3-3z" />
    <path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="m2 2 7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </svg>
)
const BuildIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconBase} {...p}>
    <path d="m15 12-8.5 8.5a2.12 2.12 0 1 1-3-3L12 9" />
    <path d="M17.64 15 22 10.64" />
    <path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h.86c.85 0 1.65.33 2.25.93l1.25 1.25" />
  </svg>
)
const InteriorIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconBase} {...p}>
    <path d="M5 11a2 2 0 0 0-2 2v3h18v-3a2 2 0 0 0-2-2V8a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3z" />
    <path d="M7 11V9a1 1 0 0 1 1-1h3v3M13 11V8h3a1 1 0 0 1 1 1v2" />
    <path d="M4 16v3M20 16v3" />
  </svg>
)
const KeyIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconBase} {...p}>
    <circle cx="7.5" cy="15.5" r="4.5" />
    <path d="m21 2-9.6 9.6" />
    <path d="m15.5 7.5 3 3L22 7l-3-3" />
  </svg>
)

const ClockIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconBase} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)

type Phase = 'prep' | 'build' | 'move'

// Svaki korak ima svoju interaktivnu mini-animaciju i „Dobro je da znate" sa linkom
const steps: {
  key: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
  Visual: ComponentType
  phase: Phase
  note: { Icon: LucideIcon; kind: 'text' | 'chips'; to: string }
}[] = [
  { key: 'step1', Icon: ConsultIcon, Visual: ConsultVisual, phase: 'prep', note: { Icon: Calculator, kind: 'text', to: '/konfigurator' } },
  { key: 'step2', Icon: DesignIcon, Visual: DesignVisual, phase: 'prep', note: { Icon: FileUp, kind: 'text', to: '/konfigurator' } },
  { key: 'step3', Icon: BuildIcon, Visual: BuildVisual, phase: 'build', note: { Icon: CalendarClock, kind: 'chips', to: '/paketi#rok' } },
  { key: 'step4', Icon: InteriorIcon, Visual: InteriorVisual, phase: 'build', note: { Icon: Layers, kind: 'text', to: '/paketi#specifikacija' } },
  { key: 'step5', Icon: KeyIcon, Visual: HandoverVisual, phase: 'move', note: { Icon: Wallet, kind: 'chips', to: '/paketi#placanje' } },
]

function StepCard({
  step,
  index,
  total,
  progress,
  stacked,
}: {
  step: (typeof steps)[number]
  index: number
  total: number
  progress: MotionValue<number>
  /** kartice se slažu jedna preko druge (samo na većim ekranima) */
  stacked: boolean
}) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const last = index === total - 1
  const num = String(index + 1).padStart(2, '0')

  // Prethodne kartice se blago smanje i zatamne dok nove klize preko njih
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.045])
  const shade = useTransform(
    progress,
    [index / total, Math.min(1, (index + 1) / total)],
    [0, last ? 0 : 0.14],
  )
  const points = t(`process.${step.key}.points`).split('|')
  const { note } = step
  const NoteIcon = note.Icon

  const tone = last
    ? {
        muted: 'text-brand-cream/55',
        line: 'border-brand-cream/15',
        chip: 'bg-brand-cream/12 text-brand-cream',
        box: 'bg-brand-cream/[0.08] ring-1 ring-brand-cream/10',
        icon: 'bg-brand-cream text-brand-brown',
        check: 'bg-brand-cream text-brand-brown',
        barOn: 'bg-brand-cream',
        barOff: 'bg-brand-cream/20',
      }
    : {
        muted: 'text-brand-brown/55',
        line: 'border-brand-brown/12',
        chip: 'bg-brand-brown/[0.07] text-brand-brown',
        box: 'bg-white/60 ring-1 ring-brand-brown/10',
        icon: 'bg-brand-brown text-brand-cream',
        check: 'bg-brand-brown text-brand-cream',
        barOn: 'bg-brand-brown',
        barOff: 'bg-brand-brown/15',
      }

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-12% 0px' },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
  })

  return (
    <div className={stacked ? 'sticky top-28 flex h-[82svh] items-start' : 'mb-5 last:mb-0'}>
      <motion.article
        style={stacked ? (reduce ? { top: index * 22 } : { top: index * 22, scale }) : undefined}
        className={`relative grid w-full grid-cols-[minmax(0,1fr)] origin-top overflow-hidden rounded-[34px] border shadow-[0_-26px_60px_-36px_rgba(53,71,51,0.45),0_44px_90px_-52px_rgba(53,71,51,0.7)] lg:h-[min(calc(100svh-180px),580px)] lg:grid-cols-[1fr_1.05fr] ${
          last
            ? 'border-[#4a2d19] bg-brand-brown text-brand-cream'
            : 'border-brand-brown/12 bg-[#faf6ec] text-brand-brown'
        }`}
      >
        {/* Interaktivna mini-animacija (na telefonu gore) */}
        <div
          className={`relative order-first m-2 h-[250px] overflow-hidden rounded-[26px] p-2 sm:m-2.5 sm:h-[300px] sm:p-3 lg:order-none lg:col-start-2 lg:row-start-1 lg:m-3 lg:h-auto lg:p-5 ${
            last
              ? 'bg-[radial-gradient(120%_90%_at_70%_0%,#7a4a2a_0%,#4a2d19_60%,#3a2313_100%)]'
              : 'bg-[radial-gradient(rgba(107,66,38,0.13)_1px,transparent_1px),linear-gradient(160deg,#efe2c8,#e2cda8)] bg-[size:14px_14px,100%_100%]'
          }`}
        >
          <step.Visual />
        </div>

        {/* Sadržaj */}
        <div className="relative flex min-h-0 flex-col px-6 pb-6 pt-4 sm:px-9 sm:pb-9 sm:pt-6 lg:col-start-1 lg:row-start-1 lg:px-10 lg:py-8 xl:px-12">
          {/* Broj koraka, faza i napredak */}
          <div className="flex items-end justify-between gap-4">
            <div className="flex items-end gap-2">
              <span className="font-serif text-6xl font-bold leading-[0.78] tracking-tight sm:text-7xl">{num}</span>
              <span className={`pb-0.5 text-xs font-bold tabular-nums ${tone.muted}`}>
                / {String(total).padStart(2, '0')}
              </span>
            </div>
            <div className="flex flex-col items-end gap-2">
              {/* Na vrlo uskom telefonu duga faza („Przygotowanie") staje samo bez ikone */}
              <span className={`inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-[10px] font-bold uppercase tracking-[0.16em] max-[359px]:py-1.5 max-[359px]:pl-3 max-[359px]:tracking-[0.06em] ${tone.chip}`}>
                <span className={`grid h-6 w-6 place-items-center rounded-full max-[359px]:hidden ${tone.icon}`}>
                  <step.Icon className="h-3.5 w-3.5" />
                </span>
                {t(`process.phase.${step.phase}`)}
              </span>
              <span className="flex gap-1" aria-label={`${t('process.step')} ${index + 1} / ${total}`}>
                {Array.from({ length: total }, (_, i) => (
                  <span
                    key={i}
                    className={`h-1 rounded-full transition-all ${i === index ? 'w-7' : 'w-3.5'} ${
                      i <= index ? tone.barOn : tone.barOff
                    }`}
                  />
                ))}
              </span>
            </div>
          </div>

          <h3 className={`mt-5 text-3xl leading-tight sm:text-4xl ${last ? 'text-brand-cream' : 'text-brand-green'}`}>
            {t(`process.${step.key}.title`)}
          </h3>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed opacity-80">{t(`process.${step.key}.desc`)}</p>

          {/* Šta radimo */}
          <p className={`mt-5 text-[10px] font-bold uppercase tracking-[0.2em] ${tone.muted}`}>
            {t('process.pointsTitle')}
          </p>
          <ol className={`mt-1.5 border-t ${tone.line}`}>
            {points.map((point, i) => (
              <motion.li
                key={point}
                {...rise(0.1 + i * 0.08)}
                className={`group/pt flex items-center gap-4 border-b py-2.5 text-[15px] font-semibold ${tone.line}`}
              >
                <span className={`w-5 shrink-0 font-serif text-sm tabular-nums ${tone.muted}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex-1 leading-snug transition-transform duration-300 group-hover/pt:translate-x-1">
                  {point}
                </span>
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${tone.check}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-2.5" aria-hidden="true">
                    <path d="M4 12l5 5L20 6" />
                  </svg>
                </span>
              </motion.li>
            ))}
          </ol>

          {/* Dobro je da znate */}
          <motion.div {...rise(0.35)} className="mt-auto pt-5">
            <div className={`flex items-start gap-3 rounded-2xl p-3.5 ${tone.box}`}>
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone.icon}`}>
                <NoteIcon className="h-[18px] w-[18px]" strokeWidth={1.9} />
              </span>
              <div className="min-w-0 flex-1">
                <p className={`text-[10px] font-bold uppercase tracking-[0.18em] ${tone.muted}`}>{t('process.noteTitle')}</p>
                {note.kind === 'text' ? (
                  <p className="mt-1 text-sm font-medium leading-snug">{t(`process.${step.key}.note`)}</p>
                ) : (
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {t(`process.${step.key}.chips`)
                      .split('|')
                      .map((chip) => (
                        <li key={chip} className={`rounded-full px-2.5 py-1 text-[12px] font-semibold leading-tight ${tone.chip}`}>
                          {chip}
                        </li>
                      ))}
                  </ul>
                )}
                <Link
                  to={note.to}
                  className="group/nl mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] underline-offset-4 hover:underline"
                >
                  {t(`process.${step.key}.link`)}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/nl:-translate-y-0.5 group-hover/nl:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Zatamnjenje kada je kartica prekrivena */}
        {stacked && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: shade }}
            className="pointer-events-none absolute inset-0 bg-[#2a1a0f]"
          />
        )}
      </motion.article>
    </div>
  )
}

export default function ProcessSection({ viewAllHref }: { viewAllHref?: string }) {
  const { t } = useI18n()
  const stackRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  })
  // Slaganje kartica samo kada je ekran dovoljno velik da cela kartica stane
  const stacked = useIsDesktop('(min-width: 1024px) and (min-height: 700px)')

  return (
    <section className="relative px-5 py-20 sm:px-8 sm:py-28">
      {/* Zaglavlje */}
      <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
        <Eyebrow text={t('process.eyebrow')} />
        <SplitHeading
          pre={t('process.titlePre')}
          highlight={t('process.titleHighlight')}
          image="/brvnara_photo/Photo_4.jpg"
          imagePosition="50% 35%"
          className="mt-6 text-[2.6rem] leading-[1] tracking-[-0.02em] text-brand-green sm:text-6xl lg:text-[4.4rem]"
        />
        <p className="mx-auto mt-5 max-w-xl leading-relaxed text-brand-brown/80">
          {t('process.subtitle')}
        </p>
        <Link
          to="/paketi#rok"
          className="mt-6 inline-flex items-center gap-3 rounded-full border border-brand-brown/15 bg-[#faf6ec]/80 py-2 pl-2 pr-5 text-left backdrop-blur-sm transition-colors hover:border-brand-brown/35"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-brown text-brand-cream">
            <ClockIcon className="h-4 w-4" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold text-brand-brown">{t('process.deadline')}</span>
            <span className="block text-xs text-brand-brown/60">{t('process.deadlineNote')}</span>
          </span>
        </Link>
      </div>

      {/* Kartice koje se slažu jedna preko druge dok se skroluje */}
      <div ref={stackRef} className="relative mx-auto max-w-6xl">
        {steps.map((step, i) => (
          <StepCard
            key={step.key}
            step={step}
            index={i}
            total={steps.length}
            progress={scrollYProgress}
            stacked={stacked}
          />
        ))}
      </div>

      {viewAllHref && (
        <div className="mt-6 text-center">
          <Link
            to={viewAllHref}
            className="group inline-flex h-[52px] items-center gap-4 rounded-full border border-brand-brown/25 bg-[#faf6ec]/70 pl-6 pr-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-brown/50"
          >
            {t('process.viewAll')}
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-brown text-brand-cream transition-transform duration-300 group-hover:translate-x-0.5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </div>
      )}
    </section>
  )
}
