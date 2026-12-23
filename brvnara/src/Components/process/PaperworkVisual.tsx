import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Crosshair, Layers2, Ruler, type LucideIcon } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageContext'
import { numberLocale } from '../../i18n/translations'
import { Window } from './shared'
import { ease, inOut, useScene } from './scene'

/* ---------- Katastarski plan (pogled odozgo, 320 × 240) ---------- */

type P = [number, number]
/** Međne tačke naše parcele — stranice su skoro iste dužine, pa laser ide ravnomerno */
const CORNERS: P[] = [[96, 60], [224, 49], [236, 176], [102, 192]]
const PARCEL = `M${CORNERS.map((c) => c.join(' ')).join(' L')} Z`
/** Instrument geometra */
const STATION: P = [160, 154]
/** Koliko laser obilazi među (s) */
const SWEEP = 1.7

const NEIGHBOURS = [
  'M96 60 L88 0', 'M96 60 L0 72', 'M224 49 L216 0', 'M224 49 L320 40', 'M236 176 L320 166', 'M102 192 L0 204',
]
const CONTOURS = [
  'M-5 40 C60 20 110 44 170 22 S280 18 325 6',
  'M-5 98 C50 80 100 104 160 84 S270 78 325 58',
  'M-5 150 C60 130 110 156 175 134 S275 128 325 108',
]
const TREES: [number, number, number][] = [
  [116, 78, 6], [212, 158, 7], [221, 143, 5], [66, 92, 8], [78, 158, 6], [254, 128, 8], [262, 72, 6], [30, 180, 9], [296, 140, 7],
]

// Kuća u svom koordinatnom sistemu (sredina je 0,0), okrenuta uz među
const HOUSE = 'translate(166 114) rotate(-5)'
const HW = 36
const HH = 26

const ICONS: LucideIcon[] = [Crosshair, Ruler, Layers2]

/**
 * Korak 4 — Papirologija i uknjižba.
 * Geometar laserom obeleži među, idejni projekat dobije kote i mere, prijave se
 * temelji, a na kraju plan dobije pečat. Klik na dokument vraća na taj deo.
 * Brojevi na planu su samo primer.
 */
