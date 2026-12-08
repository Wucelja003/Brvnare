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
import { activeLanguage, localText, type Lang } from '../i18n/translations'
import { applyPrices } from './pricing'
import { supabase } from './supabase'

/**
 * Sadržaj paketa i modela na jeziku sajta.
 *
 * Paketi, modeli i tekstovi o ceni, roku i plaćanju pišu se na srpskom (u kodu
 * i u admin panelu). Prevod se traži po srpskom tekstu: prvo među prevodima
 * iz admin panela (tabela `content_translations`), pa među ugrađenim
 * prevodima (i18n/contentTranslations.ts). Tekst bez prevoda ostaje na srpskom.
 *
 * Kao i cene, prevod se upisuje u postojeće nizove (`packagePlans`,
 * `houseModels`…), pa ih komponente koriste kao i do sada.
 */

type Translated = Exclude<Lang, 'sr'>
/** Redosled prevoda u ugrađenom rečniku: [nemački, engleski, francuski] */
const COLUMN: Record<Translated, number> = { de: 0, en: 1, fr: 2 }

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

let builtIn: Record<string, [string, string, string]> | null = null
const fromAdmin: Partial<Record<Translated, Map<string, string>>> = {}

/** Ugrađeni prevodi sadržaja — preuzimaju se samo za strane jezike */
export async function loadContent(lang: Lang) {
  if (lang === 'sr' || builtIn) return
  builtIn = (await import('../i18n/contentTranslations')).default
}

/** Ugrađeni prevod srpskog teksta (za admin panel) */
export async function builtInTranslations() {
  await loadContent('de')
  return builtIn ?? {}
}

export function translateText(text: string, lang: Lang = activeLanguage()): string {
  if (lang === 'sr' || !text.trim()) return text
  const own = fromAdmin[lang]?.get(text)
  const result = localText(own || builtIn?.[text]?.[COLUMN[lang]] || text)
  // „50%" → „50 %" na nemačkom i francuskom
  return lang === 'de' || lang === 'fr' ? result.replace(/(\d)%/g, '$1\u00a0%') : result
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

export interface ContentTranslationRow {
  source: string
  de: string | null
  en: string | null
  fr: string | null
  updated_at?: string
}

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
