import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { Check } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageContext'
import { Badge, Window } from './shared'
import { useScene } from './scene'

const COURSES = 8
const LOG_H = 9
const BASE = 170
const LOG_DUR = 0.09
const logStart = (i: number) => 0.04 + i * 0.07
const logTop = (i: number) => BASE - (i + 1) * LOG_H
/** Početak faza: zidovi, krov, stolarija */
const STAGES = [0, 0.62, 0.86]
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/** Jedno brvno: spušta se dizalicom na svoje mesto */
function Log({ i, p, gid }: { i: number; p: MotionValue<number>; gid: string }) {
  const s0 = logStart(i)
  const y = useTransform(p, [s0, s0 + LOG_DUR], [-90, 0], { ease: easeOut })
  const opacity = useTransform(p, [s0, s0 + 0.025], [0, 1])
  const top = logTop(i)
  const long = i % 2 === 0
  const x0 = long ? 62 : 74
  const x1 = long ? 258 : 246
  return (
    <motion.g style={{ y, opacity }}>
      <rect x={x0} y={top} width={x1 - x0} height={LOG_H} rx={LOG_H / 2} fill={`url(#${gid}-log)`} />
      <line x1={x0 + 6} y1={top + 2.6} x2={x1 - 6} y2={top + 2.6} stroke="#e3b580" strokeWidth="0.8" opacity="0.55" />
      {!long &&
        [68, 252].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={top + LOG_H / 2} r={LOG_H / 2 + 0.6} fill="#e2b47c" stroke="#8d5a31" strokeWidth="0.7" />
            <circle cx={cx} cy={top + LOG_H / 2} r="2" fill="none" stroke="#a87444" strokeWidth="0.5" />
          </g>
        ))}
    </motion.g>
  )
}

/** Element koji „iskoči" na svoje mesto u zadatom delu napretka */
function Pop({
  p,
  from,
  to,
  children,
}: {
  p: MotionValue<number>
  from: number
  to: number
  children: ReactNode
}) {
  const scale = useTransform(p, [from, to], [0.55, 1], { ease: easeOut })
  const opacity = useTransform(p, [from, from + (to - from) * 0.5], [0, 1])
  return <motion.g style={{ scale, opacity, transformBox: 'fill-box', originX: 0.5, originY: 0.5 }}>{children}</motion.g>
}

/**
 * Korak 3 — Izrada konstrukcije.
 * Kuća se sklapa brvno po brvno, pa krov i stolarija. Posetilac klizačem
 * sam „gradi" kuću napred-nazad.
 */
