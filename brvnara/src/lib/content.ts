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
import { activeLanguage, deadlineDays, localText, spacePercent, withDays, type Lang, type Translated } from '../i18n/translations'
import { applyPrices } from './pricing'

/**
 * Sadržaj paketa i modela na jeziku sajta.
 *
 * Paketi, modeli i tekstovi o ceni, roku i plaćanju pišu se na srpskom (u kodu
 * i u admin panelu). Prevod se traži po tačnom srpskom tekstu u i18n/content/*.ts.
 * Tekst bez prevoda ostaje na srpskom — pa kad se tekst u adminu promeni ili doda
 * nov, prevod treba dopisati u te fajlove.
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

/** Ugrađeni prevodi sadržaja — preuzimaju se samo za strane jezike */
export async function loadContent(lang: Lang) {
  if (lang === 'sr' || builtIn[lang]) return
  builtIn[lang] = (await loaders[lang]()).default
}

export function translateText(text: string, lang: Lang = activeLanguage()): string {
  if (lang === 'sr' || !text.trim()) return withDays(text)
  return withDays(spacePercent(localText(builtIn[lang]?.[text] || text), lang))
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
  Object.assign(buildDeadline, tr(source.buildDeadline), { days: deadlineDays() })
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
