import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react'
import { useLenis } from 'lenis/react'
import { softEase } from '../lib/motion'
import {
  STEPS,
  clampArea,
  clearDraft,
  getModel,
  getPackage,
  initialConfig,
  loadDraft,
  priceFor,
  saveDraft,
  stepValid,
  type ConfigState,
  type PackageId,
} from '../lib/configurator'
import { InquiryNotConfiguredError, submitInquiry, type SubmitResult } from '../lib/submitInquiry'
import { packagePlans } from '../data/packages'
import { onRequestLabel, showsPrices } from '../lib/pricing'
import SplitHeading from '../Components/fx/SplitHeading'
import Stepper from '../Components/configurator/Stepper'
import SummaryCard from '../Components/configurator/SummaryCard'
import AnimatedPrice from '../Components/configurator/AnimatedPrice'
import StepModel from '../Components/configurator/StepModel'
import StepPackage from '../Components/configurator/StepPackage'
import StepPrice from '../Components/configurator/StepPrice'
import StepWishes from '../Components/configurator/StepWishes'
import StepInquiry from '../Components/configurator/StepInquiry'
import Success from '../Components/configurator/Success'
import { IconArrow, IconBack } from '../Components/configurator/ui'

const NEXT_LABELS = ['Dalje: izbor paketa', 'Dalje: obračun cene', 'Dalje: vaše želje', 'Dalje: slanje upita', 'Pošalji upit']
const BLOCKED_HINT: Record<number, string> = {
  1: 'Izaberite model iz kataloga ili sopstveni projekat.',
  2: 'Izaberite jedan od tri paketa.',
  5: 'Popunite obavezna polja i potvrdite saglasnost.',
}

/** Početno stanje: sačuvan nacrt + izbor iz linka (?model=javor&paket=premium&m2=70) */
function initialState(params: URLSearchParams): ConfigState {
  const draft = loadDraft()
  let s: ConfigState = { ...initialConfig, ...(draft ?? {}), consent: false }
  const model = getModel(params.get('model'))
  if (model) s = { ...s, source: 'catalog', modelId: model.id, area: model.area }
  if (params.get('izvor') === 'projekat') s = { ...s, source: 'custom' }
  const pkg = params.get('paket') as PackageId | null
  if (pkg && getPackage(pkg)) s = { ...s, packageId: pkg }
  const m2 = Number(params.get('m2'))
  if (m2) s = { ...s, area: clampArea(m2) }
  // Iz mape dostave (?lokacija=Beč, Austrija)
  const loc = params.get('lokacija')?.trim()
  if (loc) s = { ...s, location: loc.slice(0, 200) }
  return s
}

