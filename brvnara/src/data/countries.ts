import type { Lang } from '../i18n/translations'

/**
 * Zemlje iz kojih se može poručiti brvnara.
 *
 * Izbor zemlje menja jezik sajta (gde prevod već postoji) i cene (vidi
 * lib/pricing.ts) i pamti se. Gde prevod još ne postoji, sajt se za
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
  /**
   * Jezici na kojima se sajt prikazuje za ovu zemlju — prvi je podrazumevani.
   * Švajcarska: nemački (/ch) i francuski (/ch-fr).
   */
  langs: Lang[]
  /** Podrazumevani jezik sajta za ovu zemlju */
  siteLang: Lang
  /** Sajt je na jeziku te zemlje (ili razumljivom jeziku) */
  translated: boolean
}

/** [kod, srpski, engleski, nemački, francuski, jezik zemlje, jezici sajta] */
const ROWS: [CountryCode, string, string, string, string, string, Lang[]][] = [
  ['rs', 'Srbija', 'Serbia', 'Serbien', 'Serbie', 'Srpski', ['sr', 'en']],
  ['ba', 'Bosna i Hercegovina', 'Bosnia and Herzegovina', 'Bosnien und Herzegowina', 'Bosnie-Herzégovine', 'Bosanski', ['sr']],
  ['hr', 'Hrvatska', 'Croatia', 'Kroatien', 'Croatie', 'Hrvatski', ['sr']],
  ['si', 'Slovenija', 'Slovenia', 'Slowenien', 'Slovénie', 'Slovenščina', ['en']],
  ['at', 'Austrija', 'Austria', 'Österreich', 'Autriche', 'Deutsch', ['de']],
  ['ch', 'Švajcarska', 'Switzerland', 'Schweiz', 'Suisse', 'Deutsch · Français · Italiano', ['de', 'fr']],
  ['de', 'Nemačka', 'Germany', 'Deutschland', 'Allemagne', 'Deutsch', ['de']],
  ['lu', 'Luksemburg', 'Luxembourg', 'Luxemburg', 'Luxembourg', 'Lëtzebuergesch · Français · Deutsch', ['de', 'fr']],
  ['gr', 'Grčka', 'Greece', 'Griechenland', 'Grèce', 'Ελληνικά', ['en']],
  ['bg', 'Bugarska', 'Bulgaria', 'Bulgarien', 'Bulgarie', 'Български', ['en']],
  ['ro', 'Rumunija', 'Romania', 'Rumänien', 'Roumanie', 'Română', ['en']],
  ['tr', 'Turska', 'Türkiye', 'Türkei', 'Turquie', 'Türkçe', ['en']],
  ['hu', 'Mađarska', 'Hungary', 'Ungarn', 'Hongrie', 'Magyar', ['en']],
  ['sk', 'Slovačka', 'Slovakia', 'Slowakei', 'Slovaquie', 'Slovenčina', ['en']],
  ['cz', 'Češka', 'Czechia', 'Tschechien', 'Tchéquie', 'Čeština', ['en']],
  ['it', 'Italija', 'Italy', 'Italien', 'Italie', 'Italiano', ['en']],
  ['pl', 'Poljska', 'Poland', 'Polen', 'Pologne', 'Polski', ['en']],
  ['ee', 'Estonija', 'Estonia', 'Estland', 'Estonie', 'Eesti', ['en']],
  ['lv', 'Letonija', 'Latvia', 'Lettland', 'Lettonie', 'Latviešu', ['en']],
  ['lt', 'Litvanija', 'Lithuania', 'Litauen', 'Lituanie', 'Lietuvių', ['en']],
  ['dk', 'Danska', 'Denmark', 'Dänemark', 'Danemark', 'Dansk', ['en']],
  ['nl', 'Holandija', 'Netherlands', 'Niederlande', 'Pays-Bas', 'Nederlands', ['en']],
  ['be', 'Belgija', 'Belgium', 'Belgien', 'Belgique', 'Nederlands · Français · Deutsch', ['en', 'fr']],
  ['fr', 'Francuska', 'France', 'Frankreich', 'France', 'Français', ['fr']],
  ['es', 'Španija', 'Spain', 'Spanien', 'Espagne', 'Español', ['en']],
  ['no', 'Norveška', 'Norway', 'Norwegen', 'Norvège', 'Norsk', ['en']],
  ['fi', 'Finska', 'Finland', 'Finnland', 'Finlande', 'Suomi', ['en']],
  ['se', 'Švedska', 'Sweden', 'Schweden', 'Suède', 'Svenska', ['en']],
]

export const countries: Country[] = ROWS.map(([code, sr, en, de, fr, language, langs]) => ({
  code,
  names: { sr, en, de, fr },
  language,
  langs,
  siteLang: langs[0],
  // Srpski, hrvatski i bosanski su međusobno razumljivi; nemački važi za DE, AT, CH, LU,
  // francuski za Francusku (i kao drugi jezik za Švajcarsku, Luksemburg i Belgiju)
  translated: langs.some((l) => l !== 'en'),
}))

export const getCountry = (code: string | null | undefined) =>
  countries.find((c) => c.code === code) ?? countries[0]

/** Srbija prva, ostale po abecedi na jeziku sajta */
export function sortedCountries(lang: Lang) {
  const locale = lang === 'sr' ? 'sr-Latn' : lang
  const [first, ...rest] = countries
  return [first, ...rest.sort((a, b) => a.names[lang].localeCompare(b.names[lang], locale))]
}
