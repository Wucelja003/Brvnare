import { useState, type ReactNode } from 'react'
import { getCountry, type CountryCode } from '../data/countries'
import { useI18n } from './LanguageContext'
import { CountryContext } from './country'

const STORAGE_KEY = 'dreamofhome-country'

function readSaved(lang: string): CountryCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return getCountry(saved).code
  } catch {
    /* skladište nije dostupno */
  }
  // Bez sačuvanog izbora: nemački jezik → Nemačka, inače Srbija
  return lang === 'de' ? 'de' : 'rs'
}

/** Pamti zemlju kupca; izbor zemlje menja i jezik sajta */
export function CountryProvider({ children }: { children: ReactNode }) {
  const { lang, setLang } = useI18n()
  const [code, setCode] = useState<CountryCode>(() => readSaved(lang))

  const setCountry = (next: CountryCode) => {
    const country = getCountry(next)
    setCode(country.code)
    setLang(country.siteLang)
    try {
      localStorage.setItem(STORAGE_KEY, country.code)
    } catch {
      /* izbor se neće zapamtiti za sledeću posetu */
    }
  }

  return (
    <CountryContext.Provider value={{ country: getCountry(code), setCountry }}>{children}</CountryContext.Provider>
  )
}
