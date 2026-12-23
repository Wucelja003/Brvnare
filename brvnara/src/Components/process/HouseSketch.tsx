import { useId, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ease } from './scene'

/** Tip kuće iz prvog pitanja: 0 vikendica · 1 porodična kuća · 2 luksuzna brvnara */
export type HouseKind = 0 | 1 | 2
/** Dodaci iz drugog pitanja, istim redom kao odgovori */
export type Extras = [terrace: boolean, fireplace: boolean, sauna: boolean]

const GROUND = 170

// Gde stoje dodaci uz svaku kuću (kadar 320 × 200)
const PLACE = [
  { deck: [38, 100], chimney: [184, 76, 44], sauna: 262 },
  { deck: [34, 95], chimney: [198, 54, 48], sauna: 278 },
  { deck: [8, 67], chimney: [146, 44, 50], sauna: 290 },
] as const

// Obris koji se iscrta čim se kuća izabere
const OUTLINE = [
  'M98 170 L160 50 L222 170 Z',
  'M94 170 V118 M74 122 L160 52 L246 122 M226 118 V170 M94 170 H226',
  'M66 170 V112 M52 118 L117 40 L182 118 M168 116 H262 M254 122 V170 M66 170 H254',
]

/** Deo kuće koji se spusti na svoje mesto */
function Piece({ delay, reduce, children }: { delay: number; reduce: boolean; children: ReactNode }) {
  return (
    <motion.g
      initial={reduce ? false : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease }}
    >
      {children}
    </motion.g>
  )
}

/** Dodatak (terasa, kamin, sauna): izraste iz tla kada se izabere */
function Extra({ show, delay, reduce, children }: { show: boolean; delay: number; reduce: boolean; children: ReactNode }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.g
          initial={reduce ? false : { opacity: 0, scaleY: 0.2 }}
          animate={{ opacity: 1, scaleY: 1, transition: { duration: 0.5, delay, ease } }}
          exit={{ opacity: 0, scaleY: 0.4, transition: { duration: 0.2 } }}
          style={{ transformBox: 'fill-box', originX: 0.5, originY: 1 }}
        >
          {children}
        </motion.g>
      )}
    </AnimatePresence>
  )
}

function Smoke({ x, y, small }: { x: number; y: number; small?: boolean }) {
  const k = small ? 0.6 : 1
  return (
    <>
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={4 * k}
          fill="#fffaf1"
          stroke="#cdbb9b"
          strokeWidth={0.5}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
          animate={{ opacity: [0, 0.85, 0], x: [0, 5 * k, 12 * k], y: [0, -14 * k, -30 * k], scale: [0.4, 1, 1.7] }}
          transition={{ duration: 2.6, delay: 0.5 + i * 0.85, repeat: Infinity, ease: 'easeOut' }}
        />
      ))}
    </>
  )
}

/**
 * Skica kuće koja nastaje iz odgovora u upitniku: tip kuće iscrta kuću,
 * dodaci se pojave uz nju, a kada je upitnik poslat — upale se svetla.
 */
