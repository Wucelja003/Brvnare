import { supabase } from './supabase'
import {
  packagePlans,
  type PackagePlan,
  type SpecSection,
} from '../data/packages'
import { houseModels, type HouseModel, type ModelCategory } from '../data/houseModels'
import { formatPricePerM2, setCountryPrices, type CountryPriceRow } from './pricing'
import { setCatalogSource } from './content'

export { formatPricePerM2 }

/**
 * Katalog (paketi + modeli) iz baze.
 *
 * Sajt koristi nizove `packagePlans` i `houseModels` direktno. Kada stignu
 * podaci iz baze, ti nizovi se zamene novim sadržajem (na istom mestu), pa
 * sve komponente odmah vide nove cene i modele. Poslednji podaci se čuvaju u
 * pregledaču, da se pri sledećoj poseti odmah prikažu ispravne cene.
 * Ako baza nije podešena ili nije dostupna, ostaju ugrađeni podaci.
 */

/** Ugrađeni podaci — služe i za prenos u praznu bazu iz admin panela */
export const defaultPackages: PackagePlan[] = structuredClone(packagePlans)
export const defaultModels: HouseModel[] = structuredClone(houseModels)

const PACKAGE_ORDER: PackagePlan['id'][] = ['standard', 'premium', 'lux']
const CACHE_KEY = 'dreamofhome-catalog-v1'

/* ---------- Redovi u bazi ---------- */

export interface PackageRow {
  id: PackagePlan['id']
  name: string
  tagline: string
  description: string
  price_per_m2: number
  price_note: string
  badge: string | null
  highlight: boolean
  stats: { label: string; value: string }[]
  features: string[]
  specs: SpecSection[]
  sort_order: number
  updated_at?: string
}

export interface ModelRow {
  id: string
  name: string
  tagline: string
  description: string
  category: ModelCategory
  area: number
  bedrooms: number
  bathrooms: number
  floors: string
  terrace: string
  images: string[]
  floor_plan: string | null
  features: string[]
  published: boolean
  sort_order: number
  updated_at?: string
}

export function rowToPackage(r: PackageRow): PackagePlan {
  return {
    id: r.id,
    name: r.name,
    tagline: r.tagline,
    description: r.description,
    pricePerM2: formatPricePerM2(r.price_per_m2),
    priceValue: r.price_per_m2,
    basePrice: r.price_per_m2,
    priceNote: r.price_note,
    stats: r.stats ?? [],
    badge: r.badge || undefined,
    highlight: r.highlight || undefined,
    features: r.features ?? [],
    specs: r.specs ?? [],
  }
}

export function packageToRow(p: PackagePlan): PackageRow {
  return {
    id: p.id,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    price_per_m2: p.basePrice,
    price_note: p.priceNote,
    badge: p.badge ?? null,
    highlight: !!p.highlight,
    stats: p.stats,
    features: p.features,
    specs: p.specs,
    sort_order: PACKAGE_ORDER.indexOf(p.id),
  }
}

export function rowToModel(r: ModelRow): HouseModel {
  return {
    id: r.id,
    name: r.name,
    tagline: r.tagline,
    description: r.description,
    category: r.category,
    area: r.area,
    bedrooms: r.bedrooms,
    bathrooms: r.bathrooms,
    floors: r.floors,
    terrace: r.terrace,
    images: r.images ?? [],
    floorPlan: r.floor_plan || undefined,
    features: r.features ?? [],
  }
}

export function modelToRow(m: HouseModel, sortOrder: number, published = true): ModelRow {
  return {
    id: m.id,
    name: m.name,
    tagline: m.tagline,
    description: m.description,
    category: m.category,
    area: m.area,
    bedrooms: m.bedrooms,
    bathrooms: m.bathrooms,
    floors: m.floors,
    terrace: m.terrace,
    images: m.images,
    floor_plan: m.floorPlan ?? null,
    features: m.features,
    published,
    sort_order: sortOrder,
  }
}

/* ---------- Primena na sajt ---------- */

interface CatalogData {
  packages: PackagePlan[]
  models: HouseModel[]
  /** Cene po zemljama (može da nedostaje u starijem zapisu u pregledaču) */
  countryPrices?: CountryPriceRow[]
}

function apply({ packages, models, countryPrices }: CatalogData) {
  const sorted = PACKAGE_ORDER.map((id) => packages.find((p) => p.id === id)).filter(
    (p): p is PackagePlan => !!p,
  )
  if (countryPrices) setCountryPrices(countryPrices)
  if (sorted.length === PACKAGE_ORDER.length) {
    // Stariji zapis u pregledaču nema osnovnu cenu — tada je to cena iz baze
    const plans = sorted.map((p) => ({ ...p, basePrice: p.basePrice ?? p.priceValue }))
    // Srpski tekst iz baze postaje izvor za prevode; cene zemlje se upisuju posle
    setCatalogSource(plans, models)
  } else {
    setCatalogSource(null, models)
  }
}

/** Poslednji primenjeni podaci (da se zna da li se nešto promenilo) */
let lastApplied = ''

/** Odmah pri pokretanju: poslednji podaci iz baze sačuvani u pregledaču */
export function applyCachedCatalog() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) {
      apply(JSON.parse(raw) as CatalogData)
      lastApplied = raw
    }
  } catch {
    /* pregledač ne dozvoljava skladište — ostaju ugrađeni podaci */
  }
}

/**
 * Učitava pakete i objavljene modele iz baze.
 * Vraća true ako su se podaci promenili (sajt treba ponovo da se iscrta).
 */
export async function refreshCatalog(): Promise<boolean> {
  if (!supabase) return false
  const [pkgRes, modelRes, priceRes] = await Promise.all([
    supabase.from('packages').select('*').order('sort_order'),
    supabase.from('house_models').select('*').eq('published', true).order('sort_order'),
    supabase.from('country_prices').select('*'),
  ])
  if (pkgRes.error || modelRes.error) return false
  // Prazna baza (podaci još nisu preneti) — ostaju ugrađeni podaci
  if (!pkgRes.data?.length) return false

  const data: CatalogData = {
    packages: (pkgRes.data as PackageRow[]).map(rowToPackage),
    models: (modelRes.data as ModelRow[]).map(rowToModel),
    // Tabela cena po zemljama možda još nije napravljena — tada nema cena za druge zemlje
    countryPrices: priceRes.error ? [] : ((priceRes.data ?? []) as CountryPriceRow[]),
  }
  const next = JSON.stringify(data)
  const current = lastApplied
  apply(data)
  lastApplied = next
  try {
    localStorage.setItem(CACHE_KEY, next)
  } catch {
    /* nema skladišta — nije bitno */
  }
  return next !== current
}
