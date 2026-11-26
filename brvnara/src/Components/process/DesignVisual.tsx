import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../../i18n/LanguageContext'
import { Badge, Window } from './shared'
import { ease, inOut, useScene } from './scene'

/* ---------- 2D nacrt (pogled odozgo, 320 × 200) ---------- */

const WALLS = [
  // Spoljni zidovi, sa otvorom za ulazna vrata (desno, ka terasi)
  'M245 106 V157 H55 V30 H245 V82',
  // Pregradni zidovi
  'M135 30 V58 M135 76 V120 M135 138 V157',
  'M55 105 H135',
]
const DOORS = [
  'M245 106 L221 106 A24 24 0 0 1 245 82',
  'M135 58 L117 58 A18 18 0 0 0 135 76',
  'M135 138 L117 138 A18 18 0 0 1 135 120',
]
// Prozori [x, y, širina, visina]
const WINDOWS: [number, number, number, number][] = [
  [72, 27, 40, 6],
  [160, 27, 60, 6],
  [94, 154, 26, 6],
  [172, 154, 40, 6],
  [52, 52, 6, 32],
]
const FURNITURE = [
  // Krevet + jastuci
  'M66 40 h40 v52 h-40 Z M70 44 h14 v9 h-14 Z M88 44 h14 v9 h-14 Z',
  // Kada i WC
  'M60 112 h28 v38 h-28 Z M118 147 a6 5 0 1 0 0.1 0',
  // Kuhinjski element sa sudoperom i pločom
  'M142 34 h66 v12 h-66 Z M150 37 h12 v6 h-12 Z M190 40 a3 3 0 1 0 0.1 0 M200 40 a3 3 0 1 0 0.1 0',
  // Ugaona garnitura + sto
  'M150 124 h52 v12 h-40 v14 h-12 Z M196 112 a10 7 0 1 0 0.1 0',
]
// Prostorije: [x, y, širina, visina, x natpisa, y natpisa]
const ROOMS: [number, number, number, number, number, number][] = [
  [55, 30, 80, 75, 95, 100],
  [55, 105, 80, 52, 112, 128],
  [135, 30, 110, 127, 190, 100],
  [245, 46, 44, 95, 267, 94],
]

/* ---------- 3D prikaz (izometrija) ---------- */

const S = 12
const A = S * 0.866
const B = S * 0.5
const CX = 140
const CY = 80
type P3 = [number, number, number]
const iso = ([x, y, z]: P3) => [CX + (x - y) * A, CY + (x + y) * B - z * S] as const
const poly = (...pts: P3[]) =>
  'M' + pts.map((p) => iso(p).map((n) => n.toFixed(1)).join(' ')).join(' L') + ' Z'
const seg = (a: P3, b: P3) => `M${iso(a).map((n) => n.toFixed(1)).join(' ')} L${iso(b).map((n) => n.toFixed(1)).join(' ')}`

const W = 9 // dužina (sleme ide duž x)
const D = 6 // dubina
const H = 3 // visina zida
const R = 5.4 // visina slemena
const O = 0.45 // prepust krova
const EAVE = H - O * ((R - H) / (D / 2))