export default function BuildVisual() {
  const { t } = useI18n()
  const { reduce, ref, replay, run, seen, touch, touched } = useScene()
  const gid = useId().replace(/:/g, '')
  const p = useMotionValue(0)
  const [stage, setStage] = useState(0)
  const [done, setDone] = useState(false)
  const [demoDone, setDemoDone] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const anim = useRef<ReturnType<typeof animate> | null>(null)
  const stages = t('process.v3.stages').split('|')

  const pct = useTransform(p, (v) => `${Math.round(v * 100)}%`)
  const gableScale = useTransform(p, [0.62, 0.72], [0, 1], { ease: easeOut })
  const gableOpacity = useTransform(p, [0.62, 0.65], [0, 1])
  const roofY = useTransform(p, [0.7, 0.84], [-70, 0], { ease: easeOut })
  const roofOpacity = useTransform(p, [0.7, 0.74], [0, 1])
  // Kuka dizalice prati brvno koje se trenutno spušta
  const hookY = useTransform(p, (v) => {
    for (let i = 0; i < COURSES; i++) {
      const k = (v - logStart(i)) / LOG_DUR
      if (k > 0 && k < 1) return logTop(i) - 90 * (1 - easeOut(k))
    }
    return -40
  })
  const hookOpacity = useTransform(p, (v) =>
    v > logStart(0) && v < logStart(COURSES - 1) + LOG_DUR ? 1 : 0,
  )

  useMotionValueEvent(p, 'change', (v) => {
    const el = inputRef.current
    if (el) {
      if (document.activeElement !== el) el.value = String(Math.round(v * 1000))
      el.style.setProperty('--fill', `${v * 100}%`)
    }
    const st = v >= STAGES[2] ? 2 : v >= STAGES[1] ? 1 : 0
    setStage((cur) => (cur === st ? cur : st))
    const d = v >= 0.995
    setDone((cur) => (cur === d ? cur : d))
  })

  // Kuća se sama izgradi kada se scena pojavi (i na „Ponovi")
  useEffect(() => {
    if (!seen) return
    anim.current?.stop()
    if (reduce) {
      p.set(1)
      const id = window.setTimeout(() => setDemoDone(true), 0)
      return () => clearTimeout(id)
    }
    p.set(0)
    const id = window.setTimeout(() => setDemoDone(false), 0)
    anim.current = animate(p, 1, {
      duration: 4.6,
      delay: 0.3,
      ease: [0.45, 0, 0.25, 1],
      onComplete: () => setDemoDone(true),
    })
    return () => {
      clearTimeout(id)
      anim.current?.stop()
    }
  }, [seen, run, reduce, p])

  const grab = () => {
    anim.current?.stop()
    setDemoDone(true)
    touch()
  }

  return (
    <Window
      title={t('process.v3.window')}
      hint={seen && demoDone && !touched ? t('process.v3.hint') : null}
      onReplay={replay}
    >
      <div ref={ref} className="flex h-full flex-col">
        <div className="relative min-h-0 flex-1 overflow-hidden bg-[linear-gradient(180deg,#f7ecd8_0%,#f3e5cc_70%,#efe0c2_100%)]">
          <svg
            viewBox="0 14 320 186"
            preserveAspectRatio="xMidYMax meet"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`${gid}-log`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c99159" />
                <stop offset="0.55" stopColor="#b47a44" />
                <stop offset="1" stopColor="#8f5c32" />
              </linearGradient>
              <linearGradient id={`${gid}-glass`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffe8bd" />
                <stop offset="1" stopColor="#efab5e" />
              </linearGradient>
              <pattern id={`${gid}-boards`} width="7" height="10" patternUnits="userSpaceOnUse">
                <rect width="7" height="10" fill="#c48d57" />
                <line x1="0.4" y1="0" x2="0.4" y2="10" stroke="#9c6537" strokeWidth="0.8" />
              </pattern>
            </defs>

            <circle cx="268" cy="52" r="15" fill="#ffd8a0" opacity="0.6" />
            {/* Okolina */}
            {[
              [26, 176, 1],
              [46, 176, 0.75],
              [292, 176, 0.9],
            ].map(([x, y, k], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
                <path d="M0 -58 L16 -20 H-16 Z" fill="#6a7854" />
                <path d="M0 -42 L20 -4 H-20 Z" fill="#59674a" />
                <rect x="-2.5" y="-4" width="5" height="6" fill="#6b4a32" />
              </g>
            ))}
            <rect x="0" y="176" width="320" height="30" fill="#cdc49a" />
            <rect x="0" y="176" width="320" height="2" fill="#b9b07f" />
            {/* Temeljna ploča (postojeća) */}
            <rect x="66" y="170" width="188" height="7" rx="1" fill="#bdb6aa" />

            {/* Kuka dizalice */}
            <motion.g style={{ y: hookY, opacity: hookOpacity }}>
              <line x1="160" y1="-260" x2="160" y2="-6" stroke="#4a3a2c" strokeWidth="0.9" />
              <path d="M156 -8 h8 v3 h-8 Z" fill="#4a3a2c" />
              <path d="M160 -5 v3 a3 3 0 1 1 -3 3" fill="none" stroke="#4a3a2c" strokeWidth="1.2" />
            </motion.g>

            {/* Zabat od dasaka */}
            <motion.path
              d="M76 98 L244 98 L160 46 Z"
              fill={`url(#${gid}-boards)`}
              style={{ scaleY: gableScale, opacity: gableOpacity, transformBox: 'fill-box', originY: 1 }}
            />
            {/* Brvna */}
            {Array.from({ length: COURSES }, (_, i) => (
              <Log key={i} i={i} p={p} gid={gid} />
            ))}
            {/* Krov */}
            <motion.g style={{ y: roofY, opacity: roofOpacity }}>
              <path d="M44 108 L160 30 L276 108 L262 108 L160 40 L58 108 Z" fill="#4b3a2c" />
              <path d="M44 108 L160 30 L276 108" fill="none" stroke="#2f241b" strokeWidth="1.5" strokeLinejoin="round" />
            </motion.g>
            {/* Stolarija */}
            <Pop p={p} from={0.86} to={0.93}>
              <rect x="142" y="124" width="36" height="46" rx="1.5" fill="#6b4226" stroke="#f6ead3" strokeWidth="1.6" />
              <line x1="154" y1="127" x2="154" y2="168" stroke="#5a3720" strokeWidth="0.8" />
              <line x1="166" y1="127" x2="166" y2="168" stroke="#5a3720" strokeWidth="0.8" />
              <circle cx="172" cy="148" r="1.6" fill="#f0d9a8" />
            </Pop>
            {[92, 198].map((x, i) => (
              <Pop key={x} p={p} from={0.89 + i * 0.03} to={0.96 + i * 0.03}>
                <rect x={x} y="118" width="30" height="28" rx="1" fill={`url(#${gid}-glass)`} stroke="#f6ead3" strokeWidth="2" />
                <line x1={x + 15} y1="118" x2={x + 15} y2="146" stroke="#f6ead3" strokeWidth="1.4" />
                <line x1={x} y1="132" x2={x + 30} y2="132" stroke="#f6ead3" strokeWidth="1.4" />
              </Pop>
            ))}
            <Pop p={p} from={0.93} to={1}>
              <path d="M150 84 L170 84 L170 72 L160 62 L150 72 Z" fill={`url(#${gid}-glass)`} stroke="#f6ead3" strokeWidth="1.6" />
            </Pop>
          </svg>

          <Badge show={done} className="right-2.5 top-2.5">
            {t('process.v3.done')}
          </Badge>
        </div>

        {/* Faze + klizač */}
        <div className="shrink-0 space-y-2 border-t border-brand-brown/10 px-3 pb-3 pt-2 sm:px-4">
          <div className="flex items-center gap-1.5">
            {stages.map((label, i) => {
              const state = i < stage || (i === stage && done) ? 'done' : i === stage ? 'active' : 'todo'
              return (
                <span
                  key={label}
                  className={`flex min-w-0 items-center gap-1 rounded-full px-1.5 py-1 text-[10px] font-bold sm:px-2 transition-colors duration-300 ${
                    state === 'active'
                      ? 'bg-brand-brown text-brand-cream'
                      : state === 'done'
                        ? 'bg-brand-brown/12 text-brand-brown'
                        : 'text-brand-brown/40 shadow-[inset_0_0_0_1px_rgba(107,66,38,0.18)]'
                  }`}
                >
                  {state === 'done' && <Check className="hidden h-3 w-3 shrink-0 sm:block" strokeWidth={3} />}
                  <span className="truncate">{label}</span>
                </span>
              )
            })}
            <motion.span className="ml-auto pl-1 text-sm font-bold tabular-nums text-brand-brown">{pct}</motion.span>
          </div>
          <input
            ref={inputRef}
            type="range"
            min={0}
            max={1000}
            defaultValue={0}
            aria-label={t('process.v3.hint')}
            onPointerDown={grab}
            onKeyDown={grab}
            onChange={(e) => {
              grab()
              p.set(Number(e.target.value) / 1000)
            }}
            className="dh-range block w-full [background:linear-gradient(to_right,#6b4226_var(--fill,0%),rgba(107,66,38,0.15)_var(--fill,0%))]"
          />
        </div>
      </div>
    </Window>
  )
}
