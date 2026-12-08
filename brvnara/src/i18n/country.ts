import { createContext, useContext } from 'react'
import type { Country, CountryCode } from '../data/countries'
import type { Locale } from './locale'
import type { Lang } from './translations'

export interface CountryContextValue {
  country: Country
  /** Zemlja i jezik sajta */
  locale: Locale
  setCountry: (code: CountryCode) => void
  /** Drugi jezik iste zemlje (npr. Švajcarska: nemački ↔ francuski) */
  setLanguage: (lang: Lang) => void
  /** Prefiks adrese ('' za Srbiju, '/de' za Nemačku, '/ch-fr'…) */
  base: string
  /** Prevod novog jezika se još preuzima */
  switching: boolean
}

export const CountryContext = createContext<CountryContextValue | null>(null)

/** Izabrana zemlja kupca (jezik sajta i cene) */
export function useCountry() {
  const ctx = useContext(CountryContext)
  if (!ctx) throw new Error('useCountry mora biti unutar <CountryProvider>')
  return ctx
}
