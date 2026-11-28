import type { Lang } from '../i18n/translations'

/**
 * Zemlje iz kojih se može poručiti brvnara.
 *
 * Izbor zemlje menja jezik sajta (gde prevod već postoji) i pamti se — kasnije
 * se na njega vezuju cene za tu zemlju. Češki i španski prevod još ne postoje,
 * pa za te zemlje sajt za sada prikazuje engleski.
 */
export type CountryCode = 'rs' | 'de' | 'cz' | 'es' | 'yu'

export interface Country {
  code: CountryCode
  names: Record<Lang, string>
  /** Jezik te zemlje (naziv na tom jeziku) */
  language: string
  /** Jezik na kom se sajt prikazuje za ovu zemlju */
  siteLang: Lang
  /** Prevod na jezik te zemlje je spreman */
  translated: boolean
  /** Cene za ovu zemlju su osnovne cene paketa (ostale se tek pripremaju) */
  basePrices: boolean
  /** Dodatni opis (npr. koje zemlje obuhvata region) */
  sub?: string
}

export const countries: Country[] = [
  {
    code: 'rs',
    names: { sr: 'Srbija', en: 'Serbia', de: 'Serbien' },
    language: 'Srpski',
    siteLang: 'sr',
    translated: true,
    basePrices: true,
  },
  {
    code: 'de',
    names: { sr: 'Nemačka', en: 'Germany', de: 'Deutschland' },
    language: 'Deutsch',
    siteLang: 'de',
    translated: true,
    basePrices: false,
  },
  {
    code: 'cz',
    names: { sr: 'Češka', en: 'Czechia', de: 'Tschechien' },
    language: 'Čeština',
    siteLang: 'en',
    translated: false,
    basePrices: false,
  },
  {
    code: 'es',
    names: { sr: 'Španija', en: 'Spain', de: 'Spanien' },
    language: 'Español',
    siteLang: 'en',
    translated: false,
    basePrices: false,
  },
  {
    code: 'yu',
    names: { sr: 'Zemlje regiona', en: 'Ex-Yugoslav countries', de: 'Länder Ex-Jugoslawiens' },
    language: 'Srpski / hrvatski / bosanski',
    siteLang: 'sr',
    translated: true,
    basePrices: false,
    sub: 'Hrvatska · BiH · Crna Gora · Slovenija · S. Makedonija',
  },
]

export const getCountry = (code: string | null | undefined) =>
  countries.find((c) => c.code === code) ?? countries[0]