const HOUSE = {
  ground: poly([-1.6, -1.2, 0], [W + 3.6, -1.2, 0], [W + 3.6, D + 1.6, 0], [-1.6, D + 1.6, 0]),
  roofBack: poly([-O, D / 2, R], [W + O, D / 2, R], [W + O, -O, EAVE], [-O, -O, EAVE]),
  fasciaBack: poly([W + O, D / 2, R], [W + O, -O, EAVE], [W + O, -O, EAVE - 0.25], [W + O, D / 2, R - 0.25]),
  wallLeft: poly([0, D, 0], [W, D, 0], [W, D, H], [0, D, H]),
  wallRight: poly([W, 0, 0], [W, D, 0], [W, D, H], [W, D / 2, R], [W, 0, H]),
  deck: poly([W, 0.5, 0.3], [W + 2.6, 0.5, 0.3], [W + 2.6, D - 0.5, 0.3], [W, D - 0.5, 0.3]),
  deckEdgeA: poly([W + 2.6, 0.5, 0.3], [W + 2.6, D - 0.5, 0.3], [W + 2.6, D - 0.5, 0], [W + 2.6, 0.5, 0]),
  deckEdgeB: poly([W, D - 0.5, 0.3], [W + 2.6, D - 0.5, 0.3], [W + 2.6, D - 0.5, 0], [W, D - 0.5, 0]),
  roofFront: poly([-O, D / 2, R], [W + O, D / 2, R], [W + O, D + O, EAVE], [-O, D + O, EAVE]),
  fasciaFront: poly([W + O, D / 2, R], [W + O, D + O, EAVE], [W + O, D + O, EAVE - 0.25], [W + O, D / 2, R - 0.25]),
  chimney: poly([2, 2.2, 4.6], [2.9, 2.2, 4.6], [2.9, 2.2, 6.3], [2, 2.2, 6.3]),
  chimneySide: poly([2.9, 2.2, 4.6], [2.9, 1.3, 4], [2.9, 1.3, 6.3], [2.9, 2.2, 6.3]),
  chimneyTop: poly([2, 1.3, 6.3], [2.9, 1.3, 6.3], [2.9, 2.2, 6.3], [2, 2.2, 6.3]),
}
const GLASS = [
  poly([1.4, D, 1.1], [3.2, D, 1.1], [3.2, D, 2.3], [1.4, D, 2.3]),
  poly([5.6, D, 1.1], [7.6, D, 1.1], [7.6, D, 2.3], [5.6, D, 2.3]),
  poly([W, 2.55, 3.45], [W, 3.45, 3.45], [W, 3.45, 4.3], [W, 2.55, 4.3]),
]
const DOOR = poly([W, 2.4, 0.3], [W, 3.6, 0.3], [W, 3.6, 2.3], [W, 2.4, 2.3])
// Brvna: linije na zidovima + krajevi brvana na uglu
const LOGS: string[] = []
const LOG_ENDS: [number, number][] = []
for (let i = 1; i < 8; i++) {
  const z = (i * H) / 8
  LOGS.push(seg([0, D, z], [W, D, z]), seg([W, 0, z], [W, D, z]))
}
for (let i = 0; i < 8; i++) {
  const z = ((i + 0.5) * H) / 8
  const p = i % 2 ? iso([W, D + 0.3, z]) : iso([W + 0.3, D, z])
  LOG_ENDS.push([p[0], p[1]])
}
// Daske na zabatu
const GABLE_BOARDS: string[] = []
for (let y = 0.6; y < D; y += 0.6) {
  const top = H + (R - H) * (1 - Math.abs(y - D / 2) / (D / 2))
  GABLE_BOARDS.push(seg([W, y, H], [W, y, top]))
}
const WIRE = [
  HOUSE.wallLeft,
  HOUSE.wallRight,
  HOUSE.roofFront,
  HOUSE.roofBack,
  HOUSE.deck,
  ...GLASS,
  DOOR,
  HOUSE.chimney,
]

