import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'motion/react'
import { ChevronsLeftRight, Lightbulb, LightbulbOff } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageContext'
import { Window } from './shared'
import { ease, inOut, useScene } from './scene'

/* Soba u perspektivi (320 × 200), nedogled u sredini */
const BACK = 'M84 36 H236 V140 H84 Z'
const FLOOR = 'M0 200 H320 L236 140 H84 Z'
const CEIL = 'M0 0 H320 L236 36 H84 Z'
const LEFT = 'M0 0 L84 36 V140 L0 200 Z'
const RIGHT = 'M320 0 L236 36 V140 L320 200 Z'

const LOG_LINES = (() => {
  const out: string[] = []
  for (let k = 1; k < 13; k++) out.push(`M84 ${36 + k * 8} H236`)
  for (let k = 1; k < 13; k++) {
    const t = k / 13
    out.push(`M0 ${t * 200} L84 ${36 + t * 104}`, `M320 ${t * 200} L236 ${36 + t * 104}`)
  }
  return out
})()
const PLANKS = Array.from({ length: 9 }, (_, i) => `M${i * 40} 200 L${84 + i * 19} 140`)
const CEIL_BOARDS = Array.from({ length: 7 }, (_, i) => `M${i * 53} 0 L${84 + i * 25.3} 36`)

function Window3({ gid, night }: { gid: string; night?: boolean }) {
  return (
    <g>
      <rect x="100" y="56" width="50" height="56" fill={night ? `url(#${gid}-night)` : `url(#${gid}-day)`} />
      {!night && <path d="M100 98 Q115 88 128 95 T150 92 V112 H100 Z" fill="#9aa57a" opacity="0.8" />}
      {night && <circle cx="138" cy="68" r="4" fill="#f6ecd2" opacity="0.9" />}
      <rect x="100" y="56" width="50" height="56" fill="none" stroke="#f3e6cc" strokeWidth="3" />
      <line x1="125" y1="56" x2="125" y2="112" stroke="#f3e6cc" strokeWidth="2" />
      <line x1="100" y1="82" x2="150" y2="82" stroke="#f3e6cc" strokeWidth="2" />
    </g>
  )
}

/** Gola konstrukcija: brvna, instalacije, merdevine i radno svetlo */
function RoomBefore({ gid }: { gid: string }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <path d={CEIL} fill="#9a6d45" />
      <path d={LEFT} fill="#a77a4d" />
      <path d={RIGHT} fill="#9f7249" />
      <path d={BACK} fill="#b88a5c" />
      <path d={FLOOR} fill="#b8b0a2" />
      {LOG_LINES.map((d, i) => (
        <path key={i} d={d} stroke="#7d5432" strokeWidth="1" opacity="0.6" />
      ))}
      <path d="M70 186 L130 160 M180 176 L250 190" stroke="#9f978a" strokeWidth="1" strokeDasharray="4 4" />
      <Window3 gid={gid} />
      {/* Kablovi i razvodne kutije */}
      <path d="M210 36 V82 H228 M210 82 V124" fill="none" stroke="#d9843d" strokeWidth="1.6" strokeDasharray="4 2" />
      <rect x="205" y="78" width="10" height="9" rx="1" fill="#e8e1d2" stroke="#8f8676" strokeWidth="0.6" />
      <rect x="224" y="78" width="9" height="9" rx="1" fill="#e8e1d2" stroke="#8f8676" strokeWidth="0.6" />
      <path d="M72 34 V118" fill="none" stroke="#d9843d" strokeWidth="2" strokeDasharray="5 3" />
      <rect x="66" y="116" width="12" height="10" rx="1" fill="#e8e1d2" stroke="#8f8676" strokeWidth="0.6" />
      {/* Cevi */}
      <path d="M236 132 L258 162" stroke="#6f93b4" strokeWidth="3" strokeLinecap="round" />
      <path d="M236 138 L253 164" stroke="#b9664b" strokeWidth="3" strokeLinecap="round" />
      {/* Merdevine */}
      <g stroke="#8a8172" strokeWidth="2.4" strokeLinecap="round">
        <path d="M206 194 L220 112 M240 194 L226 112" />
        {[0.2, 0.4, 0.6, 0.8].map((k) => (
          <path key={k} d={`M${206 + 14 * k} ${194 - 82 * k} H${240 - 14 * k}`} strokeWidth="1.8" />
        ))}
      </g>
      {/* Daske i džak na podu */}
      <g fill="#c59a68" stroke="#8d6440" strokeWidth="0.6">
        <path d="M78 182 L144 168 L145 173 L80 188 Z" />
        <path d="M84 191 L152 176 L153 181 L86 197 Z" />
      </g>
      <path d="M160 170 q14 -4 26 0 l2 18 q-15 4 -30 0 Z" fill="#ddd3c1" stroke="#a89c86" strokeWidth="0.6" />
      {/* Gola sijalica */}
      <line x1="160" y1="0" x2="160" y2="50" stroke="#3d3128" strokeWidth="0.8" />
      <circle cx="160" cy="54" r="4.5" fill="#f6e6bb" />
      <rect width="320" height="200" fill="#2b1d12" opacity="0.12" />
    </svg>
  )
}