export default function HouseSketch({
  kind,
  extras,
  lit,
  reduce,
}: {
  kind: HouseKind | null
  extras: Extras
  lit: boolean
  reduce: boolean
}) {
  const id = useId().replace(/:/g, '')
  const url = (name: string) => `url(#${id}-${name})`

  // Staklo: danju hladno, a kada je upitnik poslat toplo svetli
  const glass = (d: string, frame = 1.8) => (
    <g key={d}>
      <path d={d} fill={url('day')} />
      <motion.path
        d={d}
        fill={url('warm')}
        initial={false}
        animate={{ opacity: lit ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.7, ease }}
      />
      <path d={d} fill="none" stroke="#f6ead3" strokeWidth={frame} strokeLinejoin="round" />
    </g>
  )

  const house = (k: HouseKind) => {
    if (k === 0)
      return (
        <>
          <Piece delay={0.3} reduce={reduce}>
            <path d="M160 64 L214 170 H106 Z" fill={url('boards')} />
          </Piece>
          <Piece delay={0.45} reduce={reduce}>
            <path d="M94 170 L160 46 L226 170 L214 170 L160 66 L106 170 Z" fill="#4b3a2c" />
            <path d="M94 170 L160 46 L226 170" fill="none" stroke="#2f241b" strokeWidth="1.4" strokeLinejoin="round" />
          </Piece>
          <Piece delay={0.6} reduce={reduce}>
            {glass('M160 84 L183 130 H137 Z')}
            <path d="M160 84 V130" stroke="#f6ead3" strokeWidth="1.4" />
            {glass('M126 141 H143 V160 H126 Z')}
            {glass('M177 141 H194 V160 H177 Z')}
            <path d="M151 140 H169 V170 H151 Z" fill="#6b4226" stroke="#f6ead3" strokeWidth="1.6" />
            <circle cx="165" cy="156" r="1.3" fill="#f0d9a8" />
          </Piece>
        </>
      )
    if (k === 1)
      return (
        <>
          <Piece delay={0.3} reduce={reduce}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={i % 2 ? 94 : 88} y={161 - i * 9} width={i % 2 ? 132 : 144} height="9" rx="4.5" fill={url('log')} />
            ))}
          </Piece>
          <Piece delay={0.45} reduce={reduce}>
            <path d="M86 118 L160 58 L234 118 Z" fill={url('boards')} />
            <path d="M72 125 L160 50 L248 125 L234 125 L160 62 L86 125 Z" fill="#4b3a2c" />
            <path d="M72 125 L160 50 L248 125" fill="none" stroke="#2f241b" strokeWidth="1.4" strokeLinejoin="round" />
          </Piece>
          <Piece delay={0.6} reduce={reduce}>
            {glass('M104 130 H132 V155 H104 Z')}
            {glass('M188 130 H216 V155 H188 Z')}
            <path d="M118 130 V155 M202 130 V155" stroke="#f6ead3" strokeWidth="1.3" />
            {glass('M149 106 V90 L160 80 L171 90 V106 Z', 1.6)}
            <path d="M146 131 H174 V170 H146 Z" fill="#6b4226" stroke="#f6ead3" strokeWidth="1.6" />
            <path d="M155 133 V168 M165 133 V168" stroke="#5a3720" strokeWidth="0.8" />
            <circle cx="170" cy="151" r="1.5" fill="#f0d9a8" />
          </Piece>
        </>
      )
    return (
      <>
        <Piece delay={0.3} reduce={reduce}>
          <rect x="164" y="122" width="90" height="48" fill={url('boards')} />
          <rect x="160" y="114" width="102" height="10" rx="1.5" fill="#4b3a2c" />
          <path d="M66 170 V108 L117 48 L168 108 V170 Z" fill={url('boards')} />
        </Piece>
        <Piece delay={0.45} reduce={reduce}>
          <path d="M50 121 L117 38 L184 121 L172 121 L117 53 L62 121 Z" fill="#4b3a2c" />
          <path d="M50 121 L117 38 L184 121" fill="none" stroke="#2f241b" strokeWidth="1.4" strokeLinejoin="round" />
        </Piece>
        <Piece delay={0.6} reduce={reduce}>
          {glass('M117 66 L157 114 V168 H77 V114 Z')}
          <path d="M77 118 H157 M97 90 V168 M117 66 V168 M137 90 V168" stroke="#f6ead3" strokeWidth="1.4" />
          {glass('M178 134 H242 V168 H178 Z')}
          <path d="M199 134 V168 M221 134 V168" stroke="#f6ead3" strokeWidth="1.4" />
        </Piece>
      </>
    )
  }

  const place = kind === null ? null : PLACE[kind]
  // Kad se promeni tip kuće, izabrani dodaci stižu posle nje
  const late = reduce ? 0 : 0.05

  return (
    <svg viewBox="0 14 320 186" preserveAspectRatio="xMidYMid meet" className="absolute inset-x-0 top-0 h-[124%] w-full lg:h-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-log`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c99159" />
          <stop offset="0.55" stopColor="#b47a44" />
          <stop offset="1" stopColor="#8f5c32" />
        </linearGradient>
        <linearGradient id={`${id}-day`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9eee6" />
          <stop offset="1" stopColor="#a9b9ad" />
        </linearGradient>
        <linearGradient id={`${id}-warm`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe8bd" />
          <stop offset="1" stopColor="#efab5e" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#ffc983" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffc983" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-boards`} width="7" height="10" patternUnits="userSpaceOnUse">
          <rect width="7" height="10" fill="#c48d57" />
          <line x1="0.4" y1="0" x2="0.4" y2="10" stroke="#9c6537" strokeWidth="0.8" />
        </pattern>
      </defs>

      <circle cx="58" cy="46" r="14" fill="#ffd8a0" opacity="0.6" />
      {/* Brda u daljini, šira od kadra */}
      <path d="M-300 170 V120 Q-220 70 -140 112 Q-70 60 10 104 Q70 66 140 100 Q220 48 300 98 Q370 62 440 108 Q520 72 620 118 V170 Z" fill="#e6d6b4" opacity="0.75" />
      <path d="M-300 170 V142 Q-190 104 -90 138 Q0 104 90 136 Q190 100 280 134 Q380 102 470 140 Q550 116 620 142 V170 Z" fill="#d9cba2" opacity="0.7" />
      <motion.ellipse
        cx="160"
        cy="126"
        rx="150"
        ry="92"
        fill={url('glow')}
        initial={false}
        animate={{ opacity: lit ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.9, ease }}
      />
      {/* Okolina — trava je veća od kadra, da popuni i širi i viši prozor */}
      {[
        [20, 0.95],
        [303, 0.85],
      ].map(([x, k]) => (
        <g key={x} transform={`translate(${x} ${GROUND}) scale(${k})`}>
          <path d="M0 -58 L16 -20 H-16 Z" fill="#6a7854" />
          <path d="M0 -42 L20 -4 H-20 Z" fill="#59674a" />
          <rect x="-2.5" y="-4" width="5" height="6" fill="#6b4a32" />
        </g>
      ))}
      <rect x="-300" y={GROUND} width="920" height="400" fill="#cdc49a" />
      <rect x="-300" y={GROUND} width="920" height="2" fill="#b9b07f" />

      <AnimatePresence mode="wait" initial={false}>
        {kind === null || !place ? (
          // Još nema odgovora: isprekidan obris i znak pitanja
          <motion.g key="empty" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
            <motion.path
              d="M94 170 V118 M74 125 L160 52 L246 125 M226 118 V170"
              fill="none"
              stroke="#6b4226"
              strokeWidth="1.6"
              strokeDasharray="5 5"
              strokeLinecap="round"
              opacity="0.45"
              animate={reduce ? undefined : { strokeDashoffset: [0, -20] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
            />
            <text x="160" y="146" textAnchor="middle" fontSize="44" fontWeight="700" fill="#6b4226" opacity="0.4" className="font-serif">
              ?
            </text>
          </motion.g>
        ) : (
          <motion.g key={kind} exit={{ opacity: 0, y: 6, transition: { duration: 0.18 } }}>
            {/* Kamin: dimnjak je iza krova */}
            <Extra show={extras[1]} delay={late} reduce={reduce}>
              <rect x={place.chimney[0]} y={place.chimney[1]} width="13" height={place.chimney[2]} fill="#958a7f" />
              <rect x={place.chimney[0] - 2} y={place.chimney[1] - 4} width="17" height="5" rx="1" fill="#5e554c" />
            </Extra>
            {extras[1] && !reduce && <Smoke x={place.chimney[0] + 6} y={place.chimney[1] - 8} />}

            {house(kind)}

            <motion.path
              d={OUTLINE[kind]}
              fill="none"
              stroke="#6b4226"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduce ? false : { pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: 0 }}
              transition={{ pathLength: { duration: 0.6, ease: 'easeInOut' }, opacity: { duration: 0.3, delay: 0.7 } }}
            />

            {/* Terasa */}
            <Extra show={extras[0]} delay={late} reduce={reduce}>
              {Array.from({ length: 7 }, (_, i) => {
                const x = place.deck[0] + 2 + (i * (place.deck[1] - place.deck[0] - 4)) / 6
                return <line key={i} x1={x} y1="142" x2={x} y2="160" stroke="#8d5a31" strokeWidth={i % 6 ? 1.1 : 2.2} />
              })}
              <rect x={place.deck[0]} y="140" width={place.deck[1] - place.deck[0]} height="3" rx="1.5" fill="#b07a47" />
              <rect x={place.deck[0] - 2} y="159" width={place.deck[1] - place.deck[0] + 2} height="5" rx="1" fill="#d3a46b" />
              <rect x={place.deck[0]} y="164" width={place.deck[1] - place.deck[0]} height="6" fill="#9c693d" />
            </Extra>

            {/* Sauna: bure sa vratancima i dimnjakom */}
            <Extra show={extras[2]} delay={late} reduce={reduce}>
              <rect x={place.sauna + 5} y="122" width="4" height="16" fill="#5e554c" />
              <circle cx={place.sauna - 6} cy="151" r="18" fill="#8f5c32" />
              <circle cx={place.sauna} cy="151" r="18" fill="#c48d57" stroke="#8d5a31" strokeWidth="2.2" />
              <path d={`M${place.sauna - 7} 167 V145 a7 7 0 0 1 14 0 V167 Z`} fill="#6b4226" stroke="#f6ead3" strokeWidth="1.2" />
              <circle cx={place.sauna} cy="146" r="2.6" fill={lit ? '#ffd796' : '#cfd9ce'} />
              <path d={`M${place.sauna - 20} 170 L${place.sauna - 13} 163 M${place.sauna + 16} 170 L${place.sauna + 11} 163`} stroke="#5a3720" strokeWidth="3" />
            </Extra>
            {extras[2] && !reduce && <Smoke x={place.sauna + 7} y={118} small />}
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  )
}
