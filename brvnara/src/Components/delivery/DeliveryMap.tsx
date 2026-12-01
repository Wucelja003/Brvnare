import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Search } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageContext'
import { getCountry } from '../../data/countries'
import { destinations } from '../../data/deliveries'
import { softEase } from '../../lib/motion'
import { useNearViewport } from '../../lib/useNearViewport'
import SplitHeading from '../fx/SplitHeading'
import Eyebrow from '../fx/Eyebrow'
import ErrorBoundary from '../fx/ErrorBoundary'
import Flag from '../Flag'
import './DeliveryMap.css'

// Mapa (d3 + obrisi država) se učitava tek kada se posetilac približi sekciji
const EuropeStage = lazy(() => import('./EuropeStage'))

const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()

/**
 * „Dostava" — mapa Evrope sa rutama iz Srbije do svake države u kojoj gradimo.
 * Kamion sam obilazi rute; klik na državu (u listi ili na mapi) šalje ga tamo.
 */
export default function DeliveryMap() {
  const { t, lang } = useI18n()
  const reduce = useReducedMotion()
  const mapRef = useRef<HTMLDivElement>(null)
  const nearMap = useNearViewport(mapRef, '400px')

  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const [lap, setLap] = useState(0)

  const listed = useMemo(() => {
    const q = plain(query)
    const locale = lang === 'sr' ? 'sr-Latn' : lang
    return destinations
      .filter((d) => !q || plain([d.names.sr, d.names.en, d.names.de].join(' ')).includes(q))
      .sort((a, b) => a.names[lang].localeCompare(b.names[lang], locale))
  }, [query, lang])

  // Bez izbora kamion obilazi rute (preskače ih da ne vozi stalno u istom pravcu)
  const tour = destinations[(lap * 37) % destinations.length]
  const truckId = picked ?? tour.id

  // Ponovni klik na istu državu poništava izbor
  const pick = (id: string | null) => setPicked((cur) => (id === cur ? null : id))

  const reveal = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-80px' },
    transition: { duration: 0.8, delay: i * 0.07, ease: softEase },
  })

  return (
    <section id="dostava" className="relative scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        {/* Zaglavlje */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <Eyebrow text={t('delivery.eyebrow')} />
            <SplitHeading
              pre={t('delivery.titlePre')}
              highlight={t('delivery.titleHighlight')}
              image="/brvnara_photo/Photo_3.jpg"
              imagePosition="50% 45%"
              className="mt-6 text-[2.6rem] leading-[1] tracking-[-0.02em] text-brand-green sm:text-6xl lg:text-[4.4rem]"
            />
          </div>
          <motion.p {...reveal(1)} className="max-w-md leading-relaxed text-brand-brown/80 lg:pb-2">
            {t('delivery.body')}
          </motion.p>
        </div>

        {/* Lista + mapa */}
        <motion.div
          {...reveal(2)}
          className="mt-10 flex flex-col overflow-hidden rounded-[28px] bg-[#1e2a1d] shadow-[inset_0_0_0_1px_rgba(240,230,210,0.08),0_44px_90px_-44px_rgba(30,42,29,0.95)] lg:grid lg:h-[clamp(560px,74vh,700px)] lg:grid-cols-[300px_minmax(0,1fr)]"
        >
          {/* Lista */}
          <div className="order-2 flex h-[380px] min-h-0 flex-col border-t border-brand-cream/10 px-2.5 pt-3.5 lg:order-none lg:h-auto lg:border-r lg:border-t-0">
            <label className="mx-1 flex h-11 shrink-0 items-center gap-2.5 rounded-[13px] bg-brand-cream/[0.07] px-3.5 text-brand-cream/60 ring-1 ring-transparent transition focus-within:text-[#ecd3ad] focus-within:ring-[#ecd3ad]/60">
              <Search className="h-4 w-4 shrink-0" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('delivery.search')}
                aria-label={t('delivery.search')}
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent text-sm text-brand-cream outline-none placeholder:text-brand-cream/45"
              />
            </label>
            <ul
              data-lenis-prevent
              className="mt-2.5 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3 [scrollbar-color:rgba(240,230,210,0.2)_transparent] [scrollbar-width:thin]"
            >
              {listed.map((d) => {
                const on = picked === d.id
                return (
                  <li key={d.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => pick(d.id)}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-sm font-semibold text-brand-cream transition-colors ${
                        on ? 'bg-[#e2a35c]/15 shadow-[inset_0_0_0_1px_rgba(226,163,92,0.55)]' : 'hover:bg-brand-cream/[0.07]'
                      }`}
                    >
                      <Flag code={d.country} className="h-[18px] w-6" />
                      <span className="min-w-0 flex-1 truncate">{d.names[lang]}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
            {listed.length === 0 && <p className="px-2.5 pb-5 text-sm text-brand-cream/65">{t('delivery.empty')}</p>}
          </div>

          {/* Mapa */}
          <div
            ref={mapRef}
            className="dm-map relative order-1 h-[clamp(330px,56vh,420px)] min-h-0 min-w-0 overflow-hidden sm:h-[480px] lg:order-none lg:h-auto"
          >
            {nearMap && (
              <ErrorBoundary
                fallback={<p className="grid h-full place-items-center p-6 text-center text-sm text-brand-cream/70">{t('delivery.mapFailed')}</p>}
              >
                <Suspense fallback={null}>
                  <EuropeStage
                    list={destinations}
                    lang={lang}
                    originLabel={getCountry('rs').names[lang]}
                    truckId={truckId}
                    selectedId={picked}
                    ariaLabel={t('delivery.aria')}
                    controlLabels={{ in: t('delivery.zoomIn'), out: t('delivery.zoomOut'), reset: t('delivery.all') }}
                    onPick={pick}
                    onArrive={() => setLap((n) => n + 1)}
                  />
                </Suspense>
              </ErrorBoundary>
            )}
          </div>
        </motion.div>

        <motion.p {...reveal(3)} className="mt-4 text-sm text-brand-brown/60">
          {t('delivery.note')}
        </motion.p>
      </div>
    </section>
  )
}
