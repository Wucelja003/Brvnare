import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { preload } from 'react-dom'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useI18n } from '../i18n/LanguageContext'
import { softEase } from '../lib/motion'
import SplitHeading from './fx/SplitHeading'
import ErrorBoundary from './fx/ErrorBoundary'
import { HERO_MODELS } from './hero/houseModels'

// three.js scena je zaseban chunk — natpis se prikazuje odmah, kuće čim se učitaju
const HeroScene = lazy(() => import('./hero/HeroScene'))

export default function Hero() {
  // Modeli kuća se preuzimaju uporedo sa scenom, da gradnja krene što pre
  Object.values(HERO_MODELS).forEach((url) => preload(url, { as: 'fetch', crossOrigin: 'anonymous' }))

  const { t } = useI18n()
  const reduce = !!useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)
  const [loaded, setLoaded] = useState(false)
  const onReady = useCallback(() => setLoaded(true), [])

  return (
    <section
      ref={ref}
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-[linear-gradient(180deg,#f8f1e4_0%,#f3e8d4_40%,#ecdcc0_72%,#e7d5b5_100%)]"
    >
      {/* Toplo sunce zalaska */}
      <div className="pointer-events-none absolute -left-32 top-16 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(255,206,150,0.5),transparent_65%)]" />

      {/* 3D scena gradnje */}
      <ErrorBoundary
        fallback={
          <img
            src="/brvnara_photo/Photo_7.jpg"
            alt=""
            className="absolute inset-x-0 bottom-0 h-[58%] w-full object-cover opacity-90"
          />
        }
      >
        <motion.div
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: loaded ? 1 : 0 }}
          transition={{ duration: 0.5, ease: softEase }}
        >
          <Suspense fallback={null}>
            <HeroScene play={loaded} reduce={reduce} active={inView} onReady={onReady} />
          </Suspense>
        </motion.div>
      </ErrorBoundary>

      {/* Čisto nebo iza natpisa i prelaz u stranu dole */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-[#f8f1e4] via-[#f8f1e4]/80 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-brand-cream" />

      {/* Natpis */}
      <div className="pointer-events-none relative z-10 flex flex-col items-center px-4 pt-[14svh] text-center sm:pt-[15svh]">
        <SplitHeading
          as="h1"
          immediate
          delay={0.15}
          pre="Dream"
          highlight="of Home"
          stack="mobile"
          className="text-[18vw] uppercase sm:whitespace-nowrap sm:text-[clamp(2.7rem,11vw,10rem)] leading-[0.92] tracking-[-0.01em] text-brand-green drop-shadow-[0_2px_24px_rgba(248,241,228,0.9)]"
          highlightClassName="font-normal italic text-brand-brown"
        />
        <motion.p
          initial={{ opacity: 0, y: reduce ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: softEase, delay: 0.7 }}
          className="mt-5 text-[clamp(0.8rem,2.4vw,1.45rem)] font-semibold uppercase tracking-[0.32em] text-brand-brown sm:mt-6"
        >
          {t('home.title')}
        </motion.p>
      </div>
    </section>
  )
}