function House3D({ gid }: { gid: string }) {
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${gid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6ead3" />
          <stop offset="1" stopColor="#efe2c8" />
        </linearGradient>
        <linearGradient id={`${gid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe6b5" />
          <stop offset="1" stopColor="#f0a85a" />
        </linearGradient>
        <radialGradient id={`${gid}-glow`}>
          <stop offset="0" stopColor="#ffcf86" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffcf86" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#${gid}-sky)`} />
      <ellipse cx="160" cy="150" rx="170" ry="52" fill="#c7c08f" opacity="0.55" />
      <path d={HOUSE.ground} fill="#b7b27c" opacity="0.65" />
      {/* Četinari iza kuće */}
      {[
        [62, 70, 1],
        [44, 86, 0.8],
        [262, 52, 0.9],
      ].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M0 -34 L14 6 H-14 Z" fill="#5d6b4a" />
          <path d="M0 -22 L17 18 H-17 Z" fill="#4f5d3f" />
          <rect x="-2" y="18" width="4" height="7" fill="#6b4a32" />
        </g>
      ))}
      <path d={HOUSE.roofBack} fill="#3d2f24" />
      <path d={HOUSE.fasciaBack} fill="#2f241b" />
      <path d={HOUSE.wallLeft} fill="#c48d57" />
      <path d={HOUSE.wallRight} fill="#a26a3c" />
      {GABLE_BOARDS.map((d, i) => (
        <path key={i} d={d} stroke="#8d5a31" strokeWidth="0.6" opacity="0.6" />
      ))}
      {LOGS.map((d, i) => (
        <path key={i} d={d} stroke="#8d5a31" strokeWidth="0.8" opacity="0.75" />
      ))}
      {LOG_ENDS.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="2.3" fill="#e0b27a" stroke="#8d5a31" strokeWidth="0.6" />
          <circle cx={x} cy={y} r="0.9" fill="none" stroke="#a87444" strokeWidth="0.4" />
        </g>
      ))}
      {GLASS.map((d, i) => (
        <path key={i} d={d} fill={`url(#${gid}-glass)`} stroke="#f6ead3" strokeWidth="1.2" />
      ))}
      <path d={DOOR} fill="#6b4226" stroke="#f6ead3" strokeWidth="1" />
      <path d={HOUSE.deck} fill="#d3a46b" />
      <path d={HOUSE.deckEdgeA} fill="#9c693d" />
      <path d={HOUSE.deckEdgeB} fill="#b07a47" />
      <path d={HOUSE.roofFront} fill="#5a4636" />
      <path d={HOUSE.fasciaFront} fill="#2f241b" />
      <path d={HOUSE.chimneySide} fill="#7b7066" />
      <path d={HOUSE.chimney} fill="#958a7f" />
      <path d={HOUSE.chimneyTop} fill="#5e554c" />
      <circle cx={iso([W, 3, 2.6])[0]} cy={iso([W, 3, 2.6])[1]} r="26" fill={`url(#${gid}-glow)`} />
    </svg>
  )
}

/**
 * Korak 2 — Projektovanje.
 * Nacrt se iscrtava zid po zid, prostorije se mogu kliknuti, a zatim se
 * renderuje 3D prikaz iste kuće (posetilac sam prebacuje 2D / 3D).
 */
