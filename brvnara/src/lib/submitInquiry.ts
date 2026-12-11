import {
  estimateLabel,
  getModel,
  getPackage,
  priceFor,
  type ConfigState,
} from './configurator'
import { getCountry } from '../data/countries'
import { LANG_NAMES_SR, activeLanguage } from '../i18n/translations'
import { pricingCountry, showsPrices } from './pricing'
import { BUCKET_INQUIRIES, supabase } from './supabase'

/**
 * Slanje upita iz konfiguratora.
 *
 * 1) Kada je Supabase podešen: prilozi idu u skladište `inquiry-files`, a upit
 *    u tabelu `inquiries` — vidi se u admin panelu (/admin).
 * 2) Inače, ako postoji VITE_INQUIRY_ENDPOINT: upit ide na servis za forme
 *    (multipart/form-data — sva polja + priloženi fajlovi).
 * 3) U lokalnom razvoju bez ičega: demo slanje.
 */
const ENDPOINT = import.meta.env.VITE_INQUIRY_ENDPOINT as string | undefined

export class InquiryNotConfiguredError extends Error {}

export interface SubmitResult {
  /** true = upit nije stvarno poslat (lokalni razvoj bez podešenog servisa) */
  demo: boolean
}

/** Čitljiv rezime izbora — ide u e-poruku kompaniji */
export function inquirySummary(s: ConfigState): string {
  const model = getModel(s.modelId)
  const plan = getPackage(s.packageId)
  const lines = [
    `Model: ${s.source === 'custom' ? 'Sopstveni projekat kupca' : model?.name ?? '—'}`,
    `Kvadratura: ${s.area} m²`,
    `Zemlja: ${getCountry(pricingCountry()).names.sr}`,
    `Jezik sajta: ${LANG_NAMES_SR[activeLanguage()]}`,
    `Paket: ${plan ? `${plan.name.toUpperCase()} (${showsPrices() ? `${plan.pricePerM2}/m²` : 'cena na upit'})` : '—'}`,
    `Informativna cena: ${plan ? (showsPrices() ? estimateLabel(s.area, plan) : 'na upit') : '—'}`,
    `Lokacija: ${s.location || '—'}`,
  ]
  if (s.source === 'custom' && s.projectNote.trim())
    lines.push(`Opis projekta: ${s.projectNote.trim()}`)
  if (s.modifyModel && s.modification.trim())
    lines.push(`Tražena izmena modela: ${s.modification.trim()}`)
  if (s.wishes.trim()) lines.push(`Dodatne želje: ${s.wishes.trim()}`)
  return lines.join('\n')
}

/** Bezbedno ime fajla za skladište (bez razmaka i posebnih znakova) */
function safeFileName(name: string) {
  const dot = name.lastIndexOf('.')
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : ''
  return `${base || 'fajl'}${ext ? `.${ext}` : ''}`
}