export default function PaperworkVisual() {
  const { t, lang } = useI18n()
  const { reduce, ref, replay, run, seen, touch, touched } = useScene()
  const docs = t('process.vp.docs').split('|')
  // 0 prazan plan · 1 geometar · 2 idejni projekat · 3 temelji · 4 uknjiženo
  const [stage, setStage] = useState(0)
  /** Koliko puta je koji dokument otvoren — crta se ponovo samo njegov deo */
  const [visits, setVisits] = useState([0, 0, 0])
  const timers = useRef<number[]>([])
  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])
  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  useEffect(() => {
    if (!seen) return
    clearTimers()
    later(0, () => setStage(reduce ? 4 : 0))
    if (!reduce) {
      later(500, () => setStage(1))
      later(2600, () => setStage(2))
      later(4400, () => setStage(3))
      later(5900, () => setStage(4))
    }
    return clearTimers
  }, [seen, run, reduce, later, clearTimers])

  const open = (i: number) => {
    clearTimers()
    touch()
    setVisits((v) => v.map((n, j) => (j === i ? n + 1 : n)))
    setStage(i + 1)
    // Posle prijave temelja sledi pečat
    if (i === 2) later(reduce ? 0 : 1500, () => setStage(4))
  }

  const num = (v: number) =>
    new Intl.NumberFormat(numberLocale(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v)
  const line = (delay: number, duration = 0.6) => ({
    initial: reduce ? (false as const) : { pathLength: 0 },
    animate: { pathLength: 1 },
    transition: { duration, delay, ease: inOut },
  })
  const fade = (delay: number) => ({
    initial: reduce ? (false as const) : { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.4, delay },
  })
  const gone = { opacity: 0, transition: { duration: 0.25 } }
  const loop = [...CORNERS, CORNERS[0]]
  const label = { fontSize: 8.5, fontWeight: 700, fill: '#6b4226' }

  return (
    <Window
      title={t('process.vp.window')}
      hint={seen && stage === 4 && !touched ? t('process.vp.hint') : null}
      onReplay={() => {
        clearTimers()
        replay()
      }}
    >
      <div
        ref={ref}
        className="grid h-full grid-cols-[1.12fr_1fr] gap-2 p-2 sm:gap-3 sm:p-3 lg:grid-cols-1 lg:grid-rows-[minmax(0,1fr)_116px] lg:p-4"
      >
        {/* Plan */}
        <motion.div
          className="relative min-h-0 min-w-0 overflow-hidden rounded-[14px] bg-[#f4e8d0] shadow-[inset_0_0_0_1px_rgba(107,66,38,0.14)]"
          animate={stage === 4 && !reduce ? { y: [0, 3, 0] } : { y: 0 }}
          transition={{ duration: 0.25, delay: 0.22 }}
        >
          <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {/* Okolina: izohipse, put, susedne parcele i drveće */}
            <g fill="none" stroke="#6b4226" strokeOpacity="0.13" strokeWidth="0.8">
              {CONTOURS.map((d) => <path key={d} d={d} />)}
            </g>
            <path d="M0 213 L320 175 L320 198 L0 236 Z" fill="#e3d1ae" />
            <path d="M0 224.5 L320 186.5" stroke="#fffaf1" strokeWidth="1.2" strokeDasharray="8 7" />
            <g fill="none" stroke="#6b4226" strokeOpacity="0.32" strokeWidth="0.8">
              {NEIGHBOURS.map((d) => <path key={d} d={d} />)}
            </g>
            <g fill="#6b4226" fillOpacity="0.16" stroke="#6b4226" strokeOpacity="0.3" strokeWidth="0.7">
              <rect x="22" y="108" width="38" height="26" transform="rotate(-5 41 121)" />
              <rect x="268" y="84" width="34" height="28" transform="rotate(-5 285 98)" />
            </g>
            <g className="font-sans" style={{ fontSize: 7, fontWeight: 600, fill: 'rgba(107,66,38,0.45)' }}>
              <text x="32" y="98">1203</text>
              <text x="276" y="76">1205</text>
            </g>
            {TREES.map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#8c9a78" fillOpacity="0.5" stroke="#5d6b4c" strokeOpacity="0.4" strokeWidth="0.6" />
            ))}

            {/* Naša parcela */}
            <motion.path
              d={PARCEL}
              fill="#5d7a4c"
              initial={false}
              animate={{ fillOpacity: stage === 4 ? 0.36 : stage >= 2 ? 0.16 : 0 }}
              transition={{ duration: reduce ? 0 : 0.7, ease }}
            />

            <AnimatePresence>
              {/* 1 — geometar: vrh lasera iscrtava među */}
              {stage >= 1 && (
                <motion.g key={`mera-${run}-${visits[0]}`} exit={gone}>
                  <motion.path
                    d={PARCEL}
                    fill="none"
                    stroke="#6b4226"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: SWEEP, delay: 0.2, ease: 'linear' }}
                  />
                  {/* Menja se poluprečnik, a ne `scale` — Safari bi tačku pomerio sa međe */}
                  {CORNERS.map(([x, y], i) => {
                    const pop = (r: number) => ({
                      initial: reduce ? (false as const) : { r: 0, opacity: 0 },
                      animate: { r, opacity: 1 },
                      transition: { duration: 0.35, ease, delay: 0.2 + (SWEEP * i) / 4 },
                    })
                    return (
                      <g key={x}>
                        <motion.circle cx={x} cy={y} r={4.6} fill="#fffaf1" stroke="#6b4226" strokeWidth="1.4" {...pop(4.6)} />
                        <motion.circle cx={x} cy={y} r={1.6} fill="#6b4226" {...pop(1.6)} />
                      </g>
                    )
                  })}
                  <motion.text x="198" y="172" className="font-sans" style={label} {...fade(1.6)}>
                    1204/2
                  </motion.text>
                </motion.g>
              )}

              {/* Geometar sa instrumentom — dok se meri */}
              {stage === 1 && (
                <motion.g key={`geometar-${run}-${visits[0]}`} {...fade(0)} exit={gone}>
                  {!reduce && (
                    <>
                      <motion.line
                        x1={STATION[0]}
                        y1={STATION[1]}
                        stroke="#c8502e"
                        strokeWidth="1.1"
                        strokeOpacity="0.85"
                        initial={{ x2: loop[0][0], y2: loop[0][1] }}
                        animate={{ x2: loop.map((c) => c[0]), y2: loop.map((c) => c[1]), opacity: [1, 1, 1, 1, 0] }}
                        transition={{ duration: SWEEP, delay: 0.2, ease: 'linear' }}
                      />
                      <motion.circle
                        r="3"
                        fill="#c8502e"
                        initial={{ cx: loop[0][0], cy: loop[0][1] }}
                        animate={{ cx: loop.map((c) => c[0]), cy: loop.map((c) => c[1]), opacity: [1, 1, 1, 1, 0] }}
                        transition={{ duration: SWEEP, delay: 0.2, ease: 'linear' }}
                      />
                    </>
                  )}
                  <g stroke="#3a2313" strokeWidth="1.4" strokeLinecap="round">
                    <path d="M160 158 L153 173 M160 158 L161 174 M160 158 L167 172" />
                    <rect x="155.5" y="150" width="9" height="8" rx="1.8" fill="#dcae6c" />
                    <path d="M141 164 L139 174 M144 164 L146 174" strokeWidth="2.2" />
                  </g>
                  <path d="M138.5 153.5 h8 l1 11 h-10 Z" fill="#c8702e" stroke="#3a2313" strokeWidth="0.9" strokeLinejoin="round" />
                  <path d="M146 156 L154 155" stroke="#c8702e" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx="142.5" cy="149.6" r="3.2" fill="#e8c39a" stroke="#3a2313" strokeWidth="0.8" />
                  <path d="M138.4 149 a4.1 4.1 0 0 1 8.2 0 Z" fill="#fffaf1" stroke="#3a2313" strokeWidth="0.9" strokeLinejoin="round" />
                </motion.g>
              )}

              {/* 2 — idejni projekat: osnova, mere i kote */}
              {stage >= 2 && (
                <motion.g key={`projekat-${run}-${visits[1]}`} exit={gone} transform={HOUSE}>
                  <motion.path d={`M${-HW} ${-HH} H${HW} V${HH} H${-HW} Z`} fill="#fffaf1" fillOpacity="0.85" stroke="#6b4226" strokeWidth="2.2" {...line(0.05, 0.7)} />
                  <motion.path d={`M-8 ${-HH} V-4 M-8 8 V${HH} M${-HW} 4 H-8 M${HW} -16 h13 v32 h-13`} fill="none" stroke="#6b4226" strokeWidth="1.1" {...line(0.5, 0.5)} />
                  <motion.g fill="none" stroke="#6b4226" strokeWidth="0.8" {...fade(0.8)}>
                    <path d={`M${-HW} ${-HH - 8} H${HW} M${-HW} ${-HH - 11} v6 M${HW} ${-HH - 11} v6`} />
                    <path d={`M${-HW - 8} ${-HH} V${HH} M${-HW - 11} ${-HH} h6 M${-HW - 11} ${HH} h6`} />
                  </motion.g>
                  <motion.g className="font-sans tabular-nums" style={label} textAnchor="middle" {...fade(0.95)}>
                    <text x="0" y={-HH - 11}>{num(10)}</text>
                    <text x={-HW - 11} y="0" transform={`rotate(-90 ${-HW - 11} 0)`}>{num(8)}</text>
                  </motion.g>
                </motion.g>
              )}

              {/* 3 — temelji: betonska ploča ispuni osnovu */}
              {stage >= 3 && (
                <motion.g key={`temelji-${run}-${visits[2]}`} exit={gone} transform={HOUSE}>
                  <motion.rect
                    x={-HW - 2}
                    y={-HH - 2}
                    height={HH * 2 + 4}
                    fill="#b9b2a4"
                    stroke="#6f685b"
                    strokeWidth="2.4"
                    initial={reduce ? false : { width: 0 }}
                    animate={{ width: HW * 2 + 4 }}
                    transition={{ duration: 0.75, ease: inOut }}
                  />
                  <motion.g stroke="#6f685b" strokeOpacity="0.55" strokeWidth="0.7" {...fade(0.55)}>
                    {[-24, -12, 0, 12, 24].map((x) => <path key={x} d={`M${x} ${-HH + 1} V${HH - 1}`} />)}
                    {[-13, 0, 13].map((y) => <path key={y} d={`M${-HW + 1} ${y} H${HW - 1}`} />)}
                  </motion.g>
                </motion.g>
              )}

              {/* Kote — ostaju čitljive i preko temelja */}
              {(stage === 2 || stage === 3) && (
                <motion.g key={`kote-${run}-${visits[1]}`} exit={gone} className="font-sans tabular-nums" {...fade(stage === 2 ? 1.05 : 0)}>
                  <rect x="146" y="107.5" width="42" height="13" rx="3" fill="#fffaf1" />
                  <path d="M150 111.5 h6 l-3 5 Z" fill="#6b4226" />
                  <text x="159" y="117.2" style={{ ...label, fontSize: 8 }}>±{num(0)}</text>
                  <path d="M112 171.5 h6 l-3 5 Z" fill="none" stroke="#6b4226" strokeWidth="0.9" />
                  <text x="121" y="177.2" style={{ ...label, fontSize: 8 }}>−{num(0.45)}</text>
                </motion.g>
              )}

              {/* 4 — kuća je na planu */}
              {stage >= 4 && (
                <motion.g key={`kuca-${run}`} exit={gone} transform={HOUSE}>
                  <motion.g
                    initial={reduce ? false : { opacity: 0, scale: 0.86 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45, ease }}
                  >
                    <rect x={-HW - 4} y={-HH - 4} width={HW * 2 + 8} height={HH + 4} fill="#8a5a37" />
                    <rect x={-HW - 4} y="0" width={HW * 2 + 8} height={HH + 4} fill="#6b4226" />
                    <path
                      d={[-24, -12, 0, 12, 24].map((x) => `M${x} ${-HH - 4} V${HH + 4}`).join(' ')}
                      stroke="#3a2313"
                      strokeOpacity="0.28"
                      strokeWidth="0.8"
                    />
                    <path d={`M${-HW - 4} 0 H${HW + 4}`} stroke="#dcae6c" strokeWidth="1.6" />
                    <rect x="-20" y="-14" width="8" height="8" fill="#d9c7a4" stroke="#3a2313" strokeWidth="0.9" />
                  </motion.g>
                </motion.g>
              )}
            </AnimatePresence>
          </svg>

          {/* Pečat */}
          <AnimatePresence>
            {stage === 4 && (
              <motion.div
                key={`pecat-${run}-${visits[2]}`}
                className="pointer-events-none absolute inset-x-1 bottom-[11%] flex justify-center lg:bottom-[9%]"
                initial={reduce ? false : { opacity: 0, scale: 2.1, rotate: -2 }}
                animate={{ opacity: 1, scale: 1, rotate: -7 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.28, ease: [0.5, 0, 0.9, 0.5] }}
              >
                <span className="rounded-[7px] border-2 border-brand-green bg-[#fffaf1]/95 p-[2px] shadow-[0_12px_26px_-12px_rgba(38,51,36,0.85)] lg:rounded-[10px] lg:border-[3px] lg:p-[3px]">
                  {/* Duža reč („Registreeritud") na telefonu ne staje u plan u punoj veličini */}
                  <span
                    className={`block whitespace-nowrap rounded-[4px] border border-brand-green/55 px-2 py-0.5 font-sans font-extrabold uppercase text-brand-green max-[359px]:px-1 max-[359px]:text-[10px] max-[359px]:tracking-normal sm:text-[15px] lg:px-4 lg:py-1 lg:text-[24px] lg:tracking-[0.12em] ${
                      t('process.vp.stamp').length >= 12 ? 'text-[10.5px] tracking-[0.03em]' : 'text-[12px] tracking-[0.08em]'
                    }`}
                  >
                    {t('process.vp.stamp')}
                  </span>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Dokumenti */}
        <ol className="grid min-h-0 min-w-0 grid-rows-3 gap-1.5 sm:gap-2 lg:grid-cols-3 lg:grid-rows-1 lg:gap-2.5">
          {docs.map((doc, i) => {
            const Icon = ICONS[i]
            const active = stage === i + 1
            const done = stage > i + 1
            return (
              <li key={doc} className="min-h-0 min-w-0">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => open(i)}
                  className={`relative flex h-full w-full cursor-pointer items-center gap-2 overflow-hidden rounded-[12px] px-2 text-left transition-[background-color,box-shadow,color] duration-300 max-[359px]:gap-1.5 max-[359px]:px-1.5 sm:px-3 lg:flex-col lg:items-start lg:justify-between lg:rounded-[14px] lg:p-3 ${
                    active || done
                      ? 'bg-white text-brand-brown shadow-[inset_0_0_0_1.5px_rgba(107,66,38,0.45),0_12px_24px_-18px_rgba(74,45,25,0.8)]'
                      : 'bg-brand-brown/[0.05] text-brand-brown/55 shadow-[inset_0_0_0_1px_rgba(107,66,38,0.12)] hover:bg-brand-brown/[0.09]'
                  }`}
                >
                  <span className="flex shrink-0 items-center justify-between lg:w-full">
                    <span
                      className={`grid h-6 w-6 place-items-center rounded-full transition-colors duration-300 max-[359px]:h-5 max-[359px]:w-5 lg:h-8 lg:w-8 ${
                        done ? 'bg-brand-green text-brand-cream' : active ? 'bg-brand-brown text-brand-cream' : 'bg-brand-brown/10'
                      }`}
                    >
                      {done ? (
                        <svg viewBox="0 0 24 24" className="h-3 w-3 lg:h-4 lg:w-4" aria-hidden="true">
                          <motion.path
                            d="M4 12l5 5L20 6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={3.2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={reduce ? false : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.35, ease }}
                          />
                        </svg>
                      ) : (
                        <Icon className="h-3 w-3 lg:h-4 lg:w-4" strokeWidth={2} aria-hidden="true" />
                      )}
                    </span>
                    <span className="hidden font-serif text-sm tabular-nums opacity-50 lg:block">{i + 1}/3</span>
                  </span>
                  <span className="min-w-0 text-[11.5px] font-bold leading-[1.2] hyphens-auto [overflow-wrap:anywhere] max-[359px]:text-[10.5px] sm:text-[13px] lg:text-sm">
                    {doc}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </Window>
  )
}
