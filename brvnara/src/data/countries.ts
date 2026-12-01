import type { Lang } from '../i18n/translations'

/**
 * Zemlje iz kojih se može poručiti brvnara.
 *
 * Izbor zemlje menja jezik sajta (gde prevod već postoji) i pamti se — kasnije
 * se na njega vezuju cene za tu zemlju. Gde prevod još ne postoji, sajt se za
 * sada prikazuje na engleskom.
 */
export const COUNTRY_CODES = [
  'rs', 'ba', 'hr', 'si', 'at', 'ch', 'de', 'lu', 'gr', 'bg', 'ro', 'tr', 'hu', 'sk',
  'cz', 'it', 'pl', 'ee', 'lv', 'lt', 'dk', 'nl', 'be', 'fr', 'es', 'no', 'fi', 'se',
] as const
export type CountryCode = (typeof COUNTRY_CODES)[number]

export interface Country {
  code: CountryCode
  names: Record<Lang, string>
  /** Jezik te zemlje (naziv na tom jeziku) */
  language: string
  /** Jezik na kom se sajt prikazuje za ovu zemlju */
  siteLang: Lang
  /** Sajt je na jeziku te zemlje (ili razumljivom jeziku) */
  translated: boolean
  /** Osnovne cene paketa važe za ovu zemlju (ostale se tek pripremaju) */
  basePrices: boolean
}

/** [kod, srpski, engleski, nemački, jezik zemlje, jezik sajta] */
const ROWS: [CountryCode, string, string, string, string, Lang][] = [
  ['rs', 'Srbija', 'Serbia', 'Serbien', 'Srpski', 'sr'],
  ['ba', 'Bosna i Hercegovina', 'Bosnia and Herzegovina', 'Bosnien und Herzegowina', 'Bosanski', 'sr'],
  ['hr', 'Hrvatska', 'Croatia', 'Kroatien', 'Hrvatski', 'sr'],
  ['si', 'Slovenija', 'Slovenia', 'Slowenien', 'Slovenščina', 'en'],
  ['at', 'Austrija', 'Austria', 'Österreich', 'Deutsch', 'de'],
  ['ch', 'Švajcarska', 'Switzerland', 'Schweiz', 'Deutsch · Français · Italiano', 'de'],
  ['de', 'Nemačka', 'Germany', 'Deutschland', 'Deutsch', 'de'],
  ['lu', 'Luksemburg', 'Luxembourg', 'Luxemburg', 'Lëtzebuergesch · Français · Deutsch', 'de'],
  ['gr', 'Grčka', 'Greece', 'Griechenland', 'Ελληνικά', 'en'],
  ['bg', 'Bugarska', 'Bulgaria', 'Bulgarien', 'Български', 'en'],
  ['ro', 'Rumunija', 'Romania', 'Rumänien', 'Română', 'en'],
  ['tr', 'Turska', 'Türkiye', 'Türkei', 'Türkçe', 'en'],
  ['hu', 'Mađarska', 'Hungary', 'Ungarn', 'Magyar', 'en'],
  ['sk', 'Slovačka', 'Slovakia', 'Slowakei', 'Slovenčina', 'en'],
  ['cz', 'Češka', 'Czechia', 'Tschechien', 'Čeština', 'en'],
  ['it', 'Italija', 'Italy', 'Italien', 'Italiano', 'en'],
  ['pl', 'Poljska', 'Poland', 'Polen', 'Polski', 'en'],
  ['ee', 'Estonija', 'Estonia', 'Estland', 'Eesti', 'en'],
  ['lv', 'Letonija', 'Latvia', 'Lettland', 'Latviešu', 'en'],
  ['lt', 'Litvanija', 'Lithuania', 'Litauen', 'Lietuvių', 'en'],
  ['dk', 'Danska', 'Denmark', 'Dänemark', 'Dansk', 'en'],
  ['nl', 'Holandija', 'Netherlands', 'Niederlande', 'Nederlands', 'en'],
  ['be', 'Belgija', 'Belgium', 'Belgien', 'Nederlands · Français · Deutsch', 'en'],
  ['fr', 'Francuska', 'France', 'Frankreich', 'Français', 'en'],
  ['es', 'Španija', 'Spain', 'Spanien', 'Español', 'en'],
  ['no', 'Norveška', 'Norway', 'Norwegen', 'Norsk', 'en'],
  ['fi', 'Finska', 'Finland', 'Finnland', 'Suomi', 'en'],
  ['se', 'Švedska', 'Sweden', 'Schweden', 'Svenska', 'en'],
]

export const countries: Country[] = ROWS.map(([code, sr, en, de, language, siteLang]) => ({
  code,
  names: { sr, en, de },
  language,
  siteLang,
  // Srpski, hrvatski i bosanski su međusobno razumljivi; nemački važi za DE, AT, CH, LU
  translated: siteLang !== 'en',
  basePrices: code === 'rs',
}))

export const getCountry = (code: string | null | undefined) =>
  countries.find((c) => c.code === code) ?? countries[0]

/** Srbija prva, ostale po abecedi na jeziku sajta */
export function sortedCountries(lang: Lang) {
  const locale = lang === 'sr' ? 'sr-Latn' : lang
  const [first, ...rest] = countries
  return [first, ...rest.sort((a, b) => a.names[lang].localeCompare(b.names[lang], locale))]
}
