import sr from './locales/sr'

/**
 * Prevodi sajta.
 *
 * Svaki jezik je poseban fajl u `locales/`. Srpski je uvek učitan (osnovni
 * jezik i rezervni tekst), a ostali jezici se preuzimaju tek kada zatrebaju —
 * posetilac iz Nemačke ne preuzima francuski i obrnuto.
 */

export type Lang = 'sr' | 'en' | 'de' | 'fr' | 'bg' | 'cs' | 'da' | 'no' | 'sv' | 'sl' | 'sk' | 'hu' | 'ro' | 'el' | 'tr' | 'it' | 'pl' | 'nl' | 'es' | 'fi' | 'et' | 'lv' | 'lt'

export const LANGS: Lang[] = ['sr', 'en', 'de', 'fr', 'bg', 'cs', 'da', 'no', 'sv', 'sl', 'sk', 'hu', 'ro', 'el', 'tr', 'it', 'pl', 'nl', 'es', 'fi', 'et', 'lv', 'lt']

/** Jezici na koje se prevodi sa srpskog */
export type Translated = Exclude<Lang, 'sr'>

/** Naziv jezika na tom jeziku (za izbor jezika) */
export const LANG_NAMES: Record<Lang, string> = {
  sr: 'Srpski',
  en: 'English',
  de: 'Deutsch',
  fr: 'Français',
  bg: 'Български',
  cs: 'Čeština',
  da: 'Dansk',
  no: 'Norsk',
  sv: 'Svenska',
  sl: 'Slovenščina',
  sk: 'Slovenčina',
  hu: 'Magyar',
  ro: 'Română',
  el: 'Ελληνικά',
  tr: 'Türkçe',
  it: 'Italiano',
  pl: 'Polski',
  nl: 'Nederlands',
  es: 'Español',
  fi: 'Suomi',
  et: 'Eesti',
  lv: 'Latviešu',
  lt: 'Lietuvių',
}

/** Naziv jezika na srpskom (za admin panel i poruke kompaniji) */
export const LANG_NAMES_SR: Record<Lang, string> = {
  sr: 'Srpski',
  en: 'Engleski',
  de: 'Nemački',
  fr: 'Francuski',
  bg: 'Bugarski',
  cs: 'Češki',
  da: 'Danski',
  no: 'Norveški',
  sv: 'Švedski',
  sl: 'Slovenački',
  sk: 'Slovački',
  hu: 'Mađarski',
  ro: 'Rumunski',
  el: 'Grčki',
  tr: 'Turski',
  it: 'Italijanski',
  pl: 'Poljski',
  nl: 'Holandski',
  es: 'Španski',
  fi: 'Finski',
  et: 'Estonski',
  lv: 'Letonski',
  lt: 'Litvanski',
}

type Dict = Record<string, string>

const dicts: Partial<Record<Lang, Dict>> = { sr }

const loaders: Record<Translated, () => Promise<{ default: Dict }>> = {
  en: () => import('./locales/en'),
  de: () => import('./locales/de'),
  fr: () => import('./locales/fr'),
  bg: () => import('./locales/bg'),
  cs: () => import('./locales/cs'),
  da: () => import('./locales/da'),
  no: () => import('./locales/no'),
  sv: () => import('./locales/sv'),
  sl: () => import('./locales/sl'),
  sk: () => import('./locales/sk'),
  hu: () => import('./locales/hu'),
  ro: () => import('./locales/ro'),
  el: () => import('./locales/el'),
  tr: () => import('./locales/tr'),
  it: () => import('./locales/it'),
  pl: () => import('./locales/pl'),
  nl: () => import('./locales/nl'),
  es: () => import('./locales/es'),
  fi: () => import('./locales/fi'),
  et: () => import('./locales/et'),
  lv: () => import('./locales/lv'),
  lt: () => import('./locales/lt'),
}

/** Preuzima prevod jezika (jednom); posle toga je odmah dostupan */
export async function loadLang(lang: Lang): Promise<void> {
  if (dicts[lang]) return
  if (lang === 'sr') return
  dicts[lang] = (await loaders[lang]()).default
}

export const isLoaded = (lang: Lang) => !!dicts[lang]

/* ---------- Trenutni jezik (za delove sajta van React-a) ---------- */

let activeLang: Lang = 'sr'
let swissGerman = false

/**
 * Jezik koji sajt trenutno prikazuje. Za Švajcarsku se nemački piše bez „ß"
 * (Straße → Strasse), kao što je tamo uobičajeno.
 */
export function setActiveLang(lang: Lang, swiss = false) {
  activeLang = lang
  swissGerman = swiss && lang === 'de'
}

export const activeLanguage = () => activeLang

let days = 90

/** Rok izrade u izabranoj zemlji — upisuje se umesto {days} u svim tekstovima */
export function setDeadlineDays(n: number) {
  days = n
}

export const deadlineDays = () => days

