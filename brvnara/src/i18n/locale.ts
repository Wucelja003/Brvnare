import { COUNTRY_CODES, getCountry, type CountryCode } from '../data/countries'
import type { Lang } from './translations'

/**
 * Zemlja i jezik su deo adrese: Srbija je na glavnoj adresi (/paketi), a
 * ostale zemlje imaju svoj prefiks (/de/paketi, /at/paketi…). Zemlja sa više
 * jezika ima prefiks i za drugi jezik: /ch je Švajcarska na nemačkom, a
 * /ch-fr Švajcarska na francuskom. Google svaku verziju vidi kao posebnu stranu.
 */

export interface Locale {
  code: CountryCode
  lang: Lang
}

export const SERBIA: Locale = { code: 'rs', lang: 'sr' }

const STORAGE_KEY = 'dreamofhome-country'

const isCountry = (s: string | undefined): s is CountryCode =>
  !!s && (COUNTRY_CODES as readonly string[]).includes(s)

/** Jezici sajta za zemlju (prvi je podrazumevani) */
export const langsOf = (code: CountryCode) => getCountry(code).langs

/** Prefiks adrese bez kose crte: 'de', 'ch-fr'; '' za Srbiju */
export function segmentFor({ code, lang }: Locale): string {
  if (code === 'rs') return ''
  return lang === langsOf(code)[0] ? code : `${code}-${lang}`
}

/** Prefiks adrese za ruter: '/de', '/ch-fr'; '' za Srbiju */
export const basenameFor = (locale: Locale) => {
  const segment = segmentFor(locale)
  return segment ? `/${segment}` : ''
}

/** Zemlja i jezik iz prvog dela adrese: 'ch-fr' → Švajcarska, francuski */
function parseSegment(segment: string | undefined): Locale | null {
  const m = /^([a-z]{2})(?:-([a-z]{2}))?$/.exec(segment?.toLowerCase() ?? '')
  if (!m || !isCountry(m[1]) || m[1] === 'rs') return null
  const langs = langsOf(m[1])
  if (!m[2]) return { code: m[1], lang: langs[0] }
  return langs.includes(m[2] as Lang) ? { code: m[1], lang: m[2] as Lang } : null
}

/** Zemlja i jezik iz adrese (/ch-fr/… → ch, fr); bez prefiksa null */
export const localeFromPath = (pathname: string) => parseSegment(pathname.split('/')[1])

/** Ista strana u drugoj zemlji ili na drugom jeziku: /de/paketi#x → /ch-fr/paketi#x */
export function pathForLocale(next: Locale, from: Location = window.location): string {
  const segment = from.pathname.split('/')[1] ?? ''
  const inner = localeFromPath(from.pathname) ? from.pathname.slice(segment.length + 1) || '/' : from.pathname
  const base = basenameFor(next)
  const path = base && inner === '/' ? base : `${base}${inner}`
  return `${path}${from.search}${from.hash}`
}

export function saveLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, segmentFor(locale) || 'rs')
  } catch {
    /* izbor se neće zapamtiti za sledeću posetu */
  }
}

function savedLocale(): Locale | null {
  try {
    return parseSegment(localStorage.getItem(STORAGE_KEY) ?? undefined)
  } catch {
    return null
  }
}

/** Jezik pri promeni zemlje: zadržava se trenutni ako ga nova zemlja ima */
export function localeForCountry(code: CountryCode, current: Locale): Locale {
  const langs = langsOf(code)
  return { code, lang: langs.includes(current.lang) ? current.lang : langs[0] }
}

/**
 * Zemlja i jezik pri otvaranju sajta. Adresa ima prednost; na glavnoj adresi
 * posetilac koji je ranije izabrao drugu zemlju vraća se na njenu verziju.
 */
export function resolveInitialLocale(): Locale {
  const { pathname } = window.location
  const fromUrl = localeFromPath(pathname)
  if (fromUrl) {
    // /ch-de → /ch (podrazumevani jezik nema svoj prefiks)
    if (pathname.split('/')[1] !== segmentFor(fromUrl)) {
      window.history.replaceState(window.history.state, '', pathForLocale(fromUrl))
    }
    return fromUrl
  }
  if (pathname.startsWith('/admin')) return SERBIA
  const saved = savedLocale()
  if (saved) {
    window.history.replaceState(window.history.state, '', pathForLocale(saved))
    return saved
  }
  return SERBIA
}
