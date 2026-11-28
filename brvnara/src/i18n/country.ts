import { createContext, useContext } from 'react'
import type { Country, CountryCode } from '../data/countries'

export interface CountryContextValue {
  country: Country
  setCountry: (code: CountryCode) => void
}

export const CountryContext = createContext<CountryContextValue | null>(null)

/** Izabrana zemlja kupca (jezik sajta i, kasnije, cene) */
export function useCountry() {
  const ctx = useContext(CountryContext)
  if (!ctx) throw new Error('useCountry mora biti unutar <CountryProvider>')
  return ctx
}
