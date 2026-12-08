import { COUNTRY_CODES, type CountryCode } from '../data/countries'

/**
 * Zemlja je deo adrese: Srbija je na glavnoj adresi (/paketi), a ostale
 * zemlje imaju svoj prefiks (/de/paketi, /at/paketi…). Zemlja određuje jezik
 * sajta i cene, pa Google svaku verziju vidi kao posebnu stranu.
 */

const STORAGE_KEY = 'dreamofhome-country'

const isCountry = (s: string | undefined): s is CountryCode =>
  !!s && (COUNTRY_CODES as readonly string[]).includes(s)

/** Zemlja iz prefiksa adrese (/de/… → 'de'); bez prefiksa null */
export function countryFromPath(pathname: string): CountryCode | null {
  const first = pathname.split('/')[1]?.toLowerCase()
  return isCountry(first) && first !== 'rs' ? first : null
}

/** Prefiks adrese za zemlju ('' za Srbiju) */
export const basenameFor = (code: CountryCode) => (code === 'rs' ? '' : `/${code}`)

/** Ista strana u drugoj zemlji: /de/paketi#x → /at/paketi#x */
export function pathForCountry(code: CountryCode, from: Location = window.location): string {
  const current = countryFromPath(from.pathname)
  const inner = current ? from.pathname.slice(current.length + 1) || '/' : from.pathname
  const base = basenameFor(code)
  const path = base && inner === '/' ? base : `${base}${inner}`
  return `${path}${from.search}${from.hash}`
}

export function saveCountry(code: CountryCode) {
  try {
    localStorage.setItem(STORAGE_KEY, code)
  } catch {
    /* izbor se neće zapamtiti za sledeću posetu */
  }
}

function savedCountry(): CountryCode | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isCountry(saved ?? undefined) ? (saved as CountryCode) : null
  } catch {
    return null
  }
}

/**
 * Zemlja pri otvaranju sajta. Adresa ima prednost; na glavnoj adresi
 * posetilac koji je ranije izabrao drugu zemlju vraća se na njenu verziju.
 */
export function resolveInitialCountry(): CountryCode {
  const fromUrl = countryFromPath(window.location.pathname)
  if (fromUrl) return fromUrl
  if (window.location.pathname.startsWith('/admin')) return 'rs'
  const saved = savedCountry()
  if (saved && saved !== 'rs') {
    window.history.replaceState(window.history.state, '', pathForCountry(saved))
    return saved
  }
  return 'rs'
}
