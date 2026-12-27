import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { ArrowRight, ChevronDown, Expand } from 'lucide-react'
import { useI18n } from '../i18n/LanguageContext'
import { softEase } from '../lib/motion'
import Lightbox from './Lightbox'
import { heroImage, layoutMosaic, lerpRect, tileShift, type Geometry } from './mosaic/layout'

/**
 * „Ovako izgledaju naše kuće": jedna fotografija preko celog ekrana koja se dok
 * se skroluje smanji na celu kuću, a oko nje se slože i ostale — kao da se
 * kamera povlači unazad. Na kraju je sve jedna tabla sa pozivom na modele.
 */

const HERO = { src: '/brvnara_photo/Photo_7.jpg', title: 'homes.r4.title' }
/** Redosled u tabli: na računaru leva kolona pa desna, na telefonu redom po dve */
const TILES = [
  { photo: 'Photo_1', title: 'homes.r1.title', position: '60% 50%' },
  { photo: 'Photo_4', title: 'homes.r2.title', position: '50% 42%' },
  { photo: 'Photo_3', title: 'homes.r1.title', position: '70% 50%' },
  { photo: 'Photo_5', title: 'homes.r3.title', position: '55% 50%' },
  { photo: 'Photo_2', title: 'homes.r1.title', position: '55% 50%' },
  { photo: 'Photo_8', title: 'homes.r5.title', position: '45% 50%' },
]

const clamp = (v: number) => Math.min(1, Math.max(0, v))
/** Deo napretka od `a` do `b`, mekan na oba kraja */
const phase = (p: number, a: number, b: number) => {
  const k = clamp((p - a) / (b - a))
  return k * k * (3 - 2 * k)
}

/** `*reči*` u naslovu idu kurzivom */
function Title({ text }: { text: string }) {
  return text.split('*').map((part, i) =>
    i % 2 ? (
      <span key={i} className="font-normal italic">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

function Tile({
  index,
  geo,
  zoom,
  near,
  onOpen,
  onReveal,
}: {
  index: number
  geo: Geometry
  zoom: MotionValue<number>
  near: boolean
  onOpen: () => void
  /** tastaturom se stiglo do sličice koja možda još nije u kadru */
  onReveal: () => void
}) {
  const { t } = useI18n()
  const tile = TILES[index]
  const rect = geo.tiles[index]
  const transform = useTransform(zoom, (e) => {
    const { x, y, s } = tileShift(geo, index, e)
    return `translate3d(${x}px, ${y}px, 0) scale(${s})`
  })
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && onReveal()}
      aria-label={t(tile.title)}
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, transform }}
      className="group/tile absolute cursor-zoom-in overflow-hidden rounded-[18px] bg-[#cdb894] will-change-transform sm:rounded-[22px]"
    >
      {near && (
        <img
          src={`/brvnara_photo/mozaik/${tile.photo}.webp`}
          alt=""
          decoding="async"
          style={{ objectPosition: tile.position }}
          className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover/tile:scale-[1.05]"
        />
      )}
      <Caption>{t(tile.title)}</Caption>
    </motion.button>
  )
}

/** Naziv kuće — pojavi se kada se pređe mišem */
function Caption({ children }: { children: ReactNode }) {
  return (
    <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#1d120a]/85 to-transparent px-4 pb-3.5 pt-12 text-left text-[13px] font-semibold leading-snug text-brand-cream opacity-0 transition-opacity duration-300 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100">
      {children}
      <Expand className="mb-0.5 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
    </span>
  )
}