/** „{days} dana" → „90 dana" ili „120 dana" */
export const withDays = (s: string) => s.replaceAll('{days}', String(days))

/**
 * Pravopis trenutnog jezika: švajcarski nemački bez „ß", a u češkom, slovačkom,
 * slovenačkom i poljskom predlozi i veznici od jednog slova („v ceně", „s krbem") ne ostaju
 * sami na kraju reda.
 */
export function localText(s: string): string {
  if (swissGerman) return s.replace(/ß/g, 'ss')
  if (activeLang === 'cs' || activeLang === 'sk' || activeLang === 'sl' || activeLang === 'pl')
    return s.replace(/(^|[\s(„*])((?:[ksvzouaihw] )+)/gi, (_, before: string, words: string) => before + words.replace(/ /g, '\u00a0'))
  return s
}

/** Tekst po ključu na trenutnom jeziku (ili zadatom); ako prevod nedostaje — srpski */
export function translate(key: string, lang: Lang = activeLang): string {
  const text = withDays(dicts[lang]?.[key] ?? sr[key] ?? key)
  return lang === activeLang ? localText(text) : text
}

/**
 * Reč uz broj: 1 soubor, 2 soubory, 5 souborů. Oblici su `key.one`, `key.two` (samo
 * slovenački, dvojina), `key.few`, `key.zero` (samo
 * letonski, uz 10–20) i `key.other`; oblik koji jezik nema je `other`.
 */
export function translatePlural(key: string, n: number, lang: Lang = activeLang): string {
  const form = `${key}.${new Intl.PluralRules(lang).select(n)}`
  return translate(form in (dicts[lang] ?? sr) ? form : `${key}.other`, lang)
}

/** Zamena {ime} u tekstu: fill('Model {name}', { name: 'Breza' }) */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m))
}

/** Jezici koji procenat pišu sa razmakom: „50 %" umesto „50%" */
const SPACED_PERCENT: Lang[] = ['de', 'fr', 'cs', 'da', 'no', 'sv', 'sl', 'sk', 'es', 'fi', 'lt']

/** Jezici koji znak za procenat pišu ispred broja: „%50" (turski) */
const PERCENT_FIRST: Lang[] = ['tr']

/** Znak za procenat na trenutnom jeziku — šta ide ispred, a šta iza broja */
export const percentSign = () =>
  PERCENT_FIRST.includes(activeLang)
    ? { before: '%', after: '' }
    : { before: '', after: `${SPACED_PERCENT.includes(activeLang) ? '\u00a0' : ''}%` }

/** Procenat na trenutnom jeziku: „50%", „50 %" ili „%50" */
export const percent = (n: number | string) => {
  const { before, after } = percentSign()
  return `${before}${n}${after}`
}

/** „50%" u tekstu → „50 %" na jezicima koji ga tako pišu */
export const spacePercent = (s: string, lang: Lang) =>
  SPACED_PERCENT.includes(lang) ? s.replace(/(\d)%/g, '$1\u00a0%') : s

/** Jezici koji znak za evro pišu ispred broja: „€ 350" (holandski) */
const EURO_FIRST: Lang[] = ['nl']

/** Znak za evro na trenutnom jeziku — šta ide ispred, a šta iza broja */
export const euroSign = () =>
  EURO_FIRST.includes(activeLang) ? { before: '€\u00a0', after: '' } : { before: '', after: ' €' }

/** Iznos u evrima na trenutnom jeziku: „500 €" ili „€ 500" */
export const euro = (amount: string) => {
  const { before, after } = euroSign()
  return `${before}${amount}${after}`
}

/** Oznaka za brojeve i datume na trenutnom jeziku (sr-RS, de-CH…) */
export function numberLocale(lang: Lang = activeLang): string {
  if (lang === 'sr') return 'sr-RS'
  if (lang === 'en') return 'en-IE'
  if (lang === 'fr') return 'fr-FR'
  if (lang === 'bg') return 'bg-BG'
  if (lang === 'cs') return 'cs-CZ'
  if (lang === 'da') return 'da-DK'
  if (lang === 'no') return 'nb-NO'
  if (lang === 'sv') return 'sv-SE'
  if (lang === 'sl') return 'sl-SI'
  if (lang === 'sk') return 'sk-SK'
  if (lang === 'hu') return 'hu-HU'
  if (lang === 'ro') return 'ro-RO'
  if (lang === 'el') return 'el-GR'
  if (lang === 'tr') return 'tr-TR'
  if (lang === 'it') return 'it-IT'
  if (lang === 'pl') return 'pl-PL'
  if (lang === 'nl') return 'nl-NL'
  if (lang === 'es') return 'es-ES'
  if (lang === 'fi') return 'fi-FI'
  if (lang === 'et') return 'et-EE'
  if (lang === 'lv') return 'lv-LV'
  if (lang === 'lt') return 'lt-LT'
  return swissGerman ? 'de-CH' : 'de-DE'
}
