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

/** [kod, srpski, engleski, nemački, francuski, bugarski, češki, danski, norveški, švedski, jezik zemlje, jezici sajta] */
const ROWS: [CountryCode, string, string, string, string, string, string, string, string, string, string, Lang[]][] = [
  ['rs', 'Srbija', 'Serbia', 'Serbien', 'Serbie', 'Сърбия', 'Srbsko', 'Serbien', 'Serbia', 'Serbien', 'Srpski', ['sr', 'en']],
  ['ba', 'Bosna i Hercegovina', 'Bosnia and Herzegovina', 'Bosnien und Herzegowina', 'Bosnie-Herzégovine', 'Босна и Херцеговина', 'Bosna a Hercegovina', 'Bosnien-Hercegovina', 'Bosnia-Hercegovina', 'Bosnien och Hercegovina', 'Bosanski', ['sr']],
  ['hr', 'Hrvatska', 'Croatia', 'Kroatien', 'Croatie', 'Хърватия', 'Chorvatsko', 'Kroatien', 'Kroatia', 'Kroatien', 'Hrvatski', ['sr']],
  ['si', 'Slovenija', 'Slovenia', 'Slowenien', 'Slovénie', 'Словения', 'Slovinsko', 'Slovenien', 'Slovenia', 'Slovenien', 'Slovenščina', ['en']],
  ['at', 'Austrija', 'Austria', 'Österreich', 'Autriche', 'Австрия', 'Rakousko', 'Østrig', 'Østerrike', 'Österrike', 'Deutsch', ['de']],
  ['ch', 'Švajcarska', 'Switzerland', 'Schweiz', 'Suisse', 'Швейцария', 'Švýcarsko', 'Schweiz', 'Sveits', 'Schweiz', 'Deutsch · Français · Italiano', ['de', 'fr']],
  ['de', 'Nemačka', 'Germany', 'Deutschland', 'Allemagne', 'Германия', 'Německo', 'Tyskland', 'Tyskland', 'Tyskland', 'Deutsch', ['de']],
  ['lu', 'Luksemburg', 'Luxembourg', 'Luxemburg', 'Luxembourg', 'Люксембург', 'Lucembursko', 'Luxembourg', 'Luxembourg', 'Luxemburg', 'Lëtzebuergesch · Français · Deutsch', ['de', 'fr']],
  ['gr', 'Grčka', 'Greece', 'Griechenland', 'Grèce', 'Гърция', 'Řecko', 'Grækenland', 'Hellas', 'Grekland', 'Ελληνικά', ['en']],
  ['bg', 'Bugarska', 'Bulgaria', 'Bulgarien', 'Bulgarie', 'България', 'Bulharsko', 'Bulgarien', 'Bulgaria', 'Bulgarien', 'Български', ['bg']],
  ['ro', 'Rumunija', 'Romania', 'Rumänien', 'Roumanie', 'Румъния', 'Rumunsko', 'Rumænien', 'Romania', 'Rumänien', 'Română', ['en']],
  ['tr', 'Turska', 'Türkiye', 'Türkei', 'Turquie', 'Турция', 'Turecko', 'Tyrkiet', 'Tyrkia', 'Turkiet', 'Türkçe', ['en']],
  ['hu', 'Mađarska', 'Hungary', 'Ungarn', 'Hongrie', 'Унгария', 'Maďarsko', 'Ungarn', 'Ungarn', 'Ungern', 'Magyar', ['en']],
  ['sk', 'Slovačka', 'Slovakia', 'Slowakei', 'Slovaquie', 'Словакия', 'Slovensko', 'Slovakiet', 'Slovakia', 'Slovakien', 'Slovenčina', ['en']],
  ['cz', 'Češka', 'Czechia', 'Tschechien', 'Tchéquie', 'Чехия', 'Česko', 'Tjekkiet', 'Tsjekkia', 'Tjeckien', 'Čeština', ['cs']],
  ['it', 'Italija', 'Italy', 'Italien', 'Italie', 'Италия', 'Itálie', 'Italien', 'Italia', 'Italien', 'Italiano', ['en']],
  ['pl', 'Poljska', 'Poland', 'Polen', 'Pologne', 'Полша', 'Polsko', 'Polen', 'Polen', 'Polen', 'Polski', ['en']],
  ['ee', 'Estonija', 'Estonia', 'Estland', 'Estonie', 'Естония', 'Estonsko', 'Estland', 'Estland', 'Estland', 'Eesti', ['en']],
  ['lv', 'Letonija', 'Latvia', 'Lettland', 'Lettonie', 'Латвия', 'Lotyšsko', 'Letland', 'Latvia', 'Lettland', 'Latviešu', ['en']],
  ['lt', 'Litvanija', 'Lithuania', 'Litauen', 'Lituanie', 'Литва', 'Litva', 'Litauen', 'Litauen', 'Litauen', 'Lietuvių', ['en']],
  ['dk', 'Danska', 'Denmark', 'Dänemark', 'Danemark', 'Дания', 'Dánsko', 'Danmark', 'Danmark', 'Danmark', 'Dansk', ['da']],
  ['nl', 'Holandija', 'Netherlands', 'Niederlande', 'Pays-Bas', 'Нидерландия', 'Nizozemsko', 'Nederlandene', 'Nederland', 'Nederländerna', 'Nederlands', ['en']],
  ['be', 'Belgija', 'Belgium', 'Belgien', 'Belgique', 'Белгия', 'Belgie', 'Belgien', 'Belgia', 'Belgien', 'Nederlands · Français · Deutsch', ['en', 'fr']],
  ['fr', 'Francuska', 'France', 'Frankreich', 'France', 'Франция', 'Francie', 'Frankrig', 'Frankrike', 'Frankrike', 'Français', ['fr']],
  ['es', 'Španija', 'Spain', 'Spanien', 'Espagne', 'Испания', 'Španělsko', 'Spanien', 'Spania', 'Spanien', 'Español', ['en']],
  ['no', 'Norveška', 'Norway', 'Norwegen', 'Norvège', 'Норвегия', 'Norsko', 'Norge', 'Norge', 'Norge', 'Norsk', ['no']],
  ['fi', 'Finska', 'Finland', 'Finnland', 'Finlande', 'Финландия', 'Finsko', 'Finland', 'Finland', 'Finland', 'Suomi', ['en']],
  ['se', 'Švedska', 'Sweden', 'Schweden', 'Suède', 'Швеция', 'Švédsko', 'Sverige', 'Sverige', 'Sverige', 'Svenska', ['sv']],
]

export const countries: Country[] = ROWS.map(([code, sr, en, de, fr, bg, cs, da, no, sv, language, langs]) => ({
  code,
  names: { sr, en, de, fr, bg, cs, da, no, sv },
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
