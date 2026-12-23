import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { House, Wrench, Zap } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageContext'
import { Badge, Window } from './shared'
import { ease, inOut, useScene, WARRANTY_YEARS } from './scene'

/** Uz stavku „Garancija i servis": krov, elektroinstalacije, servis */
const WARRANTY_ICONS = [House, Zap, Wrench]

// Položaj ključaonice u kadru (%) — vrata su na 24–76% širine i 17–91% visine
const KEYHOLE = { left: '67%', top: '57%' }
const KEY_START = { left: '86%', top: '82%' }
const SPARKS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2
  return { x: Math.cos(a) * 64, y: Math.sin(a) * 46 - 10, d: i * 0.03 }
})

function KeyShape() {
  return (
    <svg viewBox="0 0 40 18" className="h-[18px] w-10" aria-hidden="true">
      <circle cx="31" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M24 9 H3 M7 9 v5 M12 9 v4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Korak 7 — Primopredaja.
 * Obilazak kuće se štiklira, posetilac klikne ključ, ključ se okrene u bravi,
 * vrata se otvore i kuća zasija — „Dobrodošli kući!".
 */
export default function HandoverVisual() {
  const { t } = useI18n()
  const { reduce, ref, replay, run, seen, touch, touched } = useScene()
  const points = t('process.step5.points').split('|')
  // 0 početak · 1 obilazak · 2 ključ u bravi · 3 vrata otvorena
  const [stage, setStage] = useState(0)
  const timers = useRef<number[]>([])
  const stageRef = useRef(0)
  useEffect(() => {
    stageRef.current = stage
  }, [stage])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const unlock = useCallback(() => {
    if (stageRef.current >= 2) return
    stageRef.current = 2
    setStage(2)
    timers.current.push(window.setTimeout(() => setStage(3), reduce ? 0 : 1250))
  }, [reduce])

  useEffect(() => {
    if (!seen) return
    clearTimers()
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
    later(0, () => {
      stageRef.current = 0
      setStage(0)
    })
    later(reduce ? 0 : 700, () => setStage((st) => Math.max(st, 1)))
    // Ako posetilac ne klikne, ključ se sam okrene posle nekoliko sekundi
    later(reduce ? 0 : 3600, unlock)
    return clearTimers
  }, [seen, run, reduce, unlock, clearTimers])

  const open = stage >= 3
  const keyUsed = stage >= 2

  return (
    <Window
      title={t('process.v5.window')}
      hint={seen && stage === 1 && !touched ? t('process.v5.hint') : null}
      onReplay={() => {
        clearTimers()
        replay()
      }}
    >
      <div ref={ref} className="grid h-full grid-cols-[1.2fr_1fr] gap-3 p-2.5 sm:gap-5 sm:p-4 lg:p-5">
        {/* Ulaz u kuću */}
        <div className="relative overflow-hidden rounded-[14px] bg-[repeating-linear-gradient(180deg,#b57b46_0px,#b57b46_12px,#8f5c35_12px,#8f5c35_14px)] shadow-[inset_0_0_0_1px_rgba(74,45,25,0.25)]">
          {/* Toplo svetlo iznutra */}
          <motion.div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_60%,rgba(255,214,150,0.55),transparent_70%)]"
            initial={false}
            animate={{ opacity: open ? 1 : 0 }}
            transition={{ duration: 0.9, ease }}
          />
          {/* Zidna lampa */}
          <div className="absolute left-[9%] top-[30%] h-[13%] w-[8%] min-w-[10px] rounded-sm bg-[#3d2f24] p-[2px]">
            <motion.div
              className="h-full w-full rounded-[2px] bg-[#ffe1a6]"
              initial={false}
              animate={{
                opacity: open ? 1 : 0.45,
                boxShadow: open ? '0 0 22px 8px rgba(255,205,130,0.75)' : '0 0 0 0 rgba(255,205,130,0)',
              }}
              transition={{ duration: 0.8, ease }}
            />
          </div>

          {/* Dovratak + vrata */}
          <div className="absolute bottom-[9%] left-[24%] h-[74%] w-[52%] rounded-t-[6px] border-[3px] border-b-0 border-[#f3e6cc] bg-[radial-gradient(120%_80%_at_50%_70%,#ffe3a8,#f0a95b_60%,#b86b34)] [perspective:600px]">
            {/* Unutrašnjost: lampa i pod */}
            <div className="absolute left-1/2 top-0 h-[16%] w-px -translate-x-1/2 bg-[#5a3720]/60" />
            <div className="absolute left-1/2 top-[16%] h-[7%] w-[26%] -translate-x-1/2 rounded-t-full bg-[#6b4226]/75" />
            <div className="absolute left-1/2 top-[22%] h-2 w-2 -translate-x-1/2 rounded-full bg-[#fff3d4] shadow-[0_0_14px_6px_rgba(255,225,160,0.8)]" />
            <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#9c6236]/45" />
            <motion.div
              className="absolute inset-0 origin-left rounded-t-[3px] bg-[repeating-linear-gradient(90deg,#6b4226_0px,#6b4226_9px,#5a3720_9px,#5a3720_10px)] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)] [backface-visibility:hidden] [transform-style:preserve-3d]"
              initial={false}
              animate={{ rotateY: open ? -76 : 0 }}
              transition={{ duration: reduce ? 0 : 1.1, ease: inOut }}
            >
              {/* Prozorčić na vratima */}
              <div className="absolute left-1/2 top-[10%] h-[18%] w-[46%] -translate-x-1/2 rounded-t-full border-2 border-[#f3e6cc] bg-[#f2c47e]/80" />
              {/* Kvaka i ključaonica */}
              <div className="absolute right-[9%] top-[48%] h-[3px] w-[22%] rounded-full bg-[#f0d9a8]" />
              <div className="absolute right-[12%] top-[54%] h-2.5 w-1.5 rounded-full bg-[#2b1d12]" />
            </motion.div>
          </div>
          {/* Prag i svetlo na tlu */}
          <div className="absolute bottom-[7%] left-[21%] h-[3%] w-[58%] rounded-sm bg-[#d9c7a4]" />
          <motion.div
            className="pointer-events-none absolute bottom-0 left-[14%] h-[7%] w-[72%] bg-gradient-to-b from-[#ffd99a] to-transparent [clip-path:polygon(14%_0,86%_0,100%_100%,0_100%)]"
            initial={false}
            animate={{ opacity: open ? 0.9 : 0 }}
            transition={{ duration: 0.8, ease }}
          />

          {/* Varnice kada se vrata otvore */}
          {open &&
            !reduce &&
            SPARKS.map((sp, i) => (
              <motion.span
                key={`${run}-${i}`}
                className="pointer-events-none absolute left-1/2 top-[52%] h-1.5 w-1.5 rounded-full bg-[#fff1cf] shadow-[0_0_8px_2px_rgba(255,210,140,0.9)]"
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
                animate={{ x: sp.x, y: sp.y, opacity: [0, 1, 0], scale: [0.4, 1, 0.6] }}
                transition={{ duration: 1.1, delay: 0.35 + sp.d, ease: 'easeOut' }}
              />
            ))}

          {/* Ključ */}
          <motion.button
            type="button"
            aria-label={t('process.v5.hint')}
            disabled={keyUsed}
            onClick={() => {
              touch()
              unlock()
            }}
            className="absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-[#e9c27a] disabled:cursor-default"
            initial={false}
            animate={
              keyUsed
                ? { left: KEYHOLE.left, top: KEYHOLE.top, scale: 0.6, opacity: open ? 0 : 1 }
                : { left: KEY_START.left, top: KEY_START.top, scale: 1, opacity: 1 }
            }
            transition={
              reduce
                ? { duration: 0 }
                : {
                    left: { duration: 0.6, ease: inOut },
                    top: { duration: 0.6, ease: inOut },
                    scale: { duration: 0.6, ease: inOut },
                    opacity: { duration: 0.3, delay: open ? 0.1 : 0 },
                  }
            }
          >
            {!keyUsed && (
              <>
                <span className="absolute inset-0 rounded-full bg-[#fffaf1] shadow-[0_10px_24px_-8px_rgba(43,29,18,0.8)]" />
                {!reduce && (
                  <motion.span
                    className="absolute inset-0 rounded-full border-2 border-[#fffaf1]"
                    animate={{ scale: [1, 1.55], opacity: [0.8, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
              </>
            )}
            <motion.span
              className={`relative grid place-items-center ${keyUsed ? 'text-[#f0d28f] drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]' : 'text-brand-brown'}`}
              initial={false}
              animate={{ rotate: keyUsed ? 90 : 0 }}
              transition={{ duration: reduce ? 0 : 0.35, delay: keyUsed && !reduce ? 0.65 : 0, ease: inOut }}
            >
              <KeyShape />
            </motion.span>
          </motion.button>

          <Badge show={open} className="left-1/2 top-2 -translate-x-1/2">
            {t('process.v5.welcome')}
          </Badge>
        </div>

        {/* Lista primopredaje */}
        <div className="flex min-w-0 flex-col justify-center">
          <ul className="space-y-2.5 sm:space-y-3.5">
            {points.map((pt, i) => {
              const ok = stage >= i + 1
              return (
                <li key={pt} className="flex items-start gap-2 sm:gap-2.5">
                  <span
                    className={`mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors duration-300 sm:h-6 sm:w-6 ${
                      ok ? 'bg-brand-brown text-brand-cream' : 'border border-dashed border-brand-brown/35'
                    }`}
                  >
                    {ok && (
                      <svg viewBox="0 0 24 24" className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true">
                        <motion.path
                          d="M4 12l5 5L20 6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={3}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={reduce ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.4, ease }}
                        />
                      </svg>
                    )}
                  </span>
                  <span
                    className={`min-w-0 text-[11px] leading-snug transition-colors duration-300 hyphens-auto [overflow-wrap:anywhere] max-[359px]:text-[10px] sm:text-[13px] ${
                      ok ? 'font-semibold text-brand-brown' : 'text-brand-brown/45'
                    }`}
                  >
                    {pt}
                    {i === 2 && ok && (
                      <span className="mt-1.5 flex flex-wrap gap-1 max-[359px]:hidden sm:mt-2 sm:gap-1.5" aria-hidden="true">
                        {WARRANTY_YEARS.map((years, k) => {
                          const Icon = WARRANTY_ICONS[k]
                          return (
                            <motion.span
                              key={years}
                              initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ type: 'spring', stiffness: 380, damping: 18, delay: 0.5 + k * 0.18 }}
                              className={`inline-flex items-center gap-1 rounded-full py-0.5 pl-1.5 pr-2 text-[11px] font-bold tabular-nums sm:py-1 sm:pl-2 sm:pr-2.5 sm:text-[13px] ${
                                k === 2 ? 'bg-brand-brown text-brand-cream' : 'bg-brand-brown/10 text-brand-brown'
                              }`}
                            >
                              <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.2} />
                              {years}
                            </motion.span>
                          )
                        })}
                      </span>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="mt-3 flex items-center gap-2 sm:mt-5">
            <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-brand-brown/15">
              <motion.span
                className="absolute inset-0 origin-left rounded-full bg-brand-brown"
                initial={false}
                animate={{ scaleX: Math.min(stage, 3) / 3 }}
                transition={{ duration: 0.6, ease }}
              />
            </span>
            <span className="text-[11px] font-bold tabular-nums text-brand-brown/70">{Math.min(stage, 3)}/3</span>
          </div>
        </div>
      </div>
    </Window>
  )
}
