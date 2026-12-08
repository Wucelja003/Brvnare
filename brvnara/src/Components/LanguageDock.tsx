import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Languages } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useCountry } from '../i18n/country'
import { useI18n } from '../i18n/LanguageContext'
import { LANG_NAMES } from '../i18n/translations'
import { softEase } from '../lib/motion'

/** Kartica se pojavljuje sa animacijom samo pri otvaranju sajta, ne posle promene jezika */
let appeared = false

/**
 * Kartica dole desno za izbor jezika sajta: Srpski / English za Srbiju,
 * Deutsch / Français za Švajcarsku… Zemlja sa jednim jezikom je nema.
 */
export default function LanguageDock() {
  const { country, locale, setLanguage, switching } = useCountry()
  const { t } = useI18n()
  const { pathname } = useLocation()
  const reduce = useReducedMotion()

  useEffect(() => {
    appeared = true
  }, [])

  if (country.langs.length < 2) return null

  // U konfiguratoru je na telefonu dole traka sa cenom — tamo se jezik menja u izboru zemlje
  const inConfigurator = pathname.startsWith('/konfigurator')

  return (
    <motion.div
      role="group"
      aria-label={t('country.language')}
      initial={reduce || appeared ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.8, ease: softEase }}
      className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 flex items-center gap-0.5 rounded-2xl bg-[#faf6ec]/90 p-1 shadow-[0_18px_40px_-20px_rgba(42,26,15,0.55)] ring-1 ring-brand-brown/12 backdrop-blur-xl sm:bottom-6 sm:right-6 ${
        inConfigurator ? 'max-lg:hidden' : ''
      } ${switching ? 'opacity-70' : ''}`}
    >
      <span className="grid h-9 w-8 place-items-center text-brand-brown/55" aria-hidden="true">
        <Languages className="h-4 w-4" strokeWidth={1.9} />
      </span>
      {country.langs.map((l) => {
        const on = l === locale.lang
        return (
          <button
            key={l}
            type="button"
            lang={l}
            aria-pressed={on}
            aria-label={LANG_NAMES[l]}
            title={LANG_NAMES[l]}
            disabled={switching}
            onClick={() => !on && setLanguage(l)}
            className={`relative h-9 cursor-pointer rounded-xl px-3 text-[13px] font-semibold transition-colors duration-200 disabled:cursor-wait ${
              on ? 'text-brand-cream' : 'text-brand-brown/70 hover:bg-brand-brown/[0.06] hover:text-brand-brown'
            }`}
          >
            {on && <span className="absolute inset-0 rounded-xl bg-brand-brown shadow-[0_8px_18px_-10px_rgba(42,26,15,0.7)]" />}
            {/* Telefon: SR / EN, veći ekran: Srpski / English */}
            <span className="relative text-xs font-bold uppercase tracking-[0.14em] sm:hidden">{l}</span>
            <span className="relative hidden sm:inline">{LANG_NAMES[l]}</span>
          </button>
        )
      })}
    </motion.div>
  )
}
