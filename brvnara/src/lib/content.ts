import {
  buildDeadline,
  comparisonRows,
  configuratorPricing,
  packagePlans,
  paymentSchedule,
  priceFactors,
  priceIncluded,
  type PackagePlan,
} from '../data/packages'
import { houseModels, modelCategories, type HouseModel } from '../data/houseModels'
import { activeLanguage, localText, spacePercent, type Lang, type Translated } from '../i18n/translations'
import { applyPrices } from './pricing'
import { supabase } from './supabase'

/**
 * Sadržaj paketa i modela na jeziku sajta.
 *
 * Paketi, modeli i tekstovi o ceni, roku i plaćanju pišu se na srpskom (u kodu
 * i u admin panelu). Prevod se traži po srpskom tekstu: prvo među prevodima
 * iz admin panela (tabela `content_translations`), pa među ugrađenim
 * prevodima (i18n/content/*.ts). Tekst bez prevoda ostaje na srpskom.
 *
 * Kao i cene, prevod se upisuje u postojeće nizove (`packagePlans`,
 * `houseModels`…), pa ih komponente koriste kao i do sada.
 */

/** Srpski izvor (ugrađeni podaci; paketi i modeli se zamene podacima iz baze) */
const source = {
  packages: structuredClone(packagePlans),
  models: structuredClone(houseModels),
  categories: structuredClone(modelCategories),
  comparisonRows: structuredClone(comparisonRows),
  priceIncluded: structuredClone(priceIncluded),
  buildDeadline: structuredClone(buildDeadline),
  paymentSchedule: structuredClone(paymentSchedule),
  configuratorPricing: structuredClone(configuratorPricing),
  priceFactors: structuredClone(priceFactors),
}

type Dict = Record<string, string>
/** Ugrađeni prevodi po jeziku — posetilac preuzima samo svoj jezik */
const loaders: Record<Translated, () => Promise<{ default: Dict }>> = {
  de: () => import('../i18n/content/de'),
  en: () => import('../i18n/content/en'),
  fr: () => import('../i18n/content/fr'),
  bg: () => import('../i18n/content/bg'),
  cs: () => import('../i18n/content/cs'),
  da: () => import('../i18n/content/da'),
  no: () => import('../i18n/content/no'),
  sv: () => import('../i18n/content/sv'),
  sl: () => import('../i18n/content/sl'),
  sk: () => import('../i18n/content/sk'),
  hu: () => import('../i18n/content/hu'),
  ro: () => import('../i18n/content/ro'),
  el: () => import('../i18n/content/el'),
  tr: () => import('../i18n/content/tr'),
  it: () => import('../i18n/content/it'),
  pl: () => import('../i18n/content/pl'),
  nl: () => import('../i18n/content/nl'),
  es: () => import('../i18n/content/es'),
  fi: () => import('../i18n/content/fi'),
  et: () => import('../i18n/content/et'),
  lv: () => import('../i18n/content/lv'),
  lt: () => import('../i18n/content/lt'),
}
const builtIn: Partial<Record<Translated, Dict>> = {}
const fromAdmin: Partial<Record<Translated, Map<string, string>>> = {}

/** Ugrađeni prevodi sadržaja — preuzimaju se samo za strane jezike */
export async function loadContent(lang: Lang) {
  if (lang === 'sr' || builtIn[lang]) return
  builtIn[lang] = (await loaders[lang]()).default
}

/** Ugrađeni prevodi srpskih tekstova na sve jezike (za admin panel) */
export async function builtInTranslations() {
  await Promise.all((Object.keys(loaders) as Translated[]).map(loadContent))
  return builtIn
}

export function translateText(text: string, lang: Lang = activeLanguage()): string {
  if (lang === 'sr' || !text.trim()) return text
  const own = fromAdmin[lang]?.get(text)
  return spacePercent(localText(own || builtIn[lang]?.[text] || text), lang)
}

/** Polja koja se ne prevode (oznake, brojevi, slike, nazivi modela i paketa) */
const KEEP = new Set([
  'id', 'code', 'name', 'category', 'images', 'floorPlan', 'percent', 'days', 'exampleArea',
  'pricePerM2', 'priceValue', 'basePrice', 'highlight', 'area', 'bedrooms', 'bathrooms',
])

function translateDeep<T>(value: T, lang: Lang, key = ''): T {
  if (typeof value === 'string') return (KEEP.has(key) ? value : translateText(value, lang)) as T
  if (Array.isArray(value)) return value.map((v) => translateDeep(v, lang, key)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, translateDeep(v, lang, k)]),
    ) as T
  }
  return value
}

const replace = <T,>(target: T[], next: T[]) => target.splice(0, target.length, ...next)