/** Poziv na modele — poslednji deo table */
function Panel() {
  const { t } = useI18n()
  return (
    // Red ili kolona — prema širini samog poziva, ne ekrana (na računaru stoji u srednjoj koloni)
    <div className="@container">
      <div className="relative flex flex-col gap-5 overflow-hidden rounded-[22px] bg-brand-brown p-6 text-brand-cream @xl:flex-row @xl:items-center @xl:justify-between @xl:gap-7 @xl:px-7">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(240,230,210,0.16),transparent_65%)]"
        />
        <div className="min-w-0">
          <h3 className="text-[1.6rem] leading-[1.15] text-brand-cream sm:text-[1.7rem]">{t('mosaic.ask')}</h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-cream/80">{t('mosaic.text')}</p>
        </div>
        <Link
          to="/modeli"
          className="group relative flex min-h-[52px] w-fit shrink-0 items-center gap-4 rounded-full bg-brand-cream py-2 pl-6 pr-2 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-brown transition-transform duration-300 hover:-translate-y-0.5"
        >
          {t('intro.cta')}
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-brown text-brand-cream transition-transform duration-300 group-hover:translate-x-0.5">
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
          </span>
        </Link>
      </div>
    </div>
  )
}

export default function HouseMosaic() {
  const { t, lang } = useI18n()
  const reduce = !!useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const near = useInView(sectionRef, { once: true, margin: '1200px 0px' })
  const [geo, setGeo] = useState<Geometry | null>(null)
  const [photo, setPhoto] = useState<number | null>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const measure = measureRef.current
    const screen = screenRef.current
    if (!section || !measure || !screen) return
    const update = () => {
      const width = section.clientWidth
      // Visina bez trake pregledača (100svh), da tabla na telefonu ne poskakuje.
      // Meri se poseban element: visina same scene zavisi od rasporeda koji se ovde računa.
      const height = screen.clientHeight
      setGeo((old) => {
        const next = layoutMosaic(width, height, measure.offsetHeight, reduce)
        // Širina teksta zavisi od širine sredine, pa se meri još jednom kada se ona promeni
        return JSON.stringify(old) === JSON.stringify(next) ? old : next
      })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(section)
    observer.observe(measure)
    observer.observe(screen)
    return () => observer.disconnect()
  }, [reduce, lang])

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  // Točkić miša ide na skokove — opruga ih ublaži
  const smooth = useSpring(scrollYProgress, { stiffness: 170, damping: 32, mass: 0.5 })
  const still = !geo || geo.still
  const zoom = useTransform(smooth, (p) => (still ? 1 : phase(p, 0.06, 0.8)))

  const clipPath = useTransform(zoom, (e) => {
    if (!geo) return 'inset(0px)'
    const r = lerpRect(geo.from, geo.hero, e)
    return `inset(${r.y}px ${geo.width - r.x - r.w}px ${geo.height - r.y - r.h}px ${r.x}px round ${22 * e}px)`
  })
  const heroTransform = useTransform(zoom, (e) => {
    if (!geo) return 'none'
    const { x, y, s } = heroImage(geo, e)
    return `translate3d(${x}px, ${y}px, 0) scale(${s})`
  })
  const titleOpacity = useTransform(zoom, (e) => 1 - clamp(e / 0.32))
  const titleY = useTransform(zoom, (e) => -70 * clamp(e / 0.32))
  const panelOpacity = useTransform(zoom, (e) => clamp((e - 0.8) / 0.18))
  const panelY = useTransform(zoom, (e) => 34 * (1 - clamp((e - 0.8) / 0.2)))
  const panelEvents = useTransform(panelOpacity, (o) => (o > 0.5 ? ('auto' as const) : ('none' as const)))

  // Tastatura: složi celu tablu, da se vidi na čemu je fokus
  const reveal = () => {
    const track = stageRef.current?.parentElement
    if (still || !track || zoom.get() > 0.9) return
    window.scrollTo({ top: track.getBoundingClientRect().bottom + window.scrollY - window.innerHeight })
  }

  const gallery = [
    { src: HERO.src, caption: t(HERO.title) },
    ...TILES.map((x) => ({ src: `/brvnara_photo/${x.photo}.jpg`, caption: t(x.title) })),
  ]

  return (
    <section
      ref={sectionRef}
      aria-label={t('mosaic.title').replace(/\*/g, '')}
      className="relative pb-6 sm:pb-10"
    >
      <div ref={screenRef} aria-hidden="true" className="invisible absolute left-0 top-0 h-svh w-0" />
      {/* Koliko mesta traži poziv na modele u srednjoj koloni (nevidljivo, samo za merenje) */}
      <div aria-hidden="true" className="invisible absolute inset-x-0 top-0 h-0 overflow-hidden">
        <div ref={measureRef} style={{ width: geo?.hero.w ?? 600 }} inert>
          <Panel />
        </div>
      </div>

      {still && geo && (
        <h2 className="mx-auto max-w-7xl px-5 pb-8 text-4xl leading-tight text-brand-green sm:px-8 sm:text-5xl">
          <Title text={t('mosaic.title')} />
        </h2>
      )}

      {/* Dužina puta: dok se kroz nju prolazi, scena stoji, a kamera se povlači */}
      <div className={still ? '' : 'h-[210svh] lg:h-[235svh]'}>
        <div
          ref={stageRef}
          className={`overflow-clip ${still ? 'relative' : 'sticky top-0 h-svh'}`}
          style={still && geo ? { height: geo.height } : undefined}
        >
          {geo && (
            <>
              {TILES.map((x, i) => (
                <Tile key={x.photo} index={i} geo={geo} zoom={zoom} near={near} onOpen={() => setPhoto(i + 1)} onReveal={reveal} />
              ))}

              {/* Glavna fotografija */}
              <motion.button
                type="button"
                onClick={() => setPhoto(0)}
                aria-label={t(HERO.title)}
                style={{ clipPath }}
                className="group/tile absolute inset-0 cursor-zoom-in"
              >
                {near && (
                  <motion.img
                    src={HERO.src}
                    alt=""
                    decoding="async"
                    style={{ width: geo.image.w, height: geo.image.h, transform: heroTransform }}
                    className="absolute left-0 top-0 max-w-none origin-top-left will-change-transform"
                  />
                )}
                <motion.span
                  aria-hidden="true"
                  style={{ opacity: titleOpacity }}
                  className="absolute inset-0 bg-gradient-to-t from-[#0f1626]/85 via-[#0f1626]/15 to-[#0f1626]/30"
                />
              </motion.button>

              {!still && (
                <motion.div
                  style={{ opacity: titleOpacity, y: titleY }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-24 sm:px-8 sm:pb-16"
                >
                  <div className="mx-auto flex max-w-7xl items-end justify-between gap-6">
                    <h2 className="max-w-[12ch] text-[2.9rem] leading-[1.02] tracking-[-0.02em] text-brand-cream sm:text-7xl lg:text-[5.6rem]">
                      <Title text={t('mosaic.title')} />
                    </h2>
                    <span className="mb-3 hidden h-14 w-14 shrink-0 place-items-center rounded-full border border-brand-cream/40 text-brand-cream sm:grid" aria-hidden="true">
                      <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
                        <ChevronDown className="h-6 w-6" strokeWidth={1.8} />
                      </motion.span>
                    </span>
                  </div>
                </motion.div>
              )}

              {geo.panel && (
                <motion.div
                  className="absolute"
                  style={{
                    left: geo.panel.x,
                    top: geo.panel.y,
                    width: geo.panel.w,
                    opacity: panelOpacity,
                    y: panelY,
                    pointerEvents: panelEvents,
                  }}
                >
                  <Panel />
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Gde poziv ne staje uz fotografije (telefon, nizak ekran), stoji ispod njih */}
      {geo && !geo.panel && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-6% 0px' }}
          transition={{ duration: 0.7, ease: softEase }}
          className="mx-auto max-w-3xl px-4 sm:px-5"
        >
          <Panel />
        </motion.div>
      )}

      <Lightbox images={gallery} index={photo} onIndex={setPhoto} onClose={() => setPhoto(null)} />
    </section>
  )
}
