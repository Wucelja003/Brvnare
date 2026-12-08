import { onRequestLabel, showsPrices } from './pricing'
import { packagePlans, type PackagePlan } from '../data/packages'
import { houseModels, type HouseModel } from '../data/houseModels'

export type PackageId = PackagePlan['id']
export type Source = 'catalog' | 'custom'

/** Izbori kupca kroz konfigurator (fajlovi se čuvaju odvojeno) */
export interface ConfigState {
  source: Source
  modelId: string | null
  /** Kvadratura u m² */
  area: number
  packageId: PackageId | null
  /** Opis sopstvenog projekta (kada kupac ne bira model iz kataloga) */
  projectNote: string
  wishes: string
  /** Kupac traži izmenu izabranog modela */
  modifyModel: boolean
  modification: string
  location: string
  name: string
  phone: string
  email: string
  consent: boolean
}

export const MIN_AREA = 10
export const MAX_AREA = 400

export const initialConfig: ConfigState = {
  source: 'catalog',
  modelId: null,
  area: 70,
  packageId: null,
  projectNote: '',
  wishes: '',
  modifyModel: false,
  modification: '',
  location: '',
  name: '',
  phone: '',
  email: '',
  consent: false,
}

export const STEPS = [
  { id: 1, label: 'Model', title: 'Izbor modela brvnare' },
  { id: 2, label: 'Paket', title: 'Izbor paketa' },
  { id: 3, label: 'Cena', title: 'Obračun cene' },
  { id: 4, label: 'Želje', title: 'Dodatne opcije i želje' },
  { id: 5, label: 'Upit', title: 'Slanje upita' },
] as const

export const getModel = (id: string | null): HouseModel | undefined =>
  houseModels.find((m) => m.id === id)

export const getPackage = (id: PackageId | null): PackagePlan | undefined =>
  packagePlans.find((p) => p.id === id)

export const clampArea = (v: number) =>
  Math.min(MAX_AREA, Math.max(MIN_AREA, Math.round(Number.isFinite(v) ? v : MIN_AREA)))

/** Informativna cena: kvadratura × cena paketa po m² */
export const priceFor = (area: number, plan: PackagePlan) => area * plan.priceValue

export const formatEur = (n: number) => `${Math.round(n).toLocaleString('sr-RS')} €`

/** Informativna cena kao tekst — ili „Na upit" ako za zemlju nema cena */
export const estimateLabel = (area: number, plan: PackagePlan) =>
  showsPrices() ? formatEur(priceFor(area, plan)) : onRequestLabel()

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isPhone = (v: string) => v.replace(/[^\d]/g, '').length >= 6

/** Da li je korak popunjen dovoljno da se ide dalje */
export function stepValid(step: number, s: ConfigState): boolean {
  switch (step) {
    case 1:
      return s.area >= MIN_AREA && (s.source === 'custom' || !!s.modelId)
    case 2:
      return !!s.packageId
    case 3:
    case 4:
      return true
    case 5:
      return (
        s.name.trim().length >= 2 &&
        isPhone(s.phone) &&
        isEmail(s.email) &&
        s.location.trim().length >= 2 &&
        s.consent
      )
    default:
      return false
  }
}

/* ---------- Čuvanje nacrta (bez fajlova) ---------- */

const DRAFT_KEY = 'dreamofhome-configurator'

export function loadDraft(): Partial<ConfigState> | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? (JSON.parse(raw) as Partial<ConfigState>) : null
  } catch {
    return null
  }
}

export function saveDraft(s: ConfigState) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(s))
  } catch {
    /* privatni režim / pun storage — ignoriši */
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY)
  } catch {
    /* ignoriši */
  }
}