export default function ConfiguratorPage() {
  const [params] = useSearchParams()
  const reduce = useReducedMotion()
  const lenis = useLenis()
  const panelRef = useRef<HTMLDivElement>(null)

  const [state, setState] = useState<ConfigState>(() => initialState(params))
  const [files, setFiles] = useState<File[]>([])
  // Sa kartice modela → odmah na paket; model + paket iz linka → na obračun
  const [step, setStep] = useState(() =>
    getModel(params.get('model')) ? (getPackage(params.get('paket') as PackageId) ? 3 : 2) : 1,
  )
  const [dir, setDir] = useState(1)
  const [showErrors, setShowErrors] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<SubmitResult | null>(null)

  useEffect(() => saveDraft(state), [state])

  const update = useCallback((patch: Partial<ConfigState>) => setState((s) => ({ ...s, ...patch })), [])

  // Najdalji korak do kog se sme: prvi koji još nije popunjen
  let maxReached = 1
  while (maxReached < STEPS.length && stepValid(maxReached, state)) maxReached++

  const scrollToPanel = () => {
    const el = panelRef.current
    if (!el) return
    if (lenis) lenis.scrollTo(el, { offset: -130 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  const go = (target: number) => {
    if (target === step || target > maxReached) return
    setDir(target > step ? 1 : -1)
    setStep(target)
    setShowErrors(false)
    setError('')
    scrollToPanel()
  }

  const submit = async () => {
    setShowErrors(true)
    if (!stepValid(5, state)) return
    setBusy(true)
    setError('')
    try {
      const result = await submitInquiry(state, files)
      clearDraft()
      setDone(result)
      window.scrollTo(0, 0)
      lenis?.scrollTo(0, { immediate: true, force: true })
    } catch (e) {
      setError(
        e instanceof InquiryNotConfiguredError
          ? 'Slanje upita trenutno nije dostupno. Molimo vas da nas kontaktirate telefonom ili e-poštom.'
          : 'Slanje nije uspelo. Proverite internet vezu i pokušajte ponovo.',
      )
    } finally {
      setBusy(false)
    }
  }

  const next = () => {
    if (!stepValid(step, state)) {
      setShowErrors(true)
      return
    }
    if (step < STEPS.length) go(step + 1)
    else void submit()
  }

  const restart = () => {
    clearDraft()
    setState(initialConfig)
    setFiles([])
    setStep(1)
    setDone(null)
    setShowErrors(false)
  }

  const canNext = stepValid(step, state)
  const plan = getPackage(state.packageId) ?? packagePlans[0]

  const slide: Variants = {
    enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 40 }),
    center: { opacity: 1, x: 0, transition: { duration: 0.45, ease: softEase } },
    exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -40, transition: { duration: 0.25 } }),
  }

  if (done)
    return (
      <div className="px-5 pb-24 pt-14 sm:px-8 sm:pb-32">
        <Success state={state} fileCount={files.length} demo={done.demo} onRestart={restart} />
      </div>
    )

  const stepProps = { state, update }

  return (
    <div className="px-5 pb-36 pt-10 sm:px-8 lg:pb-32">
      {/* Zaglavlje */}
      <header className="mx-auto max-w-3xl text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">
          Konfigurator
        </span>
        <SplitHeading
          as="h1"
          immediate
          pre="Konfigurišite"
          highlight="svoju brvnaru"
          className="mt-5 text-4xl leading-[1.05] tracking-tight text-brand-green sm:text-6xl"
        />
        <motion.p
          initial={{ opacity: 0, y: reduce ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: softEase, delay: 0.4 }}
          className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-brand-brown/80"
        >
          Izaberite model, kvadraturu i paket — cena se računa automatski. Na kraju nam pošaljite
          upit, a mi pripremamo konkretnu ponudu.
        </motion.p>
      </header>

      {/* Koraci */}
      <div className="mx-auto mt-12 max-w-3xl">
        <Stepper step={step} maxReached={maxReached} onGo={go} />
      </div>

      <div className="mx-auto mt-12 grid max-w-7xl items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Glavni panel */}
        <div
          ref={panelRef}
          className="min-w-0 rounded-[34px] border border-brand-brown/12 bg-[#faf6ec]/60 p-5 shadow-[0_30px_80px_-50px_rgba(53,71,51,0.6)] backdrop-blur-md sm:p-8 lg:p-10"
        >
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div key={step} custom={dir} variants={slide} initial="enter" animate="center" exit="exit">
              {step === 1 && <StepModel {...stepProps} files={files} setFiles={setFiles} />}
              {step === 2 && <StepPackage {...stepProps} />}
              {step === 3 && <StepPrice {...stepProps} />}
              {step === 4 && <StepWishes {...stepProps} files={files} setFiles={setFiles} />}
              {step === 5 && (
                <StepInquiry
                  {...stepProps}
                  files={files}
                  setFiles={setFiles}
                  onGo={go}
                  showErrors={showErrors}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {(error || (showErrors && !canNext && BLOCKED_HINT[step])) && (
            <p role="alert" className="mt-6 rounded-2xl border border-[#b4472f]/30 bg-[#b4472f]/[0.06] px-4 py-3 text-sm font-semibold text-[#8f3a26]">
              {error || BLOCKED_HINT[step]}
            </p>
          )}

          {/* Navigacija (desktop) */}
          <div className="mt-10 hidden items-center justify-between gap-4 border-t border-brand-brown/10 pt-6 lg:flex">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => go(step - 1)}
                className="flex h-12 cursor-pointer items-center gap-2 rounded-full border border-brand-brown/25 px-5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown transition hover:bg-brand-brown/5"
              >
                <IconBack /> Nazad
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={next}
              disabled={busy}
              aria-disabled={!canNext}
              className={`group flex h-12 cursor-pointer items-center gap-2.5 rounded-full px-7 text-[11px] font-bold uppercase tracking-[0.16em] transition-all duration-300 ${
                canNext
                  ? 'bg-brand-brown text-brand-cream hover:-translate-y-0.5 hover:bg-[#7c4e2f] hover:shadow-[0_16px_34px_-14px_rgba(107,66,38,0.9)]'
                  : 'bg-brand-brown/30 text-brand-cream'
              }`}
            >
              {busy ? 'Slanje…' : NEXT_LABELS[step - 1]}
              {!busy && <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />}
            </button>
          </div>
        </div>

        {/* Rezime (desktop) */}
        <aside className="sticky top-28 hidden lg:block">
          <SummaryCard
            state={state}
            step={step}
            fileCount={files.length}
            onGo={go}
            onNext={next}
            nextLabel={NEXT_LABELS[step - 1]}
            nextDisabled={false}
            busy={busy}
          />
        </aside>
      </div>

      {/* Donja traka (telefon/tablet): cena + navigacija */}
      <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3 rounded-[26px] border border-[#4a2d19] bg-brand-brown p-2.5 pl-4 text-brand-cream shadow-[0_20px_50px_-16px_rgba(28,18,10,0.7)]">
          {step > 1 && (
            <button
              type="button"
              onClick={() => go(step - 1)}
              aria-label="Nazad"
              className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-brand-cream/10"
            >
              <IconBack />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[10px] font-bold uppercase tracking-[0.18em] text-brand-cream/55">
              {state.area} m² · {plan.name}
              {!state.packageId && ' (od)'}
            </div>
            <div className="font-serif text-xl font-bold leading-tight">
              {showsPrices() ? <AnimatedPrice value={priceFor(state.area, plan)} /> : onRequestLabel(true)}
            </div>
          </div>
          <button
            type="button"
            onClick={next}
            disabled={busy}
            className={`flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-5 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
              canNext ? 'bg-brand-cream text-brand-brown' : 'bg-brand-cream/30 text-brand-cream'
            }`}
          >
            {busy ? 'Slanje…' : step === STEPS.length ? 'Pošalji' : 'Dalje'}
            {!busy && <IconArrow className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}
