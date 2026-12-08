import sr from './locales/sr'

/**
 * Prevodi sajta.
 *
 * Svaki jezik je poseban fajl u `locales/`. Srpski je uvek učitan (osnovni
 * jezik i rezervni tekst), a ostali jezici se preuzimaju tek kada zatrebaju —
 * posetilac iz Nemačke ne preuzima francuski i obrnuto.
 */

export type Lang = 'sr' | 'en' | 'de' | 'fr'

export const LANGS: Lang[] = ['sr', 'en', 'de', 'fr']

/** Naziv jezika na tom jeziku (za izbor jezika) */
export const LANG_NAMES: Record<Lang, string> = {
  sr: 'Srpski',
  en: 'English',
  de: 'Deutsch',
  fr: 'Français',
}

type Dict = Record<string, string>

const dicts: Partial<Record<Lang, Dict>> = { sr }

const loaders: Record<Exclude<Lang, 'sr'>, () => Promise<{ default: Dict }>> = {
  en: () => import('./locales/en'),
  de: () => import('./locales/de'),
  fr: () => import('./locales/fr'),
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

/** Švajcarski pravopis za nemački (bez „ß") */
export const localText = (s: string) => (swissGerman ? s.replace(/ß/g, 'ss') : s)

/** Tekst po ključu na trenutnom jeziku (ili zadatom); ako prevod nedostaje — srpski */
export function translate(key: string, lang: Lang = activeLang): string {
  const text = dicts[lang]?.[key] ?? sr[key] ?? key
  return lang === activeLang ? localText(text) : text
}

/** Zamena {ime} u tekstu: fill('Model {name}', { name: 'Breza' }) */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m))
}

/** Procenat: „50%" (srpski, engleski), „50 %" (nemački, francuski) */
export const percent = (n: number | string) => `${n}${activeLang === 'de' || activeLang === 'fr' ? '\u00a0' : ''}%`

/** Oznaka za brojeve i datume na trenutnom jeziku (sr-RS, de-CH…) */
export function numberLocale(lang: Lang = activeLang): string {
  if (lang === 'sr') return 'sr-RS'
  if (lang === 'en') return 'en-IE'
  if (lang === 'fr') return 'fr-FR'
  return swissGerman ? 'de-CH' : 'de-DE'
}
