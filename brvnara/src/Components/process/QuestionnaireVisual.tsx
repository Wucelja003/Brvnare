import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, animate, motion } from 'motion/react'
import { ArrowRight, Fence, Flame, Gem, House, Pencil, Phone, SendHorizontal, Thermometer, TreePine, UserRound, type LucideIcon } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageContext'
import { useCountry } from '../../i18n/country'
import { DIAL } from '../../data/countries'
import { translateText } from '../../lib/content'
import { Window } from './shared'
import { ease, logoMask, useScene } from './scene'
import HouseSketch, { type Extras, type HouseKind } from './HouseSketch'

const NO_EXTRAS: Extras = [false, false, false]
const KIND_ICONS: LucideIcon[] = [TreePine, House, Gem]
const EXTRA_ICONS: LucideIcon[] = [Fence, Flame, Thermometer]
/** Koliko koverta leti do nas (ms) */
const FLIGHT = 1000

/** Kvačica koja se iscrta olovkom */
function Tick({ reduce, className = 'h-3 w-3' }: { reduce: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <motion.path
        d="M4 12l5 5L20 6"
        fill="none"
        stroke="currentColor"
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, ease }}
      />
    </svg>
  )
}

/**
 * Korak 1 — Popunjavanje upitnika.
 * Tri kratka pitanja: posetilac bira kuću i dodatke, a skica kuće nastaje iz
 * njegovih odgovora. Na kraju upitnik u koverti odleti nama i u kući se upali
 * svetlo. Ovo je samo primer — pravi upitnik je u konfiguratoru.
 */
