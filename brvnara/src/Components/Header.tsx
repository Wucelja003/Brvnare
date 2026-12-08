import { ArrowUpRight, ChevronDown } from 'lucide-react'
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  type Transition,
  type Variants,
} from 'motion/react'
import { useCallback, useEffect, useId, useRef, useState, type FocusEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLenis } from 'lenis/react'
import { useI18n } from '../i18n/LanguageContext'
import { packagePlans } from '../data/packages'
import { showsPrices } from '../lib/pricing'
import { softEase } from '../lib/motion'
import CountryPicker from './CountryPicker'
import InquiryButton from './nav/InquiryButton'
import PackagesMenu from './nav/PackagesMenu'

const PACKAGES_HREF = '/paketi'
const CONDENSE_AT = 48

const NAV_LINKS = [
  { key: 'nav.process', to: '/proces' },
  { key: 'nav.models', to: '/modeli' },
  { key: 'nav.packagesShort', to: PACKAGES_HREF },
  { key: 'nav.about', to: '/o-nama' },
]

const EASE_OUT: Transition = { duration: 0.45, ease: softEase }
const EASE_IN: Transition = { duration: 0.22, ease: [0.4, 0, 1, 1] }
const SPRING: Transition = { type: 'spring', stiffness: 420, damping: 36 }

/* Ulaz: svaka grupa padne odozgo, pa joj elementi ulaze jedan za drugim */
const introGroup = (delay: number): Variants => ({
  hidden: { opacity: 0, y: -18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.1, ease: softEase, delay, delayChildren: delay + 0.25, staggerChildren: 0.055 },
  },
})
const introItem: Variants = {
  hidden: { opacity: 0, y: -6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: softEase } },
}