/** Upisuje sadržaj na trenutnom jeziku u nizove koje sajt koristi */
export function localizeContent() {
  const lang = activeLanguage()
  const tr = <T,>(v: T) => translateDeep(structuredClone(v), lang)
  replace(packagePlans, tr(source.packages))
  replace(houseModels, tr(source.models))
  replace(modelCategories, tr(source.categories))
  replace(comparisonRows, tr(source.comparisonRows))
  replace(priceFactors, tr(source.priceFactors))
  Object.assign(priceIncluded, tr(source.priceIncluded))
  Object.assign(buildDeadline, tr(source.buildDeadline))
  Object.assign(paymentSchedule, tr(source.paymentSchedule))
  Object.assign(configuratorPricing, tr(source.configuratorPricing))
  // Cene se upisuju posle prevoda (prevod polazi od srpskog izvora)
  applyPrices()
}

/** Paketi i modeli iz baze (na srpskom) — postaju izvor za sve jezike */
export function setCatalogSource(packages: PackagePlan[] | null, models: HouseModel[]) {
  if (packages) source.packages = structuredClone(packages)
  source.models = structuredClone(models)
  localizeContent()
}

/* ---------- Prevodi iz admin panela ---------- */

/** Srpski tekst i prevodi po jezicima (kolona = oznaka jezika) */
export type ContentTranslationRow = { source: string } & Partial<Record<Translated, string | null>>

const cacheKey = (lang: Lang) => `dreamofhome-content-${lang}`

function setAdminTranslations(lang: Translated, pairs: [string, string][]) {
  fromAdmin[lang] = new Map(pairs.filter(([, t]) => !!t?.trim()))
}

/** Prevodi iz baze sačuvani u pregledaču — odmah pri pokretanju */
export function applyCachedTranslations(lang: Lang) {
  if (lang === 'sr' || fromAdmin[lang]) return
  try {
    const raw = localStorage.getItem(cacheKey(lang))
    if (raw) setAdminTranslations(lang, JSON.parse(raw) as [string, string][])
  } catch {
    /* nema skladišta — ostaju ugrađeni prevodi */
  }
}

/**
 * Prevodi iz admin panela za trenutni jezik.
 * Vraća true ako su se promenili (sajt treba ponovo da se iscrta).
 */
export async function refreshContentTranslations(): Promise<boolean> {
  const lang = activeLanguage()
  if (lang === 'sr' || !supabase) return false
  const { data, error } = await supabase.from('content_translations').select(`source, ${lang}`)
  // Tabela možda još nije napravljena — ostaju ugrađeni prevodi
  if (error) return false
  const pairs = ((data ?? []) as unknown as Record<string, string | null>[])
    .map((r) => [r.source ?? '', r[lang] ?? ''] as [string, string])
    .filter(([s, t]) => s && t.trim())
  const next = JSON.stringify(pairs)
  let current = ''
  try {
    current = localStorage.getItem(cacheKey(lang)) ?? ''
    localStorage.setItem(cacheKey(lang), next)
  } catch {
    /* nema skladišta — nije bitno */
  }
  const changed = next !== current || !fromAdmin[lang]
  setAdminTranslations(lang, pairs)
  if (changed && lang === activeLanguage()) localizeContent()
  return changed
}

/* ---------- Tekstovi za prevod (admin panel) ---------- */

export type ContentGroup = 'Paketi' | 'Modeli' | 'Cena, rok i plaćanje'

/** Tekst bez reči (npr. „12 m²", „10 cm") se ne prevodi */
const hasWords = (s: string) => /\p{L}{3,}/u.test(s)

/** Svi srpski tekstovi sadržaja, redom kako se pojavljuju na sajtu */
export function sourceTexts(packages: PackagePlan[], models: HouseModel[]) {
  const found = new Map<string, ContentGroup>()
  const walk = (value: unknown, group: ContentGroup, key = '') => {
    if (typeof value === 'string') {
      if (!KEEP.has(key) && hasWords(value) && !found.has(value)) found.set(value, group)
    } else if (Array.isArray(value)) value.forEach((v) => walk(v, group, key))
    else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => walk(v, group, k))
  }
  walk(packages, 'Paketi')
  walk(source.comparisonRows, 'Paketi')
  walk(models, 'Modeli')
  // Nazivi kategorija se prevode (polje „label"/„single", ne „id")
  walk(source.categories, 'Modeli')
  for (const v of [source.priceIncluded, source.buildDeadline, source.paymentSchedule, source.configuratorPricing, source.priceFactors])
    walk(v, 'Cena, rok i plaćanje')
  return [...found].map(([text, group]) => ({ text, group }))
}
