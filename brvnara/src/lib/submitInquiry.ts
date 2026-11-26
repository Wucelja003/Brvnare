import {
  formatEur,
  getModel,
  getPackage,
  priceFor,
  type ConfigState,
} from './configurator'

/**
 * Slanje upita iz konfiguratora.
 *
 * Sajt nema sopstveni server, pa se upit šalje na servis za forme
 * (npr. Formspree, Web3Forms ili sopstveni API) čija se adresa zadaje u
 * `.env` fajlu:  VITE_INQUIRY_ENDPOINT=https://...
 * Šalje se multipart/form-data — sva polja + priloženi fajlovi.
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
    `Paket: ${plan ? `${plan.name.toUpperCase()} (${plan.pricePerM2}/m²)` : '—'}`,
    `Informativna cena: ${plan ? formatEur(priceFor(s.area, plan)) : '—'}`,
    `Lokacija: ${s.location || '—'}`,
  ]
  if (s.source === 'custom' && s.projectNote.trim())
    lines.push(`Opis projekta: ${s.projectNote.trim()}`)
  if (s.modifyModel && s.modification.trim())
    lines.push(`Tražena izmena modela: ${s.modification.trim()}`)
  if (s.wishes.trim()) lines.push(`Dodatne želje: ${s.wishes.trim()}`)
  return lines.join('\n')
}

export async function submitInquiry(s: ConfigState, files: File[]): Promise<SubmitResult> {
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
  data.append('cena_po_m2', plan?.pricePerM2 ?? '')
  data.append('informativna_cena', plan ? formatEur(priceFor(s.area, plan)) : '')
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