/** Završen enterijer: pod, obloge, kuhinja, nameštaj i rasveta */
function RoomAfter({ gid, night }: { gid: string; night: boolean }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${gid}-day`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe0e6" />
          <stop offset="1" stopColor="#f7e8c9" />
        </linearGradient>
        <linearGradient id={`${gid}-night`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f2a47" />
          <stop offset="1" stopColor="#3d4263" />
        </linearGradient>
        <linearGradient id={`${gid}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a56d3c" />
          <stop offset="1" stopColor="#c08550" />
        </linearGradient>
        <radialGradient id={`${gid}-glow`}>
          <stop offset="0" stopColor="#ffe3ac" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#ffc372" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffb25c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={CEIL} fill="#e2c493" />
      {CEIL_BOARDS.map((d, i) => (
        <path key={i} d={d} stroke="#c9a56f" strokeWidth="0.8" />
      ))}
      <path d={LEFT} fill="#cfa26c" />
      <path d={RIGHT} fill="#c99c66" />
      <path d={BACK} fill="#dcb582" />
      {LOG_LINES.map((d, i) => (
        <path key={i} d={d} stroke="#b88a57" strokeWidth="0.8" opacity="0.55" />
      ))}
      <path d={FLOOR} fill={`url(#${gid}-floor)`} />
      {PLANKS.map((d, i) => (
        <path key={i} d={d} stroke="#8e5d33" strokeWidth="0.8" opacity="0.55" />
      ))}
      <Window3 gid={gid} night={night} />
      {/* Zavese */}
      <path d="M92 52 Q96 80 93 108 H101 V52 Z" fill="#f3ead8" />
      <path d="M158 52 Q154 80 157 108 H149 V52 Z" fill="#f3ead8" />
      {/* Slika */}
      <rect x="176" y="54" width="44" height="30" fill="#6b4226" />
      <rect x="179" y="57" width="38" height="24" fill="#e9dcc0" />
      <path d="M179 81 L192 66 L201 74 L208 68 L217 78 V81 Z" fill="#7f8c66" />
      {/* Kuhinjski element ispod prozora */}
      <rect x="86" y="117" width="70" height="25" fill="#f2e7d3" />
      <rect x="84" y="113" width="74" height="5" rx="1" fill="#6b4226" />
      <path d="M109 120 V139 M132 120 V139" stroke="#cdbb98" strokeWidth="0.9" />
      <path d="M103 126 h3 M112 126 h3 M126 126 h3 M135 126 h3" stroke="#8d6440" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M120 113 v-6 h6" fill="none" stroke="#9a8f80" strokeWidth="1.4" strokeLinecap="round" />
      <rect x="140" y="105" width="7" height="8" rx="1" fill="#7f8c66" />
      {/* Tepih, stočić, sofa */}
      <ellipse cx="192" cy="175" rx="80" ry="15" fill="#efe2c8" stroke="#d9c6a2" strokeWidth="1.5" />
      <rect x="166" y="112" width="68" height="24" rx="6" fill="#4f6249" />
      <rect x="160" y="128" width="80" height="18" rx="5" fill="#5d7356" />
      <rect x="156" y="120" width="11" height="28" rx="4" fill="#4a5c44" />
      <rect x="233" y="120" width="11" height="28" rx="4" fill="#4a5c44" />
      <rect x="176" y="117" width="16" height="13" rx="3" fill="#f0e4cc" transform="rotate(-8 184 123)" />
      <rect x="208" y="117" width="16" height="13" rx="3" fill="#d9b27f" transform="rotate(6 216 123)" />
      <path d="M164 148 v4 M236 148 v4" stroke="#3d2f24" strokeWidth="2" />
      <ellipse cx="200" cy="162" rx="22" ry="5" fill="#6b4226" />
      <path d="M184 163 v8 M216 163 v8" stroke="#5a3720" strokeWidth="1.5" />
      {/* Biljka */}
      <path d="M64 178 H86 L82 198 H68 Z" fill="#c9b28f" />
      <ellipse cx="68" cy="164" rx="6" ry="14" fill="#6f8a5a" transform="rotate(-24 68 164)" />
      <ellipse cx="82" cy="162" rx="6" ry="15" fill="#5f7a4c" transform="rotate(20 82 162)" />
      <ellipse cx="75" cy="158" rx="5" ry="16" fill="#7f9a68" />
      {/* Veče: hladnije napolju, toplo unutra */}
      <motion.rect
        width="320"
        height="200"
        fill="#1d2440"
        initial={false}
        animate={{ opacity: night ? 0.3 : 0 }}
        transition={{ duration: 0.8, ease }}
      />
      {/* Visilica iznad stočića */}
      <line x1="200" y1="0" x2="200" y2="40" stroke="#3d3128" strokeWidth="0.9" />
      <path d="M193 40 H207 L213 53 H187 Z" fill="#c89b5a" />
      <motion.g initial={false} animate={{ opacity: night ? 1 : 0.18 }} transition={{ duration: 0.8, ease }}>
        <rect width="320" height="200" fill="#ff9d4d" opacity="0.07" />
        <circle cx="200" cy="58" r="84" fill={`url(#${gid}-glow)`} />
        <ellipse cx="200" cy="166" rx="74" ry="20" fill={`url(#${gid}-glow)`} opacity="0.8" />
        <ellipse cx="121" cy="118" rx="40" ry="10" fill={`url(#${gid}-glow)`} opacity="0.55" />
      </motion.g>
      <circle cx="200" cy="54" r="3.2" fill="#fff4d6" />
    </svg>
  )
}

