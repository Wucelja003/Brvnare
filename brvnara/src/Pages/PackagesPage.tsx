import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react'
import { useLenis } from 'lenis/react'
import { softEase } from '../lib/motion'
import { showsPrices } from '../lib/pricing'
import SplitHeading from '../Components/fx/SplitHeading'
import PackageComparison from '../Components/PackageComparison'
import PackageSpecList from '../Components/PackageSpecList'
import PricingNote, { ImportantNote } from '../Components/PricingNote'
import ClosingCta from '../Components/ClosingCta'
import BuildDeadline from '../Components/BuildDeadline'
import PaymentSchedule from '../Components/PaymentSchedule'
import {
  packagePlans,
  priceFactors,
  type PackagePlan,
} from '../data/packages'
import { useI18n } from '../i18n/LanguageContext'

function Check({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 12l5 5L20 6" />
    </svg>
  )
}

const ico = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}
const HouseIcon = ({ className = '' }) => (
  <svg {...ico} className={className}>
    <path d="M3 11 12 4l9 7" />
    <path d="M5 10v10h14V10" />
    <path d="M10 20v-5h4v5" />
  </svg>
)
const AreaIcon = ({ className = '' }) => (
  <svg {...ico} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M3 9h4M3 15h4M9 3v4M15 3v4" />
  </svg>
)
const LayersIcon = ({ className = '' }) => (
  <svg {...ico} className={className}>
    <path d="m12 3 9 5-9 5-9-5 9-5z" />
    <path d="m3 13 9 5 9-5" />
  </svg>
)
const DocIcon = ({ className = '' }) => (
  <svg {...ico} className={className}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
)
const PencilIcon = ({ className = '' }) => (
  <svg {...ico} className={className}>
    <path d="M4 20h4L19 9l-4-4L4 16z" />
    <path d="m13.5 6.5 4 4" />
  </svg>
)
const CameraIcon = ({ className = '' }) => (
  <svg {...ico} className={className}>
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
)
const BulbIcon = ({ className = '' }) => (
  <svg {...ico} className={className}>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z" />
  </svg>
)

const ownProject = [
  { label: 'packages.own.project', Icon: DocIcon },
  { label: 'packages.own.sketch', Icon: PencilIcon },
  { label: 'packages.own.photo', Icon: CameraIcon },
  { label: 'packages.own.concept', Icon: BulbIcon },
]

/** Naziv paketa istaknut u tekstu */
const Pkg = ({ children }: { children: ReactNode }) => (
  <span className="font-semibold tracking-[0.06em] text-brand-brown">{children}</span>
)

/** Nazivi paketa (STANDARD, PREMIUM, LUX) istaknuti u prevedenom tekstu */
const withPackages = (text: string) =>
  text.split(/(STANDARD|PREMIUM|LUX)/).map((part, i) => (i % 2 ? <Pkg key={i}>{part}</Pkg> : part))

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: softEase } },
}

// Tekst koraka je u prevodima: packages.step.{id}.title / .text / .chips (odvojeno sa |) / .link
const configSteps = [
  { id: 'model', Icon: HouseIcon, to: '/modeli' },
  { id: 'area', Icon: AreaIcon, to: '/konfigurator' },
  { id: 'package', Icon: LayersIcon, to: '#poredjenje' },
]

