import { useEffect, useState, type ReactNode } from 'react'
import { getCountry, type CountryCode } from '../data/countries'
import { setPricingCountry } from '../lib/pricing'
import { LanguageProvider } from './LanguageContext'
import { CountryContext } from './country'
import { basenameFor, countryFromPath, pathForCountry, saveCountry } from './locale'

/**
 * Zemlja kupca — čita se iz adrese (/de/…, /at/…). Određuje jezik sajta
 * i cene; promena zemlje vodi na istu stranu u verziji te zemlje.
 */
export function CountryProvider({ initial, children }: { initial: CountryCode; children: ReactNode }) {
  const [code, setCode] = useState<CountryCode>(initial)
  const country = getCountry(code)

  // Dugme „nazad" posle promene zemlje vraća i prethodnu zemlju
  useEffect(() => {
    const onPop = () => {
      const next = countryFromPath(window.location.pathname) ?? 'rs'
      saveCountry(next)
      setPricingCountry(next)
      setCode(next)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const setCountry = (next: CountryCode) => {
    saveCountry(next)
    if (next === code) return
    window.history.pushState(null, '', pathForCountry(next))
    setPricingCountry(next)
    setCode(next)
  }

  return (
    <CountryContext.Provider value={{ country, setCountry, base: basenameFor(code) }}>
      <LanguageProvider lang={country.siteLang}>{children}</LanguageProvider>
    </CountryContext.Provider>
  )
}