/**
 * Korak 4 — Enterijer i završni radovi.
 * Pre / posle: posetilac prevlači razdelnik preko sobe i pali svetlo.
 */
export default function InteriorVisual() {
  const { t } = useI18n()
  const { reduce, ref, replay, run, seen, touch, touched } = useScene()
  const gid = useId().replace(/:/g, '')
  const pos = useMotionValue(0.5)
  const [night, setNight] = useState(false)
  const [value, setValue] = useState(50)
  const [demoDone, setDemoDone] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const anim = useRef<ReturnType<typeof animate> | null>(null)

  const clip = useTransform(pos, (v) => `inset(0 0 0 ${v * 100}%)`)
  const left = useTransform(pos, (v) => `${v * 100}%`)
  useMotionValueEvent(pos, 'change', (v) => {
    const r = Math.round(v * 100)
    setValue((cur) => (cur === r ? cur : r))
  })

  // Razdelnik sam pređe preko sobe, pa se upali svetlo
  useEffect(() => {
    if (!seen) return
    anim.current?.stop()
    const timers: number[] = []
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    if (reduce) {
      pos.set(0.5)
      later(0, () => setDemoDone(true))
    } else {
      pos.set(0.92)
      later(0, () => {
        setNight(false)
        setDemoDone(false)
      })
      anim.current = animate(pos, [0.92, 0.1, 0.5], { duration: 2.6, delay: 0.4, ease: inOut, times: [0, 0.55, 1] })
      later(3300, () => setNight(true))
      later(3900, () => setDemoDone(true))
    }
    return () => {
      timers.forEach(clearTimeout)
      anim.current?.stop()
    }
  }, [seen, run, reduce, pos])

  const stop = () => {
    anim.current?.stop()
    setDemoDone(true)
    touch()
  }
  const moveTo = (clientX: number) => {
    const r = stage.current?.getBoundingClientRect()
    if (!r) return
    pos.set(Math.min(0.97, Math.max(0.03, (clientX - r.left) / r.width)))
  }
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-light]')) return
    stop()
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    moveTo(e.clientX)
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(e.clientX)
  }
  const onUp = () => {
    dragging.current = false
  }
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 0.15 : 0.05
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      stop()
      const next = pos.get() + (e.key === 'ArrowLeft' ? -step : step)
      pos.set(Math.min(0.97, Math.max(0.03, next)))
    }
  }

  return (
    <Window
      title={t('process.v4.window')}
      hint={seen && demoDone && !touched ? t('process.v4.hint') : null}
      onReplay={replay}
    >
      <div ref={ref} className="h-full">
        <div
          ref={stage}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="relative h-full cursor-ew-resize touch-pan-y select-none overflow-hidden"
        >
          <RoomBefore gid={gid} />
          <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
            <RoomAfter gid={gid} night={night} />
          </motion.div>

          {/* Oznake */}
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-[#2b1d12]/55 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-cream backdrop-blur-sm">
            {t('process.v4.before')}
          </span>
          <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-[#fffaf1]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown backdrop-blur-sm">
            {t('process.v4.after')}
          </span>

          {/* Razdelnik */}
          <motion.div
            className="pointer-events-none absolute inset-y-0 w-0 -translate-x-1/2"
            style={{ left }}
          >
            <span className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[#fffaf1] shadow-[0_0_18px_rgba(0,0,0,0.25)]" />
            <button
              type="button"
              role="slider"
              aria-label={t('process.v4.hint')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={value}
              onKeyDown={onKey}
              className="pointer-events-auto absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-[#fffaf1] text-brand-brown shadow-[0_10px_26px_-8px_rgba(43,29,18,0.7)] ring-4 ring-[#fffaf1]/35"
            >
              <ChevronsLeftRight className="h-4 w-4" strokeWidth={2.4} />
            </button>
          </motion.div>

          {/* Svetlo */}
          <button
            type="button"
            data-light
            aria-pressed={night}
            onClick={() => {
              stop()
              setNight((n) => !n)
            }}
            className={`absolute bottom-2.5 right-2.5 z-10 flex cursor-pointer items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-[10px] font-bold uppercase tracking-[0.14em] shadow-[0_10px_24px_-12px_rgba(43,29,18,0.8)] transition-colors duration-300 ${
              night ? 'bg-brand-brown text-brand-cream' : 'bg-[#fffaf1]/95 text-brand-brown'
            }`}
          >
            <span
              className={`grid h-6 w-6 place-items-center rounded-full transition-colors duration-300 ${
                night ? 'bg-[#ffd391] text-brand-brown shadow-[0_0_14px_rgba(255,200,120,0.9)]' : 'bg-brand-brown/10'
              }`}
            >
              {night ? <Lightbulb className="h-3.5 w-3.5" /> : <LightbulbOff className="h-3.5 w-3.5" />}
            </span>
            {t('process.v4.light')}
          </button>
        </div>
      </div>
    </Window>
  )
}
