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

/** [kod, srpski, engleski, nemački, francuski, bugarski, češki, danski, norveški, švedski, slovenački, slovački, mađarski, rumunski, grčki, turski, italijanski, poljski, holandski, španski, finski, estonski, letonski, litvanski, jezik zemlje, jezici sajta] */
const ROWS: [CountryCode, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, Lang[]][] = [
  ['rs', 'Srbija', 'Serbia', 'Serbien', 'Serbie', 'Сърбия', 'Srbsko', 'Serbien', 'Serbia', 'Serbien', 'Srbija', 'Srbsko', 'Szerbia', 'Serbia', 'Σερβία', 'Sırbistan', 'Serbia', 'Serbia', 'Servië', 'Serbia', 'Serbia', 'Serbia', 'Serbija', 'Serbija', 'Srpski', ['sr', 'en']],
  ['ba', 'Bosna i Hercegovina', 'Bosnia and Herzegovina', 'Bosnien und Herzegowina', 'Bosnie-Herzégovine', 'Босна и Херцеговина', 'Bosna a Hercegovina', 'Bosnien-Hercegovina', 'Bosnia-Hercegovina', 'Bosnien och Hercegovina', 'Bosna in Hercegovina', 'Bosna a Hercegovina', 'Bosznia-Hercegovina', 'Bosnia și Herțegovina', 'Βοσνία-Ερζεγοβίνη', 'Bosna-Hersek', 'Bosnia ed Erzegovina', 'Bośnia i Hercegowina', 'Bosnië en Herzegovina', 'Bosnia y Herzegovina', 'Bosnia ja Hertsegovina', 'Bosnia ja Hertsegoviina', 'Bosnija un Hercegovina', 'Bosnija ir Hercegovina', 'Bosanski', ['sr']],
  ['hr', 'Hrvatska', 'Croatia', 'Kroatien', 'Croatie', 'Хърватия', 'Chorvatsko', 'Kroatien', 'Kroatia', 'Kroatien', 'Hrvaška', 'Chorvátsko', 'Horvátország', 'Croația', 'Κροατία', 'Hırvatistan', 'Croazia', 'Chorwacja', 'Kroatië', 'Croacia', 'Kroatia', 'Horvaatia', 'Horvātija', 'Kroatija', 'Hrvatski', ['sr']],
  ['si', 'Slovenija', 'Slovenia', 'Slowenien', 'Slovénie', 'Словения', 'Slovinsko', 'Slovenien', 'Slovenia', 'Slovenien', 'Slovenija', 'Slovinsko', 'Szlovénia', 'Slovenia', 'Σλοβενία', 'Slovenya', 'Slovenia', 'Słowenia', 'Slovenië', 'Eslovenia', 'Slovenia', 'Sloveenia', 'Slovēnija', 'Slovėnija', 'Slovenščina', ['sl']],
  ['at', 'Austrija', 'Austria', 'Österreich', 'Autriche', 'Австрия', 'Rakousko', 'Østrig', 'Østerrike', 'Österrike', 'Avstrija', 'Rakúsko', 'Ausztria', 'Austria', 'Αυστρία', 'Avusturya', 'Austria', 'Austria', 'Oostenrijk', 'Austria', 'Itävalta', 'Austria', 'Austrija', 'Austrija', 'Deutsch', ['de']],
  ['ch', 'Švajcarska', 'Switzerland', 'Schweiz', 'Suisse', 'Швейцария', 'Švýcarsko', 'Schweiz', 'Sveits', 'Schweiz', 'Švica', 'Švajčiarsko', 'Svájc', 'Elveția', 'Ελβετία', 'İsviçre', 'Svizzera', 'Szwajcaria', 'Zwitserland', 'Suiza', 'Sveitsi', 'Šveits', 'Šveice', 'Šveicarija', 'Deutsch · Français · Italiano', ['de', 'fr']],
  ['de', 'Nemačka', 'Germany', 'Deutschland', 'Allemagne', 'Германия', 'Německo', 'Tyskland', 'Tyskland', 'Tyskland', 'Nemčija', 'Nemecko', 'Németország', 'Germania', 'Γερμανία', 'Almanya', 'Germania', 'Niemcy', 'Duitsland', 'Alemania', 'Saksa', 'Saksamaa', 'Vācija', 'Vokietija', 'Deutsch', ['de']],
  ['lu', 'Luksemburg', 'Luxembourg', 'Luxemburg', 'Luxembourg', 'Люксембург', 'Lucembursko', 'Luxembourg', 'Luxembourg', 'Luxemburg', 'Luksemburg', 'Luxembursko', 'Luxemburg', 'Luxemburg', 'Λουξεμβούργο', 'Lüksemburg', 'Lussemburgo', 'Luksemburg', 'Luxemburg', 'Luxemburgo', 'Luxemburg', 'Luksemburg', 'Luksemburga', 'Liuksemburgas', 'Lëtzebuergesch · Français · Deutsch', ['de', 'fr']],
  ['gr', 'Grčka', 'Greece', 'Griechenland', 'Grèce', 'Гърция', 'Řecko', 'Grækenland', 'Hellas', 'Grekland', 'Grčija', 'Grécko', 'Görögország', 'Grecia', 'Ελλάδα', 'Yunanistan', 'Grecia', 'Grecja', 'Griekenland', 'Grecia', 'Kreikka', 'Kreeka', 'Grieķija', 'Graikija', 'Ελληνικά', ['el']],
  ['bg', 'Bugarska', 'Bulgaria', 'Bulgarien', 'Bulgarie', 'България', 'Bulharsko', 'Bulgarien', 'Bulgaria', 'Bulgarien', 'Bolgarija', 'Bulharsko', 'Bulgária', 'Bulgaria', 'Βουλγαρία', 'Bulgaristan', 'Bulgaria', 'Bułgaria', 'Bulgarije', 'Bulgaria', 'Bulgaria', 'Bulgaaria', 'Bulgārija', 'Bulgarija', 'Български', ['bg']],
  ['ro', 'Rumunija', 'Romania', 'Rumänien', 'Roumanie', 'Румъния', 'Rumunsko', 'Rumænien', 'Romania', 'Rumänien', 'Romunija', 'Rumunsko', 'Románia', 'România', 'Ρουμανία', 'Romanya', 'Romania', 'Rumunia', 'Roemenië', 'Rumanía', 'Romania', 'Rumeenia', 'Rumānija', 'Rumunija', 'Română', ['ro']],
  ['tr', 'Turska', 'Türkiye', 'Türkei', 'Turquie', 'Турция', 'Turecko', 'Tyrkiet', 'Tyrkia', 'Turkiet', 'Turčija', 'Turecko', 'Törökország', 'Turcia', 'Τουρκία', 'Türkiye', 'Turchia', 'Turcja', 'Turkije', 'Turquía', 'Turkki', 'Türgi', 'Turcija', 'Turkija', 'Türkçe', ['tr']],
  ['hu', 'Mađarska', 'Hungary', 'Ungarn', 'Hongrie', 'Унгария', 'Maďarsko', 'Ungarn', 'Ungarn', 'Ungern', 'Madžarska', 'Maďarsko', 'Magyarország', 'Ungaria', 'Ουγγαρία', 'Macaristan', 'Ungheria', 'Węgry', 'Hongarije', 'Hungría', 'Unkari', 'Ungari', 'Ungārija', 'Vengrija', 'Magyar', ['hu']],
  ['sk', 'Slovačka', 'Slovakia', 'Slowakei', 'Slovaquie', 'Словакия', 'Slovensko', 'Slovakiet', 'Slovakia', 'Slovakien', 'Slovaška', 'Slovensko', 'Szlovákia', 'Slovacia', 'Σλοβακία', 'Slovakya', 'Slovacchia', 'Słowacja', 'Slowakije', 'Eslovaquia', 'Slovakia', 'Slovakkia', 'Slovākija', 'Slovakija', 'Slovenčina', ['sk']],
  ['cz', 'Češka', 'Czechia', 'Tschechien', 'Tchéquie', 'Чехия', 'Česko', 'Tjekkiet', 'Tsjekkia', 'Tjeckien', 'Češka', 'Česko', 'Csehország', 'Cehia', 'Τσεχία', 'Çekya', 'Cechia', 'Czechy', 'Tsjechië', 'Chequia', 'Tšekki', 'Tšehhi', 'Čehija', 'Čekija', 'Čeština', ['cs']],
  ['it', 'Italija', 'Italy', 'Italien', 'Italie', 'Италия', 'Itálie', 'Italien', 'Italia', 'Italien', 'Italija', 'Taliansko', 'Olaszország', 'Italia', 'Ιταλία', 'İtalya', 'Italia', 'Włochy', 'Italië', 'Italia', 'Italia', 'Itaalia', 'Itālija', 'Italija', 'Italiano', ['it']],
  ['pl', 'Poljska', 'Poland', 'Polen', 'Pologne', 'Полша', 'Polsko', 'Polen', 'Polen', 'Polen', 'Poljska', 'Poľsko', 'Lengyelország', 'Polonia', 'Πολωνία', 'Polonya', 'Polonia', 'Polska', 'Polen', 'Polonia', 'Puola', 'Poola', 'Polija', 'Lenkija', 'Polski', ['pl']],
  ['ee', 'Estonija', 'Estonia', 'Estland', 'Estonie', 'Естония', 'Estonsko', 'Estland', 'Estland', 'Estland', 'Estonija', 'Estónsko', 'Észtország', 'Estonia', 'Εσθονία', 'Estonya', 'Estonia', 'Estonia', 'Estland', 'Estonia', 'Viro', 'Eesti', 'Igaunija', 'Estija', 'Eesti', ['et']],
  ['lv', 'Letonija', 'Latvia', 'Lettland', 'Lettonie', 'Латвия', 'Lotyšsko', 'Letland', 'Latvia', 'Lettland', 'Latvija', 'Lotyšsko', 'Lettország', 'Letonia', 'Λετονία', 'Letonya', 'Lettonia', 'Łotwa', 'Letland', 'Letonia', 'Latvia', 'Läti', 'Latvija', 'Latvija', 'Latviešu', ['lv']],
  ['lt', 'Litvanija', 'Lithuania', 'Litauen', 'Lituanie', 'Литва', 'Litva', 'Litauen', 'Litauen', 'Litauen', 'Litva', 'Litva', 'Litvánia', 'Lituania', 'Λιθουανία', 'Litvanya', 'Lituania', 'Litwa', 'Litouwen', 'Lituania', 'Liettua', 'Leedu', 'Lietuva', 'Lietuva', 'Lietuvių', ['lt']],
  ['dk', 'Danska', 'Denmark', 'Dänemark', 'Danemark', 'Дания', 'Dánsko', 'Danmark', 'Danmark', 'Danmark', 'Danska', 'Dánsko', 'Dánia', 'Danemarca', 'Δανία', 'Danimarka', 'Danimarca', 'Dania', 'Denemarken', 'Dinamarca', 'Tanska', 'Taani', 'Dānija', 'Danija', 'Dansk', ['da']],
  ['nl', 'Holandija', 'Netherlands', 'Niederlande', 'Pays-Bas', 'Нидерландия', 'Nizozemsko', 'Nederlandene', 'Nederland', 'Nederländerna', 'Nizozemska', 'Holandsko', 'Hollandia', 'Olanda', 'Ολλανδία', 'Hollanda', 'Paesi Bassi', 'Holandia', 'Nederland', 'Países Bajos', 'Alankomaat', 'Holland', 'Nīderlande', 'Nyderlandai', 'Nederlands', ['nl']],
  ['be', 'Belgija', 'Belgium', 'Belgien', 'Belgique', 'Белгия', 'Belgie', 'Belgien', 'Belgia', 'Belgien', 'Belgija', 'Belgicko', 'Belgium', 'Belgia', 'Βέλγιο', 'Belçika', 'Belgio', 'Belgia', 'België', 'Bélgica', 'Belgia', 'Belgia', 'Beļģija', 'Belgija', 'Nederlands · Français · Deutsch', ['nl', 'fr']],
  ['fr', 'Francuska', 'France', 'Frankreich', 'France', 'Франция', 'Francie', 'Frankrig', 'Frankrike', 'Frankrike', 'Francija', 'Francúzsko', 'Franciaország', 'Franța', 'Γαλλία', 'Fransa', 'Francia', 'Francja', 'Frankrijk', 'Francia', 'Ranska', 'Prantsusmaa', 'Francija', 'Prancūzija', 'Français', ['fr']],
  ['es', 'Španija', 'Spain', 'Spanien', 'Espagne', 'Испания', 'Španělsko', 'Spanien', 'Spania', 'Spanien', 'Španija', 'Španielsko', 'Spanyolország', 'Spania', 'Ισπανία', 'İspanya', 'Spagna', 'Hiszpania', 'Spanje', 'España', 'Espanja', 'Hispaania', 'Spānija', 'Ispanija', 'Español', ['es']],
  ['no', 'Norveška', 'Norway', 'Norwegen', 'Norvège', 'Норвегия', 'Norsko', 'Norge', 'Norge', 'Norge', 'Norveška', 'Nórsko', 'Norvégia', 'Norvegia', 'Νορβηγία', 'Norveç', 'Norvegia', 'Norwegia', 'Noorwegen', 'Noruega', 'Norja', 'Norra', 'Norvēģija', 'Norvegija', 'Norsk', ['no']],
  ['fi', 'Finska', 'Finland', 'Finnland', 'Finlande', 'Финландия', 'Finsko', 'Finland', 'Finland', 'Finland', 'Finska', 'Fínsko', 'Finnország', 'Finlanda', 'Φινλανδία', 'Finlandiya', 'Finlandia', 'Finlandia', 'Finland', 'Finlandia', 'Suomi', 'Soome', 'Somija', 'Suomija', 'Suomi', ['fi']],
  ['se', 'Švedska', 'Sweden', 'Schweden', 'Suède', 'Швеция', 'Švédsko', 'Sverige', 'Sverige', 'Sverige', 'Švedska', 'Švédsko', 'Svédország', 'Suedia', 'Σουηδία', 'İsveç', 'Svezia', 'Szwecja', 'Zweden', 'Suecia', 'Ruotsi', 'Rootsi', 'Zviedrija', 'Švedija', 'Svenska', ['sv']],
]

