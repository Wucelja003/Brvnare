import { comparisonRows, packagePlans, type PackagePlan } from '../data/packages'
import { getCountry } from '../data/countries'
import { translations } from '../i18n/translations'

/**
 * Cene po zemljama.
 *
 * Osnovna cena paketa (po m²) važi za Srbiju. Za drugu zemlju admin upisuje
 * procenat u odnosu na osnovnu cenu (npr. +25) i, po želji, tačnu cenu za
 * pojedinačni paket. Zemlja bez upisanih cena prikazuje „cena na upit".
 * Sve cene su u evrima.
 */

export interface CountryPriceRow {
  country_code: string
  /** Procenat u odnosu na osnovnu cenu; null = cene nisu uključene */
  markup_percent: number | null
  /** Tačna cena po m² za pojedinačni paket (ima prednost nad procentom) */
  overrides: Partial<Record<PackagePlan['id'], number>>
  updated_at?: string
}

/** „500 €" — prikaz cene po m² */
export const formatPricePerM2 = (n: number) => `${n.toLocaleString('sr-RS')} €`

let table = new Map<string, CountryPriceRow>()
let current = 'rs'

/** Cena po m² za paket u zemlji; null = cena na upit */
export function countryPrice(
  plan: Pick<PackagePlan, 'id' | 'basePrice'>,
  code: string,
  rows: ReadonlyMap<string, CountryPriceRow> = table,
): number | null {
  if (code === 'rs') return plan.basePrice
  const row = rows.get(code)
  if (!row) return null
  const exact = Number(row.overrides?.[plan.id])
  if (exact > 0) return Math.round(exact)
  if (row.markup_percent == null) return null
  return Math.round(plan.basePrice * (1 + Number(row.markup_percent) / 100))
}

/** Zemlja ima cene za sve pakete */
export function hasPrices(
  code: string,
  plans: Pick<PackagePlan, 'id' | 'basePrice'>[] = packagePlans,
  rows: ReadonlyMap<string, CountryPriceRow> = table,
) {
  return plans.every((p) => countryPrice(p, code, rows) != null)
}

/** Da li sajt trenutno prikazuje cene (inače „cena na upit") */
export const showsPrices = () => hasPrices(current)

type PriceTextKey = 'price.onRequest' | 'price.onRequestLong' | 'price.onRequestText'

/** Tekst o ceni na jeziku izabrane zemlje (za delove sajta bez useI18n) */
export const priceText = (key: PriceTextKey) =>
  translations[getCountry(current).siteLang][key] ?? translations.sr[key]

/** „Na upit" / „Cena na upit" na jeziku izabrane zemlje */
export const onRequestLabel = (long = false) => priceText(long ? 'price.onRequestLong' : 'price.onRequest')

/** Cene izabrane zemlje upisuju se u pakete — komponente ih čitaju odatle */
export function applyPrices() {
  const on = hasPrices(current)
  for (const p of packagePlans) {
    const value = on ? (countryPrice(p, current) ?? p.basePrice) : p.basePrice
    p.priceValue = value
    // Bez cena za zemlju svuda piše „Na upit" (iznosi se nigde ne prikazuju)
    p.pricePerM2 = on ? formatPricePerM2(value) : onRequestLabel()
  }
  comparisonRows[0].values = packagePlans.map((p) => p.pricePerM2) as [string, string, string]
}

export function setPricingCountry(code: string) {
  current = code
  applyPrices()
}

export function setCountryPrices(rows: CountryPriceRow[]) {
  table = new Map(rows.map((r) => [r.country_code, r]))
  applyPrices()
}

/** Zemlja čije se cene trenutno prikazuju (za upit) */
export const pricingCountry = () => current
