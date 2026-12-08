import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, ChevronDown, Languages, Search, Wallet } from 'lucide-react'
import { sortedCountries, type Country } from '../data/countries'
import { LANG_NAMES } from '../i18n/translations'
import { useI18n } from '../i18n/LanguageContext'
import { useCountry } from '../i18n/country'
import Flag from './Flag'
import { hasPrices } from '../lib/pricing'

const ease = [0.22, 1, 0.36, 1] as const

/** „Češka" → „ceska" (pretraga bez kvačica i velikih slova) */
const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

const matches = (c: Country, q: string) =>
  !q || [...Object.values(c.names), c.language, c.code].some((v) => plain(v).includes(q))

/**
 * Izbor zemlje u zaglavlju (umesto izbora jezika).
 * Klik na zemlju odmah menja jezik sajta; ispod liste piše na kom je jeziku
 * sajt i kakve su cene za tu zemlju.
 */
export default function CountryPicker() {
  const { t, lang } = useI18n()
  const { country, locale, setCountry, setLanguage } = useCountry()
  const priced = hasPrices(country.code)
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    // Na računaru se odmah može kucati; na telefonu ne otvaramo tastaturu sami
    const focusId = window.matchMedia('(hover: hover)').matches
      ? window.setTimeout(() => searchRef.current?.focus(), 120)
      : 0
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
      clearTimeout(focusId)
    }
  }, [open])

  const toggle = () => {
    setQuery('')
    setOpen((o) => !o)
  }

  const name = country.names[lang]
  const q = plain(query.trim())
  const list = sortedCountries(lang).filter((c) => matches(c, q))

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('country.aria').replace('{name}', name)}
        onClick={toggle}
        className={`group flex h-12 cursor-pointer items-center gap-2 rounded-2xl border py-1.5 pl-3 pr-2.5 shadow-[0_12px_34px_-18px_rgba(53,71,51,0.5)] backdrop-blur-xl transition-all duration-300 ${
          open
            ? 'border-brand-brown/40 bg-[#faf6ec] ring-4 ring-brand-brown/10'
            : 'border-brand-brown/15 bg-[#faf6ec]/75 hover:border-brand-brown/30 hover:bg-[#faf6ec]'
        }`}
      >
        <Flag code={country.code} className="h-[18px] w-6" />
        <span className="hidden max-w-[130px] truncate text-[13px] font-bold text-brand-brown xl:inline">{name}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.3, ease }}
          className="text-brand-brown/55"
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t('country.title')}
            data-lenis-prevent
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.3, ease }}
            className="fixed inset-x-3 top-[78px] z-50 origin-top-right rounded-[26px] bg-[#3d2513] p-4 text-brand-cream shadow-[inset_0_0_0_1px_rgba(240,230,210,0.12),0_34px_80px_-24px_rgba(20,10,4,0.85)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[500px] sm:p-5"
          >
            <p className="text-[15px] font-bold">{t('country.title')}</p>
            <p className="mt-1 text-xs leading-relaxed text-brand-cream/60">{t('country.text')}</p>

            {/* Pretraga */}
            <label className="relative mt-4 block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-cream/50" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('country.search')}
                aria-label={t('country.search')}
                className="h-11 w-full rounded-2xl bg-brand-cream/[0.08] pl-10 pr-4 text-sm text-brand-cream outline-none ring-1 ring-brand-cream/10 transition placeholder:text-brand-cream/40 focus:bg-brand-cream/[0.12] focus:ring-brand-cream/30"
              />
            </label>

            {/* Zemlje */}
            <div
              role="radiogroup"
              aria-label={t('country.title')}
              className="-mx-1 mt-3 grid max-h-[min(44svh,340px)] gap-1 overflow-y-auto overscroll-contain px-1 pb-1 [scrollbar-color:rgba(240,230,210,0.25)_transparent] [scrollbar-width:thin] sm:grid-cols-2"
            >
              {list.map((c) => {
                const selected = c.code === country.code
                return (
                  <label
                    key={c.code}
                    className={`relative flex min-h-[50px] cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-cream ${
                      selected ? 'text-brand-brown' : 'text-brand-cream/85 hover:bg-brand-cream/[0.07]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="dh-country"
                      className="sr-only"
                      checked={selected}
                      onChange={() => setCountry(c.code)}
                    />
                    {selected && (
                      <motion.span
                        layoutId="country-thumb"
                        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                        className="absolute inset-0 rounded-2xl bg-brand-cream shadow-[0_10px_24px_-14px_rgba(0,0,0,0.6)]"
                      />
                    )}
                    <Flag code={c.code} className="relative h-[18px] w-6" />
                    <span className="relative min-w-0 flex-1 leading-tight">
                      <span className={`block truncate text-sm ${selected ? 'font-bold' : 'font-semibold'}`}>{c.names[lang]}</span>
                      <span className={`block truncate text-[11px] ${selected ? 'text-brand-brown/65' : 'text-brand-cream/50'}`}>
                        {c.language}
                      </span>
                    </span>
                  </label>
                )
              })}
              {list.length === 0 && (
                <p className="col-span-full px-3 py-6 text-center text-sm text-brand-cream/60">{t('country.none')}</p>
              )}
            </div>

            {/* Šta znači izbor zemlje */}
            <div className="mt-3 overflow-hidden border-t border-brand-cream/12 pt-4" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={country.code}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.26, ease }}
                  className="space-y-2.5"
                >
                  <div className="flex items-start gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-cream/10">
                      <Languages className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1 text-sm leading-snug">
                      <span className="block text-[11px] text-brand-cream/55">{t('country.language')}</span>
                      {country.langs.length > 1 ? (
                        // Zemlja sa više jezika (Švajcarska: nemački ili francuski)
                        <span role="radiogroup" aria-label={t('country.language')} className="mt-1 inline-flex gap-1 rounded-xl bg-brand-cream/[0.08] p-1">
                          {country.langs.map((l) => {
                            const on = l === locale.lang
                            return (
                              <button
                                key={l}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                lang={l}
                                onClick={() => setLanguage(l)}
                                className={`h-8 cursor-pointer rounded-lg px-3 text-[13px] font-semibold transition-colors duration-200 ${
                                  on ? 'bg-brand-cream text-brand-brown' : 'text-brand-cream/75 hover:bg-brand-cream/10'
                                }`}
                              >
                                {LANG_NAMES[l]}
                              </button>
                            )
                          })}
                        </span>
                      ) : (
                        <span className="font-semibold">{LANG_NAMES[locale.lang]}</span>
                      )}
                      {!country.translated && (
                        <span className="text-brand-cream/60">
                          {' '}
                          · {country.language} — {t('country.pending')}
                        </span>
                      )}
                    </div>
                  </div>
                  {/* Duži tekst (npr. nemački) — dugme prelazi u novi red */}
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-cream/10">
                      <Wallet className="h-4 w-4" />
                    </span>
                    <div className="min-w-[12rem] flex-1 text-sm leading-snug">
                      <span className="block text-[11px] text-brand-cream/55">{t('country.prices')}</span>
                      <span className="font-semibold">
                        {!priced ? t('country.pricesSoon') : country.code === 'rs' ? t('country.pricesBase') : t('country.pricesLocal')}
                      </span>
                    </div>
                    {!priced && (
                      <Link
                        to="/konfigurator"
                        onClick={() => setOpen(false)}
                        className="group/go ml-auto flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-cream px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-brown transition-transform duration-300 hover:-translate-y-0.5"
                      >
                        {t('nav.inquiry')}
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/go:-translate-y-0.5 group-hover/go:translate-x-0.5" />
                      </Link>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