export default function QuestionnaireVisual() {
  const { t } = useI18n()
  const { country } = useCountry()
  const { reduce, ref, replay, run, seen, touch, touched } = useScene()
  const uid = useId()

  // 0 kuća · 1 dodaci · 2 kontakt · 3 poslato
  const [step, setStep] = useState(0)
  const [kind, setKind] = useState<HouseKind | null>(null)
  const [extras, setExtras] = useState<Extras>(NO_EXTRAS)
  const [typed, setTyped] = useState(0)
  const [arrived, setArrived] = useState(false)
  /** Odgovor uz koji stoji olovka (samo dok teče primer) */
  const [pencil, setPencil] = useState('')
  const [flight, setFlight] = useState<{ x: number[]; y: number[] } | null>(null)

  const formRef = useRef<HTMLDivElement>(null)
  const inboxRef = useRef<HTMLSpanElement>(null)
  const timers = useRef<number[]>([])
  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])
  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const questions = t('process.v0.questions').split('|')
  const kinds = t('packages.step.area.chips').split('|')
  const extraLabels = [t('details.terrace'), translateText('Kamin'), translateText('Sauna')]
  const name = t('process.v0.name')
  const phone = `${DIAL[country.code] ?? '+'} •• ••• •••`
  const total = name.length + phone.length

  /** Upitnik se spakuje u kovertu i odleti do našeg znaka na skici */
  const send = useCallback(() => {
    const root = ref.current
    const from = formRef.current?.getBoundingClientRect()
    const to = inboxRef.current?.getBoundingClientRect()
    setPencil('')
    setStep(3)
    if (reduce || !root || !from || !to) {
      setArrived(true)
      return
    }
    // Kartica može da bude umanjena dok se slaže, pa se mere preračunavaju
    const box = root.getBoundingClientRect()
    const k = box.width / root.offsetWidth || 1
    const x0 = (from.left + from.width / 2 - box.left) / k
    const y0 = (from.top + from.height / 2 - box.top) / k
    const x1 = (to.left + to.width / 2 - box.left) / k
    const y1 = (to.top + to.height / 2 - box.top) / k
    setFlight({ x: [x0, x0, (x0 + x1) / 2, x1], y: [y0, y0 - 14, Math.min(y0, y1) + Math.abs(y0 - y1) * 0.22, y1] })
    later(FLIGHT, () => {
      setArrived(true)
      setFlight(null)
    })
  }, [ref, reduce, later])

  // Primer se sam popuni kada se scena pojavi (i na „Ponovi")
  useEffect(() => {
    if (!seen) return
    clearTimers()
    later(0, () => {
      setStep(reduce ? 3 : 0)
      setKind(reduce ? 1 : null)
      setExtras(reduce ? [true, true, false] : NO_EXTRAS)
      setArrived(reduce)
      setFlight(null)
      setPencil('')
    })
    if (!reduce) {
      later(700, () => setPencil('k1'))
      later(1100, () => setKind(1))
      later(2300, () => setStep(1))
      later(2700, () => setPencil('e0'))
      later(3000, () => setExtras([true, false, false]))
      later(3400, () => setPencil('e1'))
      later(3700, () => setExtras([true, true, false]))
      later(4600, () => {
        setPencil('')
        setStep(2)
      })
      later(6500, send)
    }
    return clearTimers
  }, [seen, run, reduce, send, later, clearTimers])

  // Kontakt se ispisuje slovo po slovo
  useEffect(() => {
    if (step !== 2) return
    const anim = animate(0, total, {
      duration: reduce ? 0 : 1.3,
      delay: reduce ? 0 : 0.3,
      ease: 'linear',
      onUpdate: (v) => setTyped(Math.round(v)),
    })
    return () => anim.stop()
  }, [step, total, reduce])

  /** Posetilac preuzima: primer staje */
  const take = () => {
    clearTimers()
    setPencil('')
    touch()
  }

  const goTo = (i: number) => {
    take()
    setArrived(false)
    setFlight(null)
    setTyped(0)
    setStep(i)
  }

  const next = () => {
    if (step === 2) {
      take()
      send()
    } else goTo(step + 1)
  }

  const canNext = step !== 0 || kind !== null
  const nextLabel = step === 2 ? t('config.send') : t('config.next')

  const options =
    step === 0
      ? kinds.map((label, i) => ({
          id: `k${i}`,
          label,
          Icon: KIND_ICONS[i],
          on: kind === i,
          pick: () => {
            take()
            setKind(i as HouseKind)
            // Kratka pauza da se vidi kuća, pa sledeće pitanje
            later(1300, () => setStep((s) => (s === 0 ? 1 : s)))
          },
        }))
      : extraLabels.map((label, i) => ({
          id: `e${i}`,
          label,
          Icon: EXTRA_ICONS[i],
          on: extras[i],
          pick: () => {
            take()
            setExtras((cur) => cur.map((v, j) => (j === i ? !v : v)) as Extras)
          },
        }))

  return (
    <Window
      title={t('process.v0.window')}
      hint={seen && step < 2 && !touched ? t('process.v0.hint') : null}
      onReplay={() => {
        clearTimers()
        replay()
      }}
    >
      <div
        ref={ref}
        className="relative grid h-full grid-cols-[1.12fr_1fr] gap-2 p-2 sm:gap-3 sm:p-3 lg:grid-cols-1 lg:grid-rows-[minmax(0,1fr)_216px] lg:p-4"
      >
        {/* Upitnik */}
        <div
          ref={formRef}
          className="relative flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[14px] bg-white/75 p-2 shadow-[inset_0_0_0_1px_rgba(107,66,38,0.12)] sm:p-3 lg:p-4"
        >
          {/* Napredak: povratak na prethodno pitanje klikom */}
          <div className="flex h-6 shrink-0 items-center gap-1 lg:h-4 lg:gap-1.5">
            {questions.map((q, i) => (
              <button
                key={q}
                type="button"
                aria-label={q}
                aria-current={i === step ? 'step' : undefined}
                disabled={i >= step}
                onClick={() => goTo(i)}
                className="group/seg h-full flex-1 cursor-pointer disabled:cursor-default"
              >
                <span className="relative block h-1 overflow-hidden rounded-full bg-brand-brown/15">
                  <motion.span
                    className="absolute inset-0 origin-left rounded-full bg-brand-brown transition-colors group-enabled/seg:group-hover/seg:bg-[#8a5a37]"
                    initial={false}
                    animate={{ scaleX: i < step ? 1 : i === step ? 0.5 : 0 }}
                    transition={{ duration: reduce ? 0 : 0.5, ease }}
                  />
                </span>
              </button>
            ))}
            {step < 2 && (
              <button
                type="button"
                aria-label={nextLabel}
                disabled={!canNext}
                onClick={next}
                className="ml-1 grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full bg-brand-brown text-brand-cream transition-opacity disabled:cursor-default disabled:opacity-30 lg:hidden"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${run}-${step}`}
              initial={reduce ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={step === 3 ? { opacity: 0, scale: 0.5, transition: { duration: 0.25 } } : { opacity: 0, x: -18, transition: { duration: 0.18 } }}
              transition={{ duration: 0.4, ease, delay: step === 3 ? 0.25 : 0 }}
              className="flex min-h-0 flex-1 flex-col"
            >
              {step < 3 && (
                <p className="mt-1 text-[12px] font-bold leading-[1.2] text-brand-green [overflow-wrap:anywhere] max-[359px]:text-[11px] sm:text-sm lg:mt-1.5 lg:font-serif lg:text-xl">
                  {questions[step]}
                </p>
              )}

              {step < 2 && (
                <div
                  role={step === 0 ? 'radiogroup' : 'group'}
                  aria-label={questions[step]}
                  className="mt-1.5 grid gap-1 sm:mt-2 sm:gap-1.5 lg:mt-3 lg:grid-cols-3 lg:gap-2"
                >
                  {options.map(({ id, label, Icon, on, pick }) => (
                    <button
                      key={id}
                      type="button"
                      role={step === 0 ? 'radio' : 'checkbox'}
                      aria-checked={on}
                      onClick={pick}
                      className={`relative flex min-w-0 cursor-pointer items-center gap-1.5 rounded-[10px] px-1.5 py-1 text-left transition-colors max-[359px]:py-0.5 duration-300 sm:gap-2 sm:px-2 sm:py-1.5 lg:h-[76px] lg:flex-col lg:items-start lg:justify-between lg:rounded-xl lg:p-2.5 ${
                        on
                          ? 'bg-brand-brown text-brand-cream shadow-[0_10px_20px_-12px_rgba(74,45,25,0.9)]'
                          : 'bg-brand-brown/[0.06] text-brand-brown hover:bg-brand-brown/[0.11]'
                      }`}
                    >
                      <span className="flex shrink-0 items-center justify-between lg:w-full">
                        <span
                          className={`grid h-[18px] w-[18px] place-items-center ${step === 0 ? 'rounded-full' : 'rounded-[5px]'} ${
                            on ? 'bg-brand-cream text-brand-brown' : 'bg-white shadow-[inset_0_0_0_1.5px_rgba(107,66,38,0.35)]'
                          }`}
                        >
                          {on && <Tick reduce={reduce} />}
                        </span>
                        <Icon className={`hidden h-[18px] w-[18px] lg:block ${on ? 'opacity-90' : 'opacity-45'}`} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 text-[11px] font-semibold leading-[1.15] hyphens-auto [overflow-wrap:anywhere] max-[359px]:text-[10px] sm:text-[12.5px]">
                        {label}
                      </span>
                      {pencil === id && (
                        <motion.span
                          layoutId={`pencil-${uid}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.35, ease }}
                          className="pointer-events-none absolute left-3.5 top-1/2 z-10 lg:left-5 lg:top-5"
                          aria-hidden="true"
                        >
                          <motion.span
                            className="block -translate-y-full"
                            animate={{ rotate: [0, -14, 8, -10, 0] }}
                            transition={{ duration: 0.5, delay: 0.35 }}
                          >
                            <Pencil className="h-6 w-6 -scale-x-100 rotate-90 fill-[#dcae6c] text-[#3a2313] drop-shadow-[0_4px_5px_rgba(43,29,18,0.4)] lg:h-7 lg:w-7" strokeWidth={1.6} />
                          </motion.span>
                        </motion.span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="mt-1.5 grid grid-cols-1 gap-1 sm:mt-2 sm:gap-2 lg:mt-3 lg:grid-cols-2 lg:gap-3">
                  {[
                    { label: t('inquiry.name'), Icon: UserRound, text: name.slice(0, typed), active: typed < name.length },
                    { label: t('inquiry.phone'), Icon: Phone, text: phone.slice(0, Math.max(0, typed - name.length)), active: typed >= name.length },
                  ].map((f) => (
                    <div
                      key={f.label}
                      className={`flex h-6 min-w-0 items-center gap-1.5 rounded-lg bg-brand-brown/[0.05] px-1.5 transition-shadow max-[359px]:px-1 duration-300 sm:h-9 sm:px-2.5 lg:block lg:h-auto lg:rounded-xl lg:px-3 lg:py-2.5 ${
                        f.active ? 'shadow-[inset_0_0_0_1.5px_rgba(107,66,38,0.55)]' : 'shadow-[inset_0_0_0_1px_rgba(107,66,38,0.14)]'
                      }`}
                    >
                      {/* Na malom ekranu umesto natpisa stoji ikonica */}
                      <f.Icon className="h-3 w-3 shrink-0 text-brand-brown/50 max-[359px]:hidden sm:h-3.5 sm:w-3.5 lg:hidden" strokeWidth={2.2} aria-hidden="true" />
                      <p className="sr-only lg:not-sr-only lg:truncate lg:text-[10px] lg:font-bold lg:uppercase lg:tracking-[0.14em] lg:text-brand-brown/50">{f.label}</p>
                      <p className="flex h-4 items-center whitespace-nowrap text-[11.5px] font-semibold tabular-nums text-brand-brown max-[359px]:text-[10.5px] sm:h-5 sm:text-sm lg:h-6 lg:text-[15px]">
                        {f.text}
                        {f.active && !reduce && (
                          <motion.span
                            className="ml-px h-3.5 w-[1.5px] bg-brand-brown lg:h-4"
                            animate={{ opacity: [1, 1, 0, 0] }}
                            transition={{ duration: 0.9, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
                          />
                        )}
                      </p>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={next}
                    className="flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-brand-brown px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-cream sm:h-8 lg:hidden"
                  >
                    {nextLabel}
                    <SendHorizontal className="h-3 w-3" />
                  </button>
                </div>
              )}

              {/* Poslato: šta je urađeno i šta je sledeće */}
              {step === 3 && (
                <div className="flex h-full flex-col">
                  <ol className="relative mt-1 space-y-2 sm:space-y-3 lg:mt-2 lg:space-y-4">
                    <span className="absolute bottom-3 left-[9px] top-3 border-l border-dashed border-brand-brown/35 lg:left-[13px]" aria-hidden="true" />
                    <li className="relative flex items-center gap-2 lg:gap-3">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-brown text-brand-cream lg:h-7 lg:w-7">
                        <Tick reduce={reduce} className="h-3 w-3 lg:h-4 lg:w-4" />
                      </span>
                      <span className="min-w-0 text-[12px] font-bold leading-[1.15] text-brand-brown hyphens-auto [overflow-wrap:anywhere] sm:text-sm lg:text-base">
                        {t('process.v0.done')}
                      </span>
                    </li>
                    <li className="relative flex items-center gap-2 lg:gap-3">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-dashed border-brand-brown/50 bg-[#fffaf1] text-[10px] font-bold text-brand-brown lg:h-7 lg:w-7 lg:text-xs">
                        2
                      </span>
                      <span className="min-w-0 text-[12px] font-semibold leading-[1.15] text-brand-brown/65 hyphens-auto [overflow-wrap:anywhere] sm:text-sm lg:text-base">
                        {t('process.step1.title')}
                      </span>
                    </li>
                  </ol>
                  <Link
                    to="/konfigurator"
                    className="group mt-auto flex min-h-8 items-center justify-center gap-1 rounded-2xl bg-brand-brown px-2 py-1.5 text-center text-[10px] font-bold uppercase leading-[1.2] tracking-[0.03em] max-[359px]:text-[9px] max-[359px]:tracking-normal text-brand-cream transition-transform duration-300 hover:-translate-y-0.5 sm:min-h-9 lg:min-h-11 lg:gap-2 lg:self-end lg:rounded-full lg:px-5 lg:tracking-[0.14em]"
                  >
                    {t('process.step0.link')}
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 max-[359px]:hidden lg:h-4 lg:w-4" />
                  </Link>
                </div>
              )}

              {/* Dugme na većem ekranu */}
              {step < 3 && (
                <div className="mt-auto hidden items-center justify-between lg:flex">
                  <span className="text-xs font-bold tabular-nums text-brand-brown/50">{step + 1} / 3</span>
                  <button
                    type="button"
                    disabled={!canNext}
                    onClick={next}
                    className="group flex h-9 cursor-pointer items-center gap-2 rounded-full bg-brand-brown pl-4 pr-3.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-cream transition duration-300 hover:-translate-y-0.5 disabled:cursor-default disabled:opacity-30 disabled:hover:translate-y-0"
                  >
                    {nextLabel}
                    {step === 2 ? <SendHorizontal className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />}
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Skica kuće po odgovorima */}
        <div className="relative min-h-0 min-w-0 overflow-hidden rounded-[14px] bg-[linear-gradient(180deg,#f7ecd8_0%,#f3e5cc_70%,#efe0c2_100%)] shadow-[inset_0_0_0_1px_rgba(107,66,38,0.1)] lg:order-first">
          <HouseSketch key={run} kind={kind} extras={extras} lit={arrived} reduce={reduce} />
          {/* Naš znak: ovde stiže upitnik */}
          <span ref={inboxRef} className="absolute right-2 top-2 h-7 w-7 lg:right-3 lg:top-3 lg:h-9 lg:w-9" aria-hidden="true">
            {arrived && !reduce && (
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-brand-brown"
                initial={{ scale: 1, opacity: 0.8 }}
                animate={{ scale: 2.1, opacity: 0 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
            )}
            <motion.span
              className="relative grid h-full w-full place-items-center rounded-full bg-brand-brown shadow-[0_8px_18px_-8px_rgba(74,45,25,0.9)]"
              initial={false}
              animate={{ scale: arrived && !reduce ? [1, 1.25, 1] : 1 }}
              transition={{ duration: 0.45, ease }}
            >
              <span className="h-4 w-4 bg-brand-cream lg:h-5 lg:w-5" style={logoMask} />
            </motion.span>
          </span>
        </div>

        {/* Koverta u letu */}
        {flight && (
          <motion.span
            className="pointer-events-none absolute left-0 top-0 z-20 -ml-[22px] -mt-[15px] block h-[30px] w-11"
            initial={{ x: flight.x[0], y: flight.y[0], scale: 0.3, opacity: 0, rotate: 0 }}
            animate={{ x: flight.x, y: flight.y, scale: [0.3, 1.15, 1, 0.35], opacity: [0, 1, 1, 0.9], rotate: [0, -6, 10, 0] }}
            transition={{ duration: FLIGHT / 1000, times: [0, 0.3, 0.68, 1], ease: 'easeInOut' }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 44 30" className="h-full w-full drop-shadow-[0_10px_12px_rgba(43,29,18,0.35)]">
              <rect x="1" y="1" width="42" height="28" rx="3.5" fill="#fffaf1" stroke="#6b4226" strokeWidth="1.6" />
              <path d="M2 4 L22 18 L42 4" fill="#f0e6d2" stroke="#6b4226" strokeWidth="1.6" strokeLinejoin="round" />
              <circle cx="22" cy="17" r="4" fill="#6b4226" />
            </svg>
          </motion.span>
        )}
      </div>
    </Window>
  )
}