export default function PackagesPage() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const lenis = useLenis()
  const [specTab, setSpecTab] = useState<PackagePlan['id']>('standard')
  const activeSpec = packagePlans.find((p) => p.id === specTab)!
  const openSpec = (id: PackagePlan['id']) => {
    setSpecTab(id)
    goTo('#specifikacija')
  }
  const goTo = (hash: string) => {
    const el = document.querySelector<HTMLElement>(hash)
    if (!el) return
    if (lenis) lenis.scrollTo(el, { offset: -100 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  // Dolazak sa linka tipa /paketi#poredjenje
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const t = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(hash)
      if (!el) return
      if (lenis) lenis.scrollTo(el, { offset: -100, immediate: true, force: true })
      else el.scrollIntoView()
    }, 150)
    return () => window.clearTimeout(t)
  }, [hash, lenis])
  const reveal = reduce
    ? {}
    : {
        variants: fadeUp,
        initial: 'hidden' as const,
        whileInView: 'show' as const,
        viewport: { once: true, margin: '-70px' },
      }

  return (
    <div className="px-5 pb-24 pt-10 sm:px-8 sm:pb-32">
      {/* Zaglavlje strane — tekst klijenta */}
      <header className="mx-auto max-w-4xl text-center">
        <motion.span
          {...reveal}
          className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown"
        >
          {t('packagesPage.eyebrow')}
        </motion.span>
        <SplitHeading
          as="h1"
          immediate
          pre={t('packagesPage.titlePre')}
          highlight={t('packagesPage.titleHighlight')}
          className="mt-5 text-4xl leading-[1.06] tracking-tight text-brand-green sm:text-[3.4rem] lg:text-6xl"
        />
        <motion.p
          {...reveal}
          className="mx-auto mt-7 max-w-3xl text-lg leading-relaxed text-brand-brown/85"
        >
          {t('packages.lead')}
        </motion.p>
        <motion.p
          {...reveal}
          className="mx-auto mt-4 max-w-3xl leading-relaxed text-brand-brown/75"
        >
          {withPackages(t('packages.lead2'))}
        </motion.p>
      </header>

      {/* Izaberite model, kvadraturu i paket opreme */}
      <section className="mx-auto mt-16 max-w-6xl sm:mt-20">
        <motion.div {...reveal} className="text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">
            {t('packages.stepsEyebrow')}
          </span>
          <h2 className="mt-3 text-3xl tracking-tight text-brand-green sm:text-4xl">
            {t('packages.stepsTitle')}
          </h2>
        </motion.div>

        <div className="relative mt-10 grid gap-4 md:grid-cols-3">
          {/* Isprekidana linija koja spaja korake (desktop) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[16%] right-[16%] top-[46px] hidden border-t border-dashed border-brand-brown/25 md:block"
          />
          {configSteps.map((step, i) => (
            <motion.div
              key={step.id}
              {...(reduce
                ? {}
                : {
                    variants: fadeUp,
                    initial: 'hidden' as const,
                    whileInView: 'show' as const,
                    viewport: { once: true, margin: '-70px' },
                    transition: { delay: i * 0.1 },
                  })}
              className="relative flex flex-col items-center rounded-[28px] border border-brand-brown/12 bg-[#faf6ec]/75 px-6 pb-7 pt-6 text-center shadow-[0_22px_54px_-36px_rgba(53,71,51,0.55)] backdrop-blur-sm"
            >
              <span className="relative grid h-[58px] w-[58px] place-items-center rounded-full border border-brand-brown/20 bg-brand-cream text-brand-brown">
                <step.Icon className="h-6 w-6" />
                <span className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-brand-brown text-[10px] font-bold text-brand-cream">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-5 text-2xl text-brand-green">{t(`packages.step.${step.id}.title`)}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-brand-brown/75">
                {t(`packages.step.${step.id}.text`)}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                {t(`packages.step.${step.id}.chips`).split('|').map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-brand-brown/20 px-3 py-1 text-[11px] font-semibold tracking-wide text-brand-brown/80"
                  >
                    {c}
                  </span>
                ))}
              </div>
              {step.to.startsWith('#') ? (
                <button
                  type="button"
                  onClick={() => goTo(step.to)}
                  className="mt-5 cursor-pointer text-xs font-bold uppercase tracking-[0.16em] text-brand-brown underline-offset-4 hover:underline"
                >
                  {t(`packages.step.${step.id}.link`)}
                </button>
              ) : (
                <Link
                  to={step.to}
                  className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-brand-brown underline-offset-4 hover:underline"
                >
                  {t(`packages.step.${step.id}.link`)}
                </Link>
              )}
            </motion.div>
          ))}
        </div>

        <motion.div {...reveal} className="mt-8 flex justify-center">
          <Link
            to="/konfigurator"
            className="group flex h-[56px] items-center gap-4 rounded-full bg-brand-brown pl-8 pr-2 text-[12px] font-bold uppercase tracking-[0.16em] text-brand-cream shadow-[0_20px_44px_-18px_rgba(107,66,38,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#7c4e2f]"
          >
            {t('packages.startConfigurator')}
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-cream text-brand-brown transition-transform duration-300 group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </motion.div>

        {/* Vaš projekat */}
        <motion.div
          {...reveal}
          className="mt-5 grid items-center gap-8 overflow-hidden rounded-[30px] border border-[#4a2d19] bg-brand-brown p-7 shadow-[0_36px_80px_-38px_rgba(74,45,25,0.75)] sm:p-9 lg:grid-cols-[1.2fr_1fr]"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-cream/55">
              {t('packages.own.eyebrow')}
            </span>
            <h2 className="mt-3 text-2xl text-brand-cream sm:text-3xl">
              {t('packages.own.title')}
            </h2>
            <p className="mt-3 max-w-xl leading-relaxed text-brand-cream/75">
              {t('packages.own.text')}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/konfigurator?izvor=projekat"
                className="group flex h-12 items-center gap-2.5 rounded-full bg-brand-cream px-6 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-12px_rgba(0,0,0,0.45)]"
              >
                {t('models.sendProject')}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
              <Link
                to="/modeli"
                className="flex h-12 items-center rounded-full border border-brand-cream/30 px-6 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream transition-colors duration-300 hover:bg-brand-cream/10"
              >
                {t('packages.own.catalog')}
              </Link>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {ownProject.map(({ label, Icon }) => (
              // Na telefonu ikonica ide iznad reči, da i duže reči („Elképzelés", „Skitseforslag") stanu
              <li
                key={label}
                className="flex min-w-0 flex-col items-start gap-2.5 rounded-2xl border border-brand-cream/15 bg-brand-cream/[0.07] px-4 py-4 text-sm font-semibold text-brand-cream hyphens-auto [overflow-wrap:anywhere] sm:flex-row sm:items-center sm:gap-3"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-cream/15">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                {t(label)}
              </li>
            ))}
          </ul>
        </motion.div>
      </section>

      {/* Naslov paketa */}
      <motion.div
        {...reveal}
        id="paketi-lista"
        className="mx-auto mt-24 max-w-2xl scroll-mt-28 text-center sm:mt-32"
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">
          {t('packages.listEyebrow')}
        </span>
        <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-green sm:text-4xl">
          {t('packages.listTitle')}
        </h2>
        <p className="mt-4 leading-relaxed text-brand-brown/80">
          {t('packages.listText')}
        </p>
      </motion.div>

      {/* Tri paketa */}
      <section className="mx-auto mt-12 grid max-w-6xl gap-5 lg:grid-cols-3">
        {packagePlans.map((plan, i) => (
          <motion.article
            key={plan.id}
            id={`paket-${plan.id}`}
            {...(reduce
              ? {}
              : {
                  variants: fadeUp,
                  initial: 'hidden' as const,
                  whileInView: 'show' as const,
                  viewport: { once: true, margin: '-70px' },
                  transition: { delay: i * 0.08 },
                })}
            className={`relative flex scroll-mt-28 flex-col rounded-[30px] border p-7 backdrop-blur-sm transition-transform duration-500 hover:-translate-y-1.5 sm:p-8 ${
              plan.highlight
                ? 'border-[#4a2d19] bg-brand-brown shadow-[0_36px_80px_-34px_rgba(74,45,25,0.75)]'
                : 'border-brand-brown/12 bg-[#faf6ec]/75 shadow-[0_22px_54px_-32px_rgba(53,71,51,0.55)]'
            }`}
          >
            {plan.badge && (
              <span
                className={`absolute -top-3 left-8 rounded-full px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] ${
                  plan.highlight
                    ? 'bg-brand-cream text-brand-brown'
                    : 'bg-brand-brown text-brand-cream'
                }`}
              >
                {plan.badge}
              </span>
            )}

            <h3
              className={`text-2xl font-bold uppercase tracking-[0.06em] ${
                plan.highlight ? 'text-brand-cream' : 'text-brand-green'
              }`}
            >
              {plan.name}
            </h3>
            <p
              className={`mt-2 text-sm leading-relaxed lg:min-h-[4.1rem] ${
                plan.highlight ? 'text-brand-cream/70' : 'text-brand-brown/70'
              }`}
            >
              {plan.tagline}
            </p>

            <div className="mt-7 flex flex-wrap items-end gap-x-2 gap-y-1">
              <span
                className={`font-bold leading-none ${
                  // „Na upit" je na nekim jezicima dugačko i mora da stane u karticu
                  showsPrices() ? 'whitespace-nowrap text-4xl' : 'text-3xl'
                } ${
                  plan.highlight ? 'text-brand-cream' : 'text-brand-brown'
                }`}
              >
                {plan.pricePerM2}
              </span>
              {showsPrices() && (
                <span
                  className={`pb-1 text-xs ${
                    plan.highlight ? 'text-brand-cream/55' : 'text-brand-brown/50'
                  }`}
                >
                  {plan.priceNote}
                </span>
              )}
            </div>
            {/* Važna napomena — odmah ispod cene paketa */}
            <div className="mt-5">
              <ImportantNote dark={plan.highlight} onShowIncluded={() => goTo('#ukljuceno')} />
            </div>

            <div
              className={`mt-6 rounded-2xl px-4 pb-3 pt-2.5 ${
                plan.highlight ? 'bg-brand-cream/10' : 'bg-brand-brown/[0.06]'
              }`}
            >
              <div
                className={`text-center text-[9px] font-bold uppercase tracking-[0.18em] ${
                  plan.highlight ? 'text-brand-cream/45' : 'text-brand-brown/40'
                }`}
              >
                {t('packagesPage.insulation')}
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
              {plan.stats.map(({ label: k, value: v }) => (
                <div key={k}>
                  <div
                    className={`text-[9px] font-bold uppercase tracking-[0.14em] ${
                      plan.highlight
                        ? 'text-brand-cream/50'
                        : 'text-brand-brown/45'
                    }`}
                  >
                    {k}
                  </div>
                  <div
                    className={`mt-1 text-sm font-bold leading-tight ${
                      plan.highlight ? 'text-brand-cream' : 'text-brand-brown'
                    }`}
                  >
                    {v}
                  </div>
                </div>
              ))}
              </div>
            </div>

            <ul className="mt-7 flex-1 space-y-3">
              {plan.features.map((f) => (
                <li
                  key={f}
                  className={`flex items-start gap-3 text-sm leading-relaxed ${
                    plan.highlight
                      ? 'text-brand-cream/85'
                      : 'text-brand-brown/80'
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                      plan.highlight
                        ? 'bg-brand-cream/15 text-brand-cream'
                        : 'bg-brand-brown/10 text-brand-brown'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  {f}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => openSpec(plan.id)}
              className={`mt-8 flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full text-[11px] font-bold uppercase tracking-[0.16em] transition-all duration-300 hover:-translate-y-0.5 ${
                plan.highlight
                  ? 'bg-brand-cream text-brand-brown hover:shadow-[0_16px_36px_-12px_rgba(0,0,0,0.45)]'
                  : 'bg-brand-brown text-brand-cream hover:bg-[#7c4e2f]'
              }`}
            >
              {t('packages.fullSpec')}
              <span aria-hidden="true">↓</span>
            </button>
            <Link
              to={`/konfigurator?paket=${plan.id}`}
              className={`mt-3 text-center text-[11px] font-bold uppercase tracking-[0.16em] underline-offset-4 hover:underline ${
                plan.highlight ? 'text-brand-cream/80' : 'text-brand-brown/75'
              }`}
            >
              {t('packages.chooseInConfigurator')}
            </Link>
          </motion.article>
        ))}
      </section>

      {/* Šta je uključeno u cenu — posebno istaknuto, odmah ispod cena */}
      <motion.section {...reveal} id="ukljuceno" className="mx-auto mt-20 max-w-6xl scroll-mt-28 sm:mt-24">
        <PricingNote />
      </motion.section>

      {/* Rokovi i način plaćanja — posebna sekcija */}
      <section id="rok" className="mx-auto mt-24 max-w-6xl scroll-mt-28 sm:mt-28">
        <motion.div {...reveal} className="mx-auto max-w-2xl text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">
            {t('packages.deadlineEyebrow')}
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-green sm:text-4xl">
            {t('packages.deadlineTitle')}
          </h2>
          <p className="mt-4 leading-relaxed text-brand-brown/80">
            {t('packages.deadlineText')}
          </p>
        </motion.div>
        <motion.div {...reveal} className="mt-10">
          <BuildDeadline />
        </motion.div>
        <motion.div {...reveal} id="placanje" className="mt-5 scroll-mt-28">
          <PaymentSchedule />
        </motion.div>
      </section>

      {/* Tabela za poređenje — posebno istaknuta */}
      <section id="poredjenje" className="mx-auto mt-24 max-w-6xl scroll-mt-28 sm:mt-28">
        <motion.div {...reveal} className="mx-auto max-w-2xl text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">
            {t('packages.compareEyebrow')}
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-green sm:text-4xl">
            {t('packages.compareTitle')}
          </h2>
          <p className="mt-4 leading-relaxed text-brand-brown/80">
            {withPackages(t('packages.compareText'))}
          </p>
        </motion.div>
        <div className="mt-10">
          <PackageComparison />
        </div>
        <p className="mt-5 text-center text-sm text-brand-brown/60">
          {t('packages.compareBelow')}
        </p>
      </section>

      {/* Kompletna specifikacija — tačan sadržaj svakog paketa */}
      <section id="specifikacija" className="mx-auto mt-24 max-w-6xl scroll-mt-28 sm:mt-32">
        <motion.div {...reveal} className="text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">
            {t('packages.fullSpec')}
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-green sm:text-4xl">
            {t('packages.specTitle')}
          </h2>
        </motion.div>

        {/* Tabovi za izbor paketa */}
        <div className="mt-8 flex justify-center">
          <div
            role="tablist"
            aria-label={t('packages.tabsAria')}
            className="grid w-full max-w-md grid-cols-3 gap-1 rounded-full border border-brand-brown/15 bg-[#faf6ec]/85 p-1.5 shadow-[0_14px_34px_-20px_rgba(53,71,51,0.55)] backdrop-blur-xl"
          >
            {packagePlans.map((plan) => {
              const active = plan.id === specTab
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSpecTab(plan.id)}
                  className={`relative h-11 cursor-pointer rounded-full font-serif text-sm font-bold uppercase tracking-[0.08em] transition-colors duration-300 ${
                    active ? 'text-brand-cream' : 'text-brand-brown/70 hover:text-brand-brown'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="spec-tab"
                      transition={{ duration: reduce ? 0 : 0.4, ease: softEase }}
                      className="absolute inset-0 rounded-full bg-brand-brown"
                    />
                  )}
                  <span className="relative">{plan.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeSpec.id}
            role="tabpanel"
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -10 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: softEase }}
            className="mt-8"
          >
            {/* Uvod paketa */}
            <div className="flex flex-col gap-6 rounded-[30px] border border-[#4a2d19] bg-brand-brown p-7 text-brand-cream shadow-[0_36px_80px_-40px_rgba(74,45,25,0.75)] sm:p-9 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h3 className="text-3xl uppercase tracking-[0.06em] text-brand-cream sm:text-4xl">
                    {activeSpec.name}
                  </h3>
                  <span className="whitespace-nowrap font-serif text-2xl font-bold text-brand-cream/90">
                    {activeSpec.pricePerM2}
                    {showsPrices() && '/m²'}
                  </span>
                </div>
                <p className="mt-3 font-serif text-lg italic text-brand-cream/85">
                  {activeSpec.tagline}
                </p>
                <p className="mt-3 leading-relaxed text-brand-cream/70">
                  {activeSpec.description}
                </p>
                <div className="mt-5 max-w-xl">
                  <ImportantNote dark brief onShowIncluded={() => goTo('#ukljuceno')} />
                </div>
              </div>
              <Link
                to={`/konfigurator?paket=${activeSpec.id}`}
                className="group flex h-12 shrink-0 items-center gap-2.5 self-start rounded-full bg-brand-cream px-6 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown transition-all duration-300 hover:-translate-y-0.5 lg:self-auto"
              >
                {t('packages.offerFor', { name: activeSpec.name })}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
            </div>

            {/* Sekcije A–K */}
            <PackageSpecList specs={activeSpec.specs} className="mt-4" />
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Od čega zavisi cena */}
      <section className="mx-auto mt-24 max-w-6xl sm:mt-32">
        <motion.div {...reveal}>
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">
            {t('packages.factorsEyebrow')}
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-green sm:text-4xl">
            {t('packages.factorsTitle')}
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {priceFactors.map((f) => (
              <div
                key={f.title}
                className="rounded-[24px] border border-brand-brown/12 bg-[#faf6ec]/70 p-6 backdrop-blur-sm"
              >
                <h3 className="text-base font-bold text-brand-green">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-brown/75">
                  {f.text}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

      </section>

      {/* Završna poruka */}
      <div className="-mx-5 mt-16 sm:-mx-8 sm:mt-20">
        <ClosingCta />
      </div>
    </div>
  )
}