export default function DesignVisual() {
  const { t } = useI18n()
  const { reduce, ref, replay, run, seen, touch, touched } = useScene()
  const gid = useId().replace(/:/g, '')
  const [mode, setMode] = useState<'2d' | '3d'>('2d')
  const [room, setRoom] = useState<number | null>(null)
  const [renders, setRenders] = useState(0)
  const [rendered, setRendered] = useState(false)
  const [demoDone, setDemoDone] = useState(false)
  const touchedRef = useRef(false)
  const rooms = t('process.v2.rooms').split('|')

  // Nacrt → (sam od sebe) 3D prikaz, ako posetilac nije već kliknuo
  useEffect(() => {
    if (!seen) return
    touchedRef.current = false
    const timers: number[] = []
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    later(0, () => {
      setMode('2d')
      setRoom(null)
      setRendered(false)
      setDemoDone(false)
    })
    later(reduce ? 0 : 3000, () => {
      if (touchedRef.current) return
      setMode('3d')
      setRenders((r) => r + 1)
    })
    later(reduce ? 0 : 5200, () => setDemoDone(true))
    return () => timers.forEach(clearTimeout)
  }, [seen, run, reduce])

  // 3D prikaz je „spreman" kada render prođe preko cele slike
  useEffect(() => {
    if (mode !== '3d') return
    const id = window.setTimeout(() => setRendered(true), reduce ? 0 : 2300)
    return () => {
      clearTimeout(id)
      setRendered(false)
    }
  }, [mode, renders, reduce])

  const onTouch = () => {
    touchedRef.current = true
    touch()
  }
  const show = (m: '2d' | '3d') => {
    onTouch()
    if (m === '3d' && mode !== '3d') setRenders((r) => r + 1)
    setMode(m)
  }

  const draw = (delay: number, duration = 0.7) => ({
    initial: reduce ? false : { pathLength: 0, opacity: 0 },
    animate: seen ? { pathLength: 1, opacity: 1 } : undefined,
    transition: { pathLength: { duration, delay, ease: inOut }, opacity: { duration: 0.2, delay } },
  })
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0 },
    animate: seen ? { opacity: 1 } : undefined,
    transition: { duration: 0.5, delay, ease },
  })

  return (
    <Window
      title={t('process.v2.window')}
      hint={seen && demoDone && !touched ? t('process.v2.hint') : null}
      onReplay={replay}
    >
      <div
        ref={ref}
        className="relative h-full overflow-hidden bg-[#fbf5ea] bg-[linear-gradient(rgba(107,66,38,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(107,66,38,0.07)_1px,transparent_1px)] bg-[size:16px_16px]"
      >
        {/* 2D / 3D */}
        <div className="absolute left-2.5 top-2.5 z-20 flex rounded-full bg-[#fffaf1]/95 p-1 shadow-[inset_0_0_0_1px_rgba(107,66,38,0.15),0_10px_24px_-14px_rgba(74,45,25,0.7)] backdrop-blur-sm">
          {(['2d', '3d'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => show(m)}
              className={`relative cursor-pointer rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] transition-colors duration-300 ${
                mode === m ? 'text-brand-cream' : 'text-brand-brown/70 hover:text-brand-brown'
              }`}
            >
              {mode === m && (
                <motion.span
                  layoutId={`design-mode-${gid}`}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-brand-brown"
                />
              )}
              <span className="relative">{m === '2d' ? t('process.v2.plan') : t('process.v2.view3d')}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {mode === '2d' ? (
            <motion.div
              key={`plan-${run}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0 pt-7"
            >
              <svg viewBox="40 18 260 150" className="h-full w-full" role="img" aria-label={t('process.v2.plan')}>
                {/* Prostorije (klik / hover) */}
                {ROOMS.map(([x, y, w, h], i) => (
                  <motion.rect
                    key={i}
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    {...fade(1.2)}
                    fill={room === i ? 'rgba(107,66,38,0.16)' : 'rgba(107,66,38,0)'}
                    className="cursor-pointer transition-[fill] duration-300"
                    onClick={() => {
                      onTouch()
                      setRoom(i)
                    }}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setRoom(i)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && setRoom(null)}
                  />
                ))}
                {/* Terasa */}
                <motion.rect
                  x="245"
                  y="46"
                  width="44"
                  height="95"
                  fill="none"
                  stroke="#6b4226"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  pointerEvents="none"
                  {...draw(0.9, 0.6)}
                />
                {Array.from({ length: 6 }, (_, i) => (
                  <motion.line
                    key={i}
                    x1={251 + i * 7}
                    y1="49"
                    x2={251 + i * 7}
                    y2="138"
                    stroke="#6b4226"
                    strokeWidth="0.5"
                    opacity="0.25"
                    pointerEvents="none"
                    {...fade(1.3)}
                  />
                ))}
                {/* Zidovi */}
                {WALLS.map((d, i) => (
                  <motion.path
                    key={i}
                    d={d}
                    fill="none"
                    stroke="#6b4226"
                    strokeWidth={i === 0 ? 4 : 2.6}
                    strokeLinecap="square"
                    pointerEvents="none"
                    {...draw(0.1 + i * 0.35, i === 0 ? 1 : 0.6)}
                  />
                ))}
                {/* Prozori */}
                {WINDOWS.map(([x, y, w, h], i) => (
                  <motion.g key={i} pointerEvents="none" {...fade(1 + i * 0.06)}>
                    <rect x={x} y={y} width={w} height={h} fill="#fffaf1" stroke="#6b4226" strokeWidth="0.8" />
                    {w > h ? (
                      <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke="#6b4226" strokeWidth="0.6" />
                    ) : (
                      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#6b4226" strokeWidth="0.6" />
                    )}
                  </motion.g>
                ))}
                {/* Vrata */}
                {DOORS.map((d, i) => (
                  <motion.path
                    key={i}
                    d={d}
                    fill="none"
                    stroke="#6b4226"
                    strokeWidth="0.8"
                    strokeDasharray="2 2"
                    pointerEvents="none"
                    {...draw(1.1 + i * 0.1, 0.5)}
                  />
                ))}
                {/* Nameštaj */}
                {FURNITURE.map((d, i) => (
                  <motion.path
                    key={i}
                    d={d}
                    fill="rgba(107,66,38,0.06)"
                    stroke="#6b4226"
                    strokeWidth="0.8"
                    strokeOpacity="0.6"
                    pointerEvents="none"
                    {...draw(1.3 + i * 0.12, 0.6)}
                  />
                ))}
                {/* Natpisi */}
                {ROOMS.map(([, , , , lx, ly], i) => (
                  <motion.text
                    key={i}
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    pointerEvents="none"
                    transform={i === 3 ? `rotate(-90 ${lx} ${ly})` : undefined}
                    {...fade(1.7 + i * 0.1)}
                    className="font-sans uppercase transition-[fill] duration-300"
                    style={{
                      fontSize: 7.5,
                      letterSpacing: '0.12em',
                      fontWeight: room === i ? 800 : 700,
                      fill: room === i ? '#6b4226' : 'rgba(107,66,38,0.62)',
                    }}
                  >
                    {rooms[i]}
                  </motion.text>
                ))}
                {/* Kota */}
                <motion.g pointerEvents="none" {...fade(1.9)} stroke="#6b4226" strokeOpacity="0.45" strokeWidth="0.6">
                  <line x1="55" y1="164" x2="245" y2="164" />
                  <line x1="55" y1="161" x2="55" y2="167" />
                  <line x1="245" y1="161" x2="245" y2="167" />
                </motion.g>
              </svg>
            </motion.div>
          ) : (
            <motion.div
              key={`render-${renders}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              {/* Žičani model */}
              <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
                {WIRE.map((d, i) => (
                  <motion.path
                    key={i}
                    d={d}
                    fill="none"
                    stroke="#6b4226"
                    strokeOpacity="0.55"
                    strokeWidth="0.8"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, delay: i * 0.03, ease: inOut }}
                  />
                ))}
              </svg>
              {/* Render prelazi preko žičanog modela */}
              <motion.div
                className="absolute inset-0 bg-[linear-gradient(180deg,#f6ead3,#efe2c8)]"
                initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 1.5, delay: 0.55, ease: inOut }}
              >
                <House3D gid={gid} />
              </motion.div>
              {!reduce && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-y-0 w-0.5 bg-brand-brown shadow-[0_0_14px_3px_rgba(255,190,120,0.9)]"
                  initial={{ left: '0%', opacity: 0 }}
                  animate={{ left: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.5, delay: 0.55, ease: inOut }}
                />
              )}
              {/* Napredak renderovanja */}
              <div className={`absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-full bg-[#fffaf1]/90 px-3 py-1.5 shadow-[inset_0_0_0_1px_rgba(107,66,38,0.12)] backdrop-blur-sm transition-opacity duration-500 ${rendered ? 'opacity-0' : 'opacity-100'}`}>
                <span className="shrink-0 text-[10px] font-semibold text-brand-brown/65">
                  {t('process.v2.rendering')}
                </span>
                <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-brand-brown/15">
                  <motion.span
                    className="absolute inset-0 origin-left rounded-full bg-brand-brown"
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1.5, delay: 0.55, ease: inOut }}
                  />
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Badge show={mode === '3d' && rendered} className="bottom-2.5 right-2.5">
          {t('process.v2.ready')}
        </Badge>
      </div>
    </Window>
  )
}