/** Upit + prilozi u Supabase */
async function submitToSupabase(s: ConfigState, files: File[]) {
  if (!supabase) throw new InquiryNotConfiguredError('Supabase nije podešen.')
  const model = getModel(s.modelId)
  const plan = getPackage(s.packageId)
  const id = crypto.randomUUID()

  const attachments: { path: string; name: string; size: number; type: string }[] = []
  for (const [i, f] of files.entries()) {
    const path = `${id}/${i + 1}-${safeFileName(f.name)}`
    const { error } = await supabase.storage
      .from(BUCKET_INQUIRIES)
      .upload(path, f, { contentType: f.type || 'application/octet-stream', upsert: false })
    if (error) throw new Error(`Prilog „${f.name}" nije otpremljen: ${error.message}`)
    attachments.push({ path, name: f.name, size: f.size, type: f.type })
  }

  const priced = showsPrices()
  const row = {
    id,
    country: pricingCountry(),
    // Jezik na kom je kupac popunio upit — na tom jeziku mu se i odgovara
    language: activeLanguage(),
    name: s.name.trim(),
    phone: s.phone.trim(),
    email: s.email.trim(),
    location: s.location.trim() || null,
    source: s.source,
    model_id: s.source === 'catalog' ? s.modelId : null,
    model_name: s.source === 'custom' ? 'Sopstveni projekat' : model?.name ?? null,
    area: s.area,
    package_id: plan?.id ?? null,
    package_name: plan?.name.toUpperCase() ?? null,
    // Cena koju je kupac video (u zemlji bez upisanih cena — nema je)
    price_per_m2: priced ? (plan?.priceValue ?? null) : null,
    estimated_price: priced && plan ? priceFor(s.area, plan) : null,
    project_note: s.source === 'custom' ? s.projectNote.trim() || null : null,
    modify_model: s.modifyModel,
    modification: s.modifyModel ? s.modification.trim() || null : null,
    wishes: s.wishes.trim() || null,
    attachments,
  }
  let payload: Record<string, unknown> = row
  let { error } = await supabase.from('inquiries').insert(payload)
  // Kolone „country" i „language" dodaju se SQL-om — dok ga ne pokrenete (ili dok baza
  // ne dozvoljava novi jezik: „inquiries_language_check"), upit ide bez njih, da se ne izgubi
  for (let i = 0; error && i < 2; i++) {
    const message = error.message
    const missing = ['country', 'language'].find(
      (c) => c in payload && new RegExp(`(^|[^a-z])${c}([^a-z]|$)`, 'i').test(message),
    )
    if (!missing) break
    const { [missing]: _skipped, ...rest } = payload
    payload = rest
    ;({ error } = await supabase.from('inquiries').insert(payload))
  }
  if (error) throw new Error(`Upit nije sačuvan: ${error.message}`)
}

export async function submitInquiry(s: ConfigState, files: File[]): Promise<SubmitResult> {
  if (supabase) {
    await submitToSupabase(s, files)
    return { demo: false }
  }

  const model = getModel(s.modelId)
  const plan = getPackage(s.packageId)

  const data = new FormData()
  data.append('_subject', `Novi upit — ${s.name} (${plan?.name.toUpperCase() ?? ''}, ${s.area} m²)`)
  data.append('ime_i_prezime', s.name.trim())
  data.append('telefon', s.phone.trim())
  data.append('email', s.email.trim())
  data.append('lokacija', s.location.trim())
  data.append('model', s.source === 'custom' ? 'Sopstveni projekat' : model?.name ?? '')
  data.append('kvadratura_m2', String(s.area))
  data.append('paket', plan?.name.toUpperCase() ?? '')
  data.append('zemlja', getCountry(pricingCountry()).names.sr)
  data.append('jezik', LANG_NAMES_SR[activeLanguage()])
  data.append('cena_po_m2', plan?.pricePerM2 ?? '')
  data.append('informativna_cena', plan ? estimateLabel(s.area, plan) : '')
  data.append('opis_projekta', s.source === 'custom' ? s.projectNote.trim() : '')
  data.append('izmena_modela', s.modifyModel ? s.modification.trim() || 'Da' : 'Ne')
  data.append('dodatne_zelje', s.wishes.trim())
  data.append('rezime', inquirySummary(s))
  files.forEach((f) => data.append('prilozi', f, f.name))

  if (!ENDPOINT) {
    if (import.meta.env.DEV) {
      // Lokalni razvoj: prikaži šta bi bilo poslato
      console.info('[Konfigurator] Demo slanje — podesite VITE_INQUIRY_ENDPOINT\n', inquirySummary(s), files)
      await new Promise((r) => setTimeout(r, 900))
      return { demo: true }
    }
    throw new InquiryNotConfiguredError('Slanje upita nije podešeno.')
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    body: data,
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`Slanje nije uspelo (${res.status})`)
  return { demo: false }
}
