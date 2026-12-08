import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { animate, motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageContext'
import { packagePlans } from '../../data/packages'
import { showsPrices } from '../../lib/pricing'
import AnimatedPrice from '../configurator/AnimatedPrice'
import { Window } from './shared'
import { ease, inOut, logoMask, useScene } from './scene'

const MIN = 30
const MAX = 200
const STEP = 5

/**
 * Korak 1 — Konsultacije.
 * Video poziv, kratak dogovor i okvirna cena koja se računa uživo:
 * posetilac bira paket i kvadraturu (iste cene kao u konfiguratoru).
 */
export default function ConsultVisual() {
  const { t } = useI18n()
  const { reduce, ref, replay, run, seen, touch, touched } = useScene()
  const uid = useId()
  const [plan, setPlan] = useState(1)
  const [area, setArea] = useState(80)
  const [demoDone, setDemoDone] = useState(false)
  const touchedRef = useRef(false)

  const current = packagePlans[plan]
  const fill = ((area - MIN) / (MAX - MIN)) * 100

  // Kratka demonstracija: kvadratura „klizi" do 80 m², pa se bira PREMIUM
  useEffect(() => {
    if (!seen) return
    touchedRef.current = false
    const timers: number[] = []
    let anim: ReturnType<typeof animate> | undefined
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))

    if (reduce) {
      later(0, () => {
        setPlan(1)
        setArea(80)
        setDemoDone(true)
      })
    } else {
      later(0, () => {
        setDemoDone(false)
        setPlan(0)
        setArea(40)
      })
      later(900, () => {
        anim = animate(40, 80, {
          duration: 1.3,
          ease: inOut,
          onUpdate: (v) => {
            if (!touchedRef.current) setArea(Math.round(v / STEP) * STEP)
          },
        })
      })
      later(2500, () => {
        if (!touchedRef.current) setPlan(1)
      })
      later(3200, () => setDemoDone(true))
    }
    return () => {
      timers.forEach(clearTimeout)
      anim?.stop()
    }
  }, [seen, run, reduce])

  const onTouch = () => {
    touchedRef.current = true
    touch()
  }

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 10 },
    animate: seen ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.6, delay, ease },
  })

  return (
    <Window
      title={t('process.v1.window')}
      hint={seen && demoDone && !touched ? t('process.v1.hint') : null}
      onReplay={replay}
    >
      <div
        ref={ref}
        key={run}
        className="flex h-full flex-col gap-2.5 p-3 sm:gap-3 sm:p-4 lg:gap-3.5 lg:p-5"
      >
        {/* Video poziv */}
        <motion.div {...rise(0.05)} className="hidden items-center gap-2.5 sm:flex">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-brown/10 text-[10px] font-bold uppercase text-brand-brown">
            {t('process.v1.you')}
          </span>
          <div className="relative flex h-8 flex-1 items-center">
            <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-brand-brown/25" />
            {!reduce &&
              [0, 1].map((i) => (
                <motion.span
                  key={i}
                  className="absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-brand-brown"
                  initial={{ left: i ? '100%' : '0%', opacity: 0 }}
                  animate={{ left: i ? ['100%', '0%'] : ['0%', '100%'], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.8, delay: 0.6 + i * 0.9, repeat: Infinity, repeatDelay: 0.6, ease: 'linear' }}
                />
              ))}
            <span className="relative mx-auto flex items-center gap-2 rounded-full bg-[#fffaf1] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-brown/70 shadow-[inset_0_0_0_1px_rgba(107,66,38,0.14)]">
              <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                {[0.5, 1, 0.7, 0.9].map((h, i) => (
                  <motion.span
                    key={i}
                    className="w-[2px] origin-bottom rounded-full bg-brand-brown"
                    style={{ height: '100%' }}
                    animate={reduce ? undefined : { scaleY: [h * 0.4, h, h * 0.55, h * 0.9, h * 0.4] }}
                    transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' }}
                  />
                ))}
              </span>
              {t('process.v1.call')}
            </span>
          </div>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-brown">
            <span className="h-4 w-4 bg-brand-cream" style={logoMask} />
          </span>
        </motion.div>

        {/* Kratak razgovor — samo na širim ekranima */}
        <div className="hidden flex-col gap-2 lg:flex">
          <motion.p
            {...rise(0.35)}
            className="max-w-[78%] self-start rounded-2xl rounded-tl-md bg-brand-brown/[0.07] px-3.5 py-2 text-[13px] leading-snug text-brand-brown"
          >
            {t('process.v1.msgYou')}
          </motion.p>
          <motion.p
            {...rise(0.8)}
            className="max-w-[78%] self-end rounded-2xl rounded-tr-md bg-brand-brown px-3.5 py-2 text-[13px] leading-snug text-brand-cream"
          >
            {t('process.v1.msgUs')}
          </motion.p>
        </div>

        {/* Paket */}
        <motion.div {...rise(0.15)}>
          <p className="mb-1.5 hidden text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown/50 sm:block">
            {t('process.v1.package')}
          </p>
          <div
            role="radiogroup"
            aria-label={t('process.v1.package')}
            className="grid grid-cols-3 gap-1 rounded-xl bg-brand-brown/[0.07] p-1"
          >
            {packagePlans.map((p, i) => {
              const active = i === plan
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    onTouch()
                    setPlan(i)
                  }}
                  className={`relative cursor-pointer rounded-lg px-1 py-1.5 text-center transition-colors duration-300 ${
                    active ? 'text-brand-cream' : 'text-brand-brown hover:bg-brand-brown/[0.06]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`consult-plan-${uid}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-brand-brown shadow-[0_8px_18px_-10px_rgba(74,45,25,0.9)]"
                    />
                  )}
                  <span className="relative block text-[11px] font-bold uppercase tracking-[0.12em]">
                    {p.name}
                  </span>
                  <span className={`relative block text-[10px] ${active ? 'text-brand-cream/70' : 'text-brand-brown/55'}`}>
                    {p.pricePerM2}
                    {showsPrices() && ' / m²'}
                  </span>
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Kvadratura */}
        <motion.div {...rise(0.25)}>
          <div className="mb-1.5 flex items-baseline justify-between">
            <label
              htmlFor={`consult-area-${uid}`}
              className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown/50"
            >
              {t('process.v1.area')}
            </label>
            <span className="text-sm font-bold tabular-nums text-brand-brown">{area} m²</span>
          </div>
          <input
            id={`consult-area-${uid}`}
            type="range"
            min={MIN}
            max={MAX}
            step={STEP}
            value={area}
            onPointerDown={onTouch}
            onKeyDown={onTouch}
            onChange={(e) => {
              onTouch()
              setArea(Number(e.target.value))
            }}
            className="dh-range block w-full"
            style={
              {
                background: `linear-gradient(to right, #6b4226 ${fill}%, rgba(107,66,38,0.15) ${fill}%)`,
              } as CSSProperties
            }
          />
        </motion.div>

        {/* Okvirna cena */}
        <motion.div
          {...rise(0.35)}
          className="mt-auto flex items-center justify-between gap-3 rounded-2xl bg-brand-brown/[0.06] py-2 pl-3.5 pr-2 shadow-[inset_0_0_0_1px_rgba(107,66,38,0.1)] lg:py-3"
        >
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown/50">
              {t('process.v1.estimate')}
            </p>
            <p className="font-serif text-[22px] font-bold leading-tight text-brand-brown sm:text-[26px] lg:text-3xl">
              {showsPrices() ? <AnimatedPrice value={area * current.priceValue} /> : t('price.onRequestLong')}
            </p>
            <p className="truncate text-[10px] text-brand-brown/55">
              {showsPrices() ? `${area} m² × ${current.pricePerM2}` : `${area} m²`} · {t('process.v1.note')}
            </p>
          </div>
          <Link
            to={`/konfigurator?paket=${current.id}&m2=${area}`}
            aria-label={t('process.v1.cta')}
            title={t('process.v1.cta')}
            className="group flex h-10 shrink-0 items-center gap-2 rounded-full bg-brand-brown px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-cream transition-transform duration-300 hover:-translate-y-0.5 xl:pl-4"
          >
            <span className="hidden xl:inline">{t('process.v1.cta')}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </div>
    </Window>
  )
}
