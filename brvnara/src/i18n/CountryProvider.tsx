import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getCountry, type CountryCode } from '../data/countries'
import { activateLocale, prepareLocale } from './activate'
import { LanguageProvider } from './LanguageContext'
import { CountryContext } from './country'
import {
  basenameFor,
  localeForCountry,
  localeFromPath,
  pathForLocale,
  saveLocale,
  SERBIA,
  type Locale,
} from './locale'
import type { Lang } from './translations'

/**
 * Zemlja i jezik kupca — čitaju se iz adrese (/de/…, /ch-fr/…). Određuju
 * jezik sajta i cene; promena vodi na istu stranu u verziji te zemlje.
 */
export function CountryProvider({ initial, children }: { initial: Locale; children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(initial)
  const [switching, setSwitching] = useState(false)
  const latest = useRef(0)
  const country = getCountry(locale.code)

  /** Preuzme prevod (ako već nije), pa prebaci ceo sajt odjednom */
  const switchTo = async (next: Locale, push: boolean) => {
    saveLocale(next)
    const id = ++latest.current
    setSwitching(true)
    try {
      await prepareLocale(next)
    } catch {
      /* bez interneta — tekst bez prevoda ostaje na srpskom */
    }
    if (id !== latest.current) return
    if (push) window.history.pushState(null, '', pathForLocale(next))
    activateLocale(next)
    setLocale(next)
    setSwitching(false)
  }

  // Dugme „nazad" posle promene zemlje vraća i prethodnu zemlju/jezik
  useEffect(() => {
    const onPop = () => void switchTo(localeFromPath(window.location.pathname) ?? SERBIA, false)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const setCountry = (code: CountryCode) => {
    const next = localeForCountry(code, locale)
    if (next.code === locale.code && next.lang === locale.lang) return saveLocale(next)
    void switchTo(next, true)
  }

  const setLanguage = (lang: Lang) => {
    if (lang === locale.lang || !country.langs.includes(lang)) return
    void switchTo({ code: locale.code, lang }, true)
  }

  return (
    <CountryContext.Provider
      value={{ country, locale, setCountry, setLanguage, base: basenameFor(locale), switching }}
    >
      <LanguageProvider lang={locale.lang} region={locale.code}>
        {children}
      </LanguageProvider>
    </CountryContext.Provider>
  )
}
