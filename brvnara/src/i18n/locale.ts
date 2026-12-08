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

/** Prefiks adrese bez kose crte: 'de', 'ch-fr'; '' za Srbiju, 'en' za Srbiju na engleskom */
export function segmentFor({ code, lang }: Locale): string {
  if (code === 'rs') return lang === 'sr' ? '' : lang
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
  if (!m) return null
  // Srbija na drugom jeziku: /en (kod jezika koji nije kod zemlje)
  if (!m[2] && !isCountry(m[1]) && m[1] !== 'sr' && langsOf('rs').includes(m[1] as Lang)) {
    return { code: 'rs', lang: m[1] as Lang }
  }
  if (!isCountry(m[1]) || m[1] === 'rs') return null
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
    const saved = localStorage.getItem(STORAGE_KEY) ?? undefined
    // Srbija nema prefiks u adresi, ali je izbor važeći (ima prednost nad zemljom po IP adresi)
    return saved === 'rs' ? SERBIA : parseSegment(saved)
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
/* ---------- Zemlja posetioca (prva poseta) ---------- */

const GEO_KEY = 'dreamofhome-geo'
/** Koliko dugo važi prepoznata zemlja (posle toga se pita ponovo) */
const GEO_TTL = 7 * 24 * 60 * 60 * 1000
/** Najduže čekanje odgovora — posle toga sajt se otvara za Srbiju */
const GEO_TIMEOUT = 1500

/** Zemlja posetioca po IP adresi (Vercel funkcija /api/geo); null ako nije na spisku */
async function detectCountry(): Promise<CountryCode | null> {
  try {
    const cached = JSON.parse(localStorage.getItem(GEO_KEY) ?? 'null') as { c: string; t: number } | null
    if (cached && Date.now() - cached.t < GEO_TTL) return isCountry(cached.c) ? cached.c : null
  } catch {
    /* nema skladišta ili neispravan zapis — pita se ponovo */
  }
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), GEO_TIMEOUT)
  try {
    const res = await fetch('/api/geo', { signal: controller.signal, headers: { accept: 'application/json' } })
    // Lokalno (vite dev) funkcija ne postoji — stiže HTML umesto odgovora
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) return null
    const { country } = (await res.json()) as { country?: string | null }
    const code = (country ?? '').toLowerCase()
    try {
      localStorage.setItem(GEO_KEY, JSON.stringify({ c: code, t: Date.now() }))
    } catch {
      /* nema skladišta — pitaće se i sledeći put */
    }
    return isCountry(code) ? code : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/** Jezik zemlje koji posetilac koristi u pregledaču (npr. Švajcarska + francuski → fr) */
function preferredLang(code: CountryCode): Lang {
  const langs = langsOf(code)
  const browser = (navigator.languages ?? [navigator.language]).map((l) => l.slice(0, 2).toLowerCase())
  return (browser.find((l) => langs.includes(l as Lang)) as Lang | undefined) ?? langs[0]
}

/**
 * Zemlja i jezik pri otvaranju sajta:
 *  1. iz adrese (/de/…, /ch-fr/…)
 *  2. zemlja koju je posetilac ranije sam izabrao
 *  3. zemlja posetioca po IP adresi (ako je na spisku zemalja)
 *  4. Srbija
 */
export async function resolveInitialLocale(): Promise<Locale> {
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
  const detected = await detectCountry()
  if (detected && detected !== 'rs') {
    const locale: Locale = { code: detected, lang: preferredLang(detected) }
    window.history.replaceState(window.history.state, '', pathForLocale(locale))
    return locale
  }
  return SERBIA
}
