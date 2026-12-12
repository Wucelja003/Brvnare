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

/** [kod, srpski, engleski, nemački, francuski, bugarski, češki, danski, norveški, švedski, slovenački, slovački, mađarski, rumunski, grčki, turski, jezik zemlje, jezici sajta] */
const ROWS: [CountryCode, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, Lang[]][] = [
  ['rs', 'Srbija', 'Serbia', 'Serbien', 'Serbie', 'Сърбия', 'Srbsko', 'Serbien', 'Serbia', 'Serbien', 'Srbija', 'Srbsko', 'Szerbia', 'Serbia', 'Σερβία', 'Sırbistan', 'Srpski', ['sr', 'en']],
  ['ba', 'Bosna i Hercegovina', 'Bosnia and Herzegovina', 'Bosnien und Herzegowina', 'Bosnie-Herzégovine', 'Босна и Херцеговина', 'Bosna a Hercegovina', 'Bosnien-Hercegovina', 'Bosnia-Hercegovina', 'Bosnien och Hercegovina', 'Bosna in Hercegovina', 'Bosna a Hercegovina', 'Bosznia-Hercegovina', 'Bosnia și Herțegovina', 'Βοσνία-Ερζεγοβίνη', 'Bosna-Hersek', 'Bosanski', ['sr']],
  ['hr', 'Hrvatska', 'Croatia', 'Kroatien', 'Croatie', 'Хърватия', 'Chorvatsko', 'Kroatien', 'Kroatia', 'Kroatien', 'Hrvaška', 'Chorvátsko', 'Horvátország', 'Croația', 'Κροατία', 'Hırvatistan', 'Hrvatski', ['sr']],
  ['si', 'Slovenija', 'Slovenia', 'Slowenien', 'Slovénie', 'Словения', 'Slovinsko', 'Slovenien', 'Slovenia', 'Slovenien', 'Slovenija', 'Slovinsko', 'Szlovénia', 'Slovenia', 'Σλοβενία', 'Slovenya', 'Slovenščina', ['sl']],
  ['at', 'Austrija', 'Austria', 'Österreich', 'Autriche', 'Австрия', 'Rakousko', 'Østrig', 'Østerrike', 'Österrike', 'Avstrija', 'Rakúsko', 'Ausztria', 'Austria', 'Αυστρία', 'Avusturya', 'Deutsch', ['de']],
  ['ch', 'Švajcarska', 'Switzerland', 'Schweiz', 'Suisse', 'Швейцария', 'Švýcarsko', 'Schweiz', 'Sveits', 'Schweiz', 'Švica', 'Švajčiarsko', 'Svájc', 'Elveția', 'Ελβετία', 'İsviçre', 'Deutsch · Français · Italiano', ['de', 'fr']],
  ['de', 'Nemačka', 'Germany', 'Deutschland', 'Allemagne', 'Германия', 'Německo', 'Tyskland', 'Tyskland', 'Tyskland', 'Nemčija', 'Nemecko', 'Németország', 'Germania', 'Γερμανία', 'Almanya', 'Deutsch', ['de']],
  ['lu', 'Luksemburg', 'Luxembourg', 'Luxemburg', 'Luxembourg', 'Люксембург', 'Lucembursko', 'Luxembourg', 'Luxembourg', 'Luxemburg', 'Luksemburg', 'Luxembursko', 'Luxemburg', 'Luxemburg', 'Λουξεμβούργο', 'Lüksemburg', 'Lëtzebuergesch · Français · Deutsch', ['de', 'fr']],
  ['gr', 'Grčka', 'Greece', 'Griechenland', 'Grèce', 'Гърция', 'Řecko', 'Grækenland', 'Hellas', 'Grekland', 'Grčija', 'Grécko', 'Görögország', 'Grecia', 'Ελλάδα', 'Yunanistan', 'Ελληνικά', ['el']],
  ['bg', 'Bugarska', 'Bulgaria', 'Bulgarien', 'Bulgarie', 'България', 'Bulharsko', 'Bulgarien', 'Bulgaria', 'Bulgarien', 'Bolgarija', 'Bulharsko', 'Bulgária', 'Bulgaria', 'Βουλγαρία', 'Bulgaristan', 'Български', ['bg']],
  ['ro', 'Rumunija', 'Romania', 'Rumänien', 'Roumanie', 'Румъния', 'Rumunsko', 'Rumænien', 'Romania', 'Rumänien', 'Romunija', 'Rumunsko', 'Románia', 'România', 'Ρουμανία', 'Romanya', 'Română', ['ro']],
  ['tr', 'Turska', 'Türkiye', 'Türkei', 'Turquie', 'Турция', 'Turecko', 'Tyrkiet', 'Tyrkia', 'Turkiet', 'Turčija', 'Turecko', 'Törökország', 'Turcia', 'Τουρκία', 'Türkiye', 'Türkçe', ['tr']],
  ['hu', 'Mađarska', 'Hungary', 'Ungarn', 'Hongrie', 'Унгария', 'Maďarsko', 'Ungarn', 'Ungarn', 'Ungern', 'Madžarska', 'Maďarsko', 'Magyarország', 'Ungaria', 'Ουγγαρία', 'Macaristan', 'Magyar', ['hu']],
  ['sk', 'Slovačka', 'Slovakia', 'Slowakei', 'Slovaquie', 'Словакия', 'Slovensko', 'Slovakiet', 'Slovakia', 'Slovakien', 'Slovaška', 'Slovensko', 'Szlovákia', 'Slovacia', 'Σλοβακία', 'Slovakya', 'Slovenčina', ['sk']],
  ['cz', 'Češka', 'Czechia', 'Tschechien', 'Tchéquie', 'Чехия', 'Česko', 'Tjekkiet', 'Tsjekkia', 'Tjeckien', 'Češka', 'Česko', 'Csehország', 'Cehia', 'Τσεχία', 'Çekya', 'Čeština', ['cs']],
  ['it', 'Italija', 'Italy', 'Italien', 'Italie', 'Италия', 'Itálie', 'Italien', 'Italia', 'Italien', 'Italija', 'Taliansko', 'Olaszország', 'Italia', 'Ιταλία', 'İtalya', 'Italiano', ['en']],
  ['pl', 'Poljska', 'Poland', 'Polen', 'Pologne', 'Полша', 'Polsko', 'Polen', 'Polen', 'Polen', 'Poljska', 'Poľsko', 'Lengyelország', 'Polonia', 'Πολωνία', 'Polonya', 'Polski', ['en']],
  ['ee', 'Estonija', 'Estonia', 'Estland', 'Estonie', 'Естония', 'Estonsko', 'Estland', 'Estland', 'Estland', 'Estonija', 'Estónsko', 'Észtország', 'Estonia', 'Εσθονία', 'Estonya', 'Eesti', ['en']],
  ['lv', 'Letonija', 'Latvia', 'Lettland', 'Lettonie', 'Латвия', 'Lotyšsko', 'Letland', 'Latvia', 'Lettland', 'Latvija', 'Lotyšsko', 'Lettország', 'Letonia', 'Λετονία', 'Letonya', 'Latviešu', ['en']],
  ['lt', 'Litvanija', 'Lithuania', 'Litauen', 'Lituanie', 'Литва', 'Litva', 'Litauen', 'Litauen', 'Litauen', 'Litva', 'Litva', 'Litvánia', 'Lituania', 'Λιθουανία', 'Litvanya', 'Lietuvių', ['en']],
  ['dk', 'Danska', 'Denmark', 'Dänemark', 'Danemark', 'Дания', 'Dánsko', 'Danmark', 'Danmark', 'Danmark', 'Danska', 'Dánsko', 'Dánia', 'Danemarca', 'Δανία', 'Danimarka', 'Dansk', ['da']],
  ['nl', 'Holandija', 'Netherlands', 'Niederlande', 'Pays-Bas', 'Нидерландия', 'Nizozemsko', 'Nederlandene', 'Nederland', 'Nederländerna', 'Nizozemska', 'Holandsko', 'Hollandia', 'Olanda', 'Ολλανδία', 'Hollanda', 'Nederlands', ['en']],
  ['be', 'Belgija', 'Belgium', 'Belgien', 'Belgique', 'Белгия', 'Belgie', 'Belgien', 'Belgia', 'Belgien', 'Belgija', 'Belgicko', 'Belgium', 'Belgia', 'Βέλγιο', 'Belçika', 'Nederlands · Français · Deutsch', ['en', 'fr']],
  ['fr', 'Francuska', 'France', 'Frankreich', 'France', 'Франция', 'Francie', 'Frankrig', 'Frankrike', 'Frankrike', 'Francija', 'Francúzsko', 'Franciaország', 'Franța', 'Γαλλία', 'Fransa', 'Français', ['fr']],
  ['es', 'Španija', 'Spain', 'Spanien', 'Espagne', 'Испания', 'Španělsko', 'Spanien', 'Spania', 'Spanien', 'Španija', 'Španielsko', 'Spanyolország', 'Spania', 'Ισπανία', 'İspanya', 'Español', ['en']],
  ['no', 'Norveška', 'Norway', 'Norwegen', 'Norvège', 'Норвегия', 'Norsko', 'Norge', 'Norge', 'Norge', 'Norveška', 'Nórsko', 'Norvégia', 'Norvegia', 'Νορβηγία', 'Norveç', 'Norsk', ['no']],
  ['fi', 'Finska', 'Finland', 'Finnland', 'Finlande', 'Финландия', 'Finsko', 'Finland', 'Finland', 'Finland', 'Finska', 'Fínsko', 'Finnország', 'Finlanda', 'Φινλανδία', 'Finlandiya', 'Suomi', ['en']],
  ['se', 'Švedska', 'Sweden', 'Schweden', 'Suède', 'Швеция', 'Švédsko', 'Sverige', 'Sverige', 'Sverige', 'Švedska', 'Švédsko', 'Svédország', 'Suedia', 'Σουηδία', 'İsveç', 'Svenska', ['sv']],
]

export const countries: Country[] = ROWS.map(([code, sr, en, de, fr, bg, cs, da, no, sv, sl, sk, hu, ro, el, tr, language, langs]) => ({
  code,
  names: { sr, en, de, fr, bg, cs, da, no, sv, sl, sk, hu, ro, el, tr },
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