const isActive = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`)

// Znak (kućica) bojen maskom — braon
const logoMask: React.CSSProperties = {
  maskImage: 'url(/logo-mark.svg)',
  WebkitMaskImage: 'url(/logo-mark.svg)',
  maskSize: 'contain',
  WebkitMaskSize: 'contain',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
  maskPosition: 'center',
  WebkitMaskPosition: 'center',
}

function Burger({ open }: { open: boolean }) {
  const reduce = useReducedMotion()
  const t: Transition = reduce ? { duration: 0 } : EASE_OUT
  const bar = 'absolute left-0 h-[1.5px] w-full rounded-full bg-current'
  return (
    <span aria-hidden="true" className="relative block h-[9px] w-[16px]">
      <motion.span
        className={bar}
        initial={false}
        animate={open ? { top: '50%', y: '-50%', rotate: 45 } : { top: 0, y: 0, rotate: 0 }}
        transition={t}
      />
      <motion.span
        className={bar}
        initial={false}
        animate={open ? { top: '50%', y: '-50%', rotate: -45 } : { top: '100%', y: '-100%', rotate: 0 }}
        transition={t}
      />
    </span>
  )
}

/**
 * Meni paketa: hover ga otvara odmah, a zatvaranje sačeka trenutak da miš
 * stigne do panela. Fokus tastaturom ga drži otvorenim, Escape ga zatvara.
 */
function usePackagesMenu(pathname: string) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const timer = useRef<number | undefined>(undefined)
  const itemRef = useRef<HTMLLIElement | null>(null)

  const show = useCallback(() => {
    window.clearTimeout(timer.current)
    setOpen(true)
  }, [])
  const close = useCallback(() => {
    window.clearTimeout(timer.current)
    setOpen(false)
  }, [])
  const closeSoon = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(false), 140)
  }, [])

  // Zatvori na promenu strane
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      close()
      itemRef.current?.querySelector('a')?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close])

  return {
    open,
    id,
    close,
    triggerProps: {
      ref: itemRef,
      onMouseEnter: show,
      onMouseLeave: closeSoon,
      onFocus: (e: FocusEvent<HTMLLIElement>) => {
        if (e.target.matches(':focus-visible')) show()
      },
      onBlur: (e: FocusEvent<HTMLLIElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close()
      },
    },
  }
}

/** Linkovi (desktop): staklena oznaka sa braon linijom klizi ispod linka */
function LinkRow({ pathname }: { pathname: string }) {
  const { t } = useI18n()
  const [hover, setHover] = useState<string | null>(null)
  const reduce = useReducedMotion()
  const current = NAV_LINKS.find((l) => isActive(pathname, l.to))?.to ?? null
  const shown = hover ?? current
  const menu = usePackagesMenu(pathname)

  return (
    <ul className="relative hidden items-center lg:flex" onMouseLeave={() => setHover(null)}>
      {NAV_LINKS.map((link) => {
        const active = current === link.to
        const packages = link.to === PACKAGES_HREF
        return (
          <motion.li key={link.to} variants={introItem} className="relative" {...(packages ? menu.triggerProps : {})}>
            {shown === link.to && (
              <motion.span
                layoutId="nav-thumb"
                aria-hidden="true"
                className="absolute inset-0 overflow-hidden rounded-xl bg-brand-brown/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]"
                transition={reduce ? { duration: 0 } : SPRING}
              >
                <span className="absolute inset-x-3 bottom-0 h-px bg-brand-brown shadow-[0_0_10px_1px_rgba(107,66,38,0.45)]" />
              </motion.span>
            )}
            <Link
              to={link.to}
              onClick={packages ? menu.close : undefined}
              onMouseEnter={() => setHover(link.to)}
              onFocus={() => setHover(link.to)}
              onBlur={() => setHover(null)}
              aria-current={active ? 'page' : undefined}
              aria-expanded={packages ? menu.open : undefined}
              aria-controls={packages ? menu.id : undefined}
              className={`relative z-[1] inline-flex h-10 items-center rounded-xl px-3.5 text-[11.5px] font-bold uppercase tracking-[0.14em] transition-colors duration-300 ${
                active || hover === link.to || (packages && menu.open) ? 'text-brand-brown' : 'text-brand-brown/60'
              }`}
            >
              {t(link.key)}
              {packages && (
                <ChevronDown
                  aria-hidden="true"
                  className={`ml-1 h-3.5 w-3.5 transition-[transform,color] duration-300 ${
                    menu.open ? 'rotate-180 text-brand-brown' : 'text-brand-brown/40'
                  }`}
                />
              )}
              <span
                aria-hidden="true"
                className={`absolute right-[7px] top-[7px] h-[5px] w-[5px] rounded-full bg-brand-brown transition-[opacity,transform] duration-300 ${
                  active ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                }`}
              />
            </Link>
            {packages && <PackagesMenu open={menu.open} id={menu.id} onNavigate={menu.close} />}
          </motion.li>
        )
      })}
    </ul>
  )
}

/** Paketi u mobilnom meniju — rasklapaju se jedan za drugim */
function MobilePackages({ open, id, onNavigate }: { open: boolean; id: string; onNavigate: () => void }) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.ul
          id={id}
          className="overflow-hidden px-2"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1, transition: reduce ? { duration: 0 } : EASE_OUT }}
          exit={{ height: 0, opacity: 0, transition: reduce ? { duration: 0 } : EASE_IN }}
        >
          {packagePlans.map((p, i) => (
            <motion.li
              key={p.id}
              initial={reduce ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0, transition: { ...EASE_OUT, delay: reduce ? 0 : 0.06 + i * 0.04 } }}
            >
              <Link
                to={`/paketi#paket-${p.id}`}
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors active:bg-brand-brown/[0.06]"
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-serif text-sm font-bold ${
                    p.highlight ? 'bg-brand-brown text-brand-cream' : 'bg-brand-brown/10 text-brand-brown'
                  }`}
                >
                  {p.name.charAt(0)}
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-[15px] font-bold uppercase tracking-[0.06em] text-brand-green">
                    {p.name} · <span className="text-brand-brown">{p.pricePerM2}</span>
                    {showsPrices() && (
                      <span className="font-sans text-[11px] font-semibold normal-case tracking-normal text-brand-brown/50">
                        {' '}
                        {t('nav.perM2')}
                      </span>
                    )}
                  </span>
                  <span className="block truncate text-[12.5px] text-brand-brown/55">{p.tagline}</span>
                </span>
              </Link>
            </motion.li>
          ))}
          <li>
            <Link
              to="/paketi#poredjenje"
              onClick={onNavigate}
              className="mb-2 ml-2 mt-1 inline-flex text-[11px] font-bold uppercase tracking-[0.14em] text-brand-brown underline-offset-4 hover:underline"
            >
              {t('nav.compare')} →
            </Link>
          </li>
        </motion.ul>
      )}
    </AnimatePresence>
  )
}

function MobilePanel({
  open,
  id,
  pathname,
  onClose,
}: {
  open: boolean
  id: string
  pathname: string
  onClose: () => void
}) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const lenis = useLenis()
  const firstRef = useRef<HTMLAnchorElement>(null)
  const [packagesOpen, setPackagesOpen] = useState(false)
  const packagesId = useId()

  // Paketi su sklopljeni svaki put kada se meni ponovo otvori
  const [wasOpen, setWasOpen] = useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (!open) setPackagesOpen(false)
  }

  useEffect(() => {
    if (!open) return
    lenis?.stop()
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const timer = window.setTimeout(() => firstRef.current?.focus(), reduce ? 0 : 250)
    return () => {
      lenis?.start()
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
      window.clearTimeout(timer)
    }
  }, [open, onClose, reduce, lenis])

  const panel = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : {
        initial: { opacity: 0, scale: 0.92, y: -8 },
        animate: { opacity: 1, scale: 1, y: 0, transition: EASE_OUT },
        exit: { opacity: 0, scale: 0.96, y: -6, transition: EASE_IN },
      }
  const item = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0, transition: { ...EASE_OUT, delay: 0.1 + i * 0.05 } },
          exit: { opacity: 0, transition: { duration: 0.12 } },
        }

  const links = NAV_LINKS

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            key="scrim"
            type="button"
            aria-label={t('nav.close')}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#2a1a0f]/35 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            key="panel"
            id={id}
            role="dialog"
            aria-modal="true"
            aria-label={t('nav.menu')}
            className="fixed left-4 right-4 top-[5rem] z-50 origin-top-left overflow-clip rounded-3xl bg-[#faf6ec]/95 p-2 shadow-[0_30px_80px_-24px_rgba(42,26,15,0.55)] backdrop-blur-2xl lg:hidden"
            data-lenis-prevent
            {...panel}
          >
            <span aria-hidden="true" className="beam-border absolute inset-0" />
            <span
              aria-hidden="true"
              className="absolute -right-16 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(107,66,38,0.18),transparent_70%)]"
            />
            <div className="relative max-h-[calc(100svh-6.5rem)] overflow-y-auto overscroll-contain">
              <nav aria-label={t('nav.menu')} className="relative">
                <ul className="flex flex-col">
                  {links.map((link, i) => {
                    const active = isActive(pathname, link.to)
                    const packages = link.to === PACKAGES_HREF
                    return (
                      <motion.li key={link.to} {...item(i)} className={packages ? 'relative' : undefined}>
                        <Link
                          ref={i === 0 ? firstRef : undefined}
                          to={link.to}
                          onClick={onClose}
                          aria-current={active ? 'page' : undefined}
                          className="group flex items-center justify-between rounded-2xl px-4 py-3.5 font-serif text-[1.6rem] font-bold tracking-[-0.01em] text-brand-green transition-colors hover:bg-brand-brown/[0.06]"
                        >
                          <span className="flex items-center gap-3">
                            {active && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-brown" />}
                            <span className={active ? 'text-brand-brown' : undefined}>{t(link.key)}</span>
                          </span>
                          {!packages && (
                            <ArrowUpRight
                              aria-hidden="true"
                              className="h-5 w-5 text-brand-brown/35 transition-[transform,color] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-brown"
                            />
                          )}
                        </Link>
                        {packages && (
                          <>
                            <button
                              type="button"
                              onClick={() => setPackagesOpen((v) => !v)}
                              aria-expanded={packagesOpen}
                              aria-controls={packagesId}
                              aria-label={t('nav.packagesShort')}
                              className={`absolute right-1.5 top-1.5 grid h-11 w-11 cursor-pointer place-items-center rounded-xl transition-colors ${
                                packagesOpen ? 'bg-brand-brown text-brand-cream' : 'bg-brand-brown/[0.07] text-brand-brown/70'
                              }`}
                            >
                              <ChevronDown
                                aria-hidden="true"
                                className={`h-5 w-5 transition-transform duration-300 ${packagesOpen ? 'rotate-180' : ''}`}
                              />
                            </button>
                            <MobilePackages open={packagesOpen} id={packagesId} onNavigate={onClose} />
                          </>
                        )}
                      </motion.li>
                    )
                  })}
                </ul>
              </nav>
              <motion.div className="relative mt-3 p-1" {...item(links.length)}>
                <InquiryButton onClick={onClose} full />
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default function Header() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const [condensed, setCondensed] = useState(false)
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()
  const overlay = pathname === '/'

  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setCondensed(y > CONDENSE_AT))

  const close = useCallback(() => {
    setOpen(false)
    toggleRef.current?.focus()
  }, [])

  // Mobilni panel se zatvara na promenu strane i na prelazak na desktop
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const onChange = () => {
      if (media.matches) setOpen(false)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
        {/* Levo: logo + linkovi */}
        <motion.div
          variants={introGroup(0.15)}
          initial={reduce ? false : 'hidden'}
          animate="show"
          className={`pointer-events-auto relative z-10 flex h-12 items-center gap-1 rounded-2xl p-1 backdrop-blur-xl transition-[background-color,box-shadow] duration-500 ${
            condensed
              ? 'bg-[#faf6ec]/92 shadow-[0_18px_50px_-18px_rgba(53,71,51,0.55)]'
              : 'bg-[#faf6ec]/65 shadow-[0_12px_36px_-18px_rgba(53,71,51,0.4)]'
          }`}
        >
          <span aria-hidden="true" className="beam-border absolute inset-0" />

          <motion.div variants={introItem}>
            <Link
              to="/"
              onClick={() => setOpen(false)}
              aria-label="Dream of Home — početna"
              className="group relative flex h-10 items-center gap-2.5 rounded-xl px-2.5 transition-colors hover:bg-brand-brown/[0.06]"
            >
              <span
                aria-hidden="true"
                style={logoMask}
                className="h-7 w-10 shrink-0 bg-brand-brown transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105"
              />
              <span className="hidden whitespace-nowrap font-serif text-[15px] font-bold tracking-[0.02em] text-brand-green xl:inline">
                Dream <span className="font-normal italic text-brand-brown">of Home</span>
              </span>
            </Link>
          </motion.div>

          <motion.span variants={introItem} aria-hidden="true" className="mx-1 hidden h-5 w-px bg-brand-brown/15 lg:block" />

          <LinkRow pathname={pathname} />

          <motion.button
            variants={introItem}
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? t('nav.close') : t('nav.menu')}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-brand-brown/80 transition-colors hover:bg-brand-brown/[0.06] hover:text-brand-brown lg:hidden"
          >
            <Burger open={open} />
          </motion.button>
        </motion.div>

        {/* Desno: zemlja (jezik sajta) i upit */}
        <motion.div
          variants={introGroup(0.3)}
          initial={reduce ? false : 'hidden'}
          animate="show"
          className="pointer-events-auto flex h-12 items-center gap-2"
        >
          <motion.div variants={introItem}>
            <CountryPicker />
          </motion.div>
          <motion.div variants={introItem} className="hidden sm:block">
            <InquiryButton />
          </motion.div>
        </motion.div>
      </header>

      <MobilePanel open={open} id={panelId} pathname={pathname} onClose={close} />

      {/* Odmak za sadržaj kada nema hero sekcije ispod headera */}
      {!overlay && <div className="h-20" aria-hidden="true" />}
    </>
  )
}