export const countries: Country[] = ROWS.map(([code, sr, en, de, fr, bg, cs, da, no, sv, sl, sk, hu, ro, el, tr, it, pl, nl, es, fi, et, lv, lt, language, langs]) => ({
  code,
  names: { sr, en, de, fr, bg, cs, da, no, sv, sl, sk, hu, ro, el, tr, it, pl, nl, es, fi, et, lv, lt },
  language,
  langs,
  siteLang: langs[0],
  // Srpski, hrvatski i bosanski su međusobno razumljivi; nemački važi za DE, AT, CH, LU,
  // francuski za Francusku (i kao drugi jezik za Švajcarsku, Luksemburg i Belgiju), a holandski za Holandiju i Belgiju
  translated: langs.some((l) => l !== 'en'),
}))

/** Balkan: rok izrade je 90 dana. Sve ostale zemlje, i Slovenija i Turska: 120 dana. */
const BALKAN: ReadonlySet<string> = new Set<CountryCode>(['rs', 'ba', 'hr', 'bg', 'ro', 'gr'])

/** Rok za izradu i završetak brvnare u toj zemlji (kalendarski dani) */
export const buildDays = (code: string) => (BALKAN.has(code) ? 90 : 120)

/** Pozivni broj zemlje (za primer telefona u upitniku) */
export const DIAL: Record<string, string> = {
  rs: '+381', ba: '+387', hr: '+385', si: '+386', at: '+43', ch: '+41', de: '+49', lu: '+352',
  gr: '+30', bg: '+359', ro: '+40', tr: '+90', hu: '+36', sk: '+421', cz: '+420', it: '+39',
  pl: '+48', ee: '+372', lv: '+371', lt: '+370', dk: '+45', nl: '+31', be: '+32', fr: '+33',
  es: '+34', no: '+47', fi: '+358', se: '+46',
}

export const getCountry = (code: string | null | undefined) =>
  countries.find((c) => c.code === code) ?? countries[0]

/** Srbija prva, ostale po abecedi na jeziku sajta */
export function sortedCountries(lang: Lang) {
  const locale = lang === 'sr' ? 'sr-Latn' : lang
  const [first, ...rest] = countries
  return [first, ...rest.sort((a, b) => a.names[lang].localeCompare(b.names[lang], locale))]
}
