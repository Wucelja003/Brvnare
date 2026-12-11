import { BUCKET_MODELS, supabase } from '../lib/supabase'
import {
  defaultModels,
  defaultPackages,
  modelToRow,
  packageToRow,
  type ModelRow,
  type PackageRow,
} from '../lib/catalog'
import type { CountryPriceRow } from '../lib/pricing'
import type { ContentTranslationRow } from '../lib/content'
import { TRANSLATED } from '../i18n/translations'

/** Rad sa bazom za admin panel (modeli, paketi, slike, početni podaci) */

function client() {
  if (!supabase) throw new Error('Supabase nije podešen.')
  return supabase
}

/* ---------- Modeli ---------- */

export async function fetchModels(): Promise<ModelRow[]> {
  const { data, error } = await client().from('house_models').select('*').order('sort_order')
  if (error) throw error
  return data as ModelRow[]
}

export async function fetchModel(id: string): Promise<ModelRow | null> {
  const { data, error } = await client().from('house_models').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as ModelRow | null
}

export async function modelExists(id: string): Promise<boolean> {
  const { count, error } = await client()
    .from('house_models')
    .select('id', { count: 'exact', head: true })
    .eq('id', id)
  if (error) throw error
  return (count ?? 0) > 0
}

export async function saveModel(row: ModelRow) {
  const { updated_at: _ignored, ...rest } = row
  void _ignored
  const { error } = await client().from('house_models').upsert(rest)
  if (error) throw error
}

export async function deleteModel(row: ModelRow) {
  const { error } = await client().from('house_models').delete().eq('id', row.id)
  if (error) throw error
  // Slike iz skladišta koje pripadaju modelu
  const paths = [...row.images, row.floor_plan ?? ''].map(storagePath).filter((p): p is string => !!p)
  if (paths.length) await client().storage.from(BUCKET_MODELS).remove(paths)
}

/** Redosled modela na sajtu */
export async function saveModelOrder(rows: ModelRow[]) {
  const results = await Promise.all(
    rows.map((r, i) => client().from('house_models').update({ sort_order: i }).eq('id', r.id)),
  )
  const failed = results.find((r) => r.error)
  if (failed?.error) throw failed.error
}

export async function setModelPublished(id: string, published: boolean) {
  const { error } = await client().from('house_models').update({ published }).eq('id', id)
  if (error) throw error
}

/* ---------- Slike modela ---------- */

const PUBLIC_MARK = `/storage/v1/object/public/${BUCKET_MODELS}/`

/** Putanja u skladištu za sliku koja je otpremljena kroz admin (inače null) */
export function storagePath(url: string): string | null {
  const i = url.indexOf(PUBLIC_MARK)
  return i === -1 ? null : decodeURIComponent(url.slice(i + PUBLIC_MARK.length))
}

export async function uploadModelImage(modelId: string, file: File): Promise<string> {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `${modelId || 'novi'}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await client()
    .storage.from(BUCKET_MODELS)
    .upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
  if (error) throw error
  return client().storage.from(BUCKET_MODELS).getPublicUrl(path).data.publicUrl
}

export async function deleteModelImage(url: string) {
  const path = storagePath(url)
  if (path) await client().storage.from(BUCKET_MODELS).remove([path])
}

/* ---------- Paketi ---------- */

export async function fetchPackages(): Promise<PackageRow[]> {
  const { data, error } = await client().from('packages').select('*').order('sort_order')
  if (error) throw error
  return data as PackageRow[]
}

export async function savePackage(row: PackageRow) {
  const { updated_at: _ignored, ...rest } = row
  void _ignored
  const { error } = await client().from('packages').upsert(rest)
  if (error) throw error
}

/* ---------- Cene po zemljama ---------- */

/** Tabela još nije napravljena (SQL iz supabase/cene-po-zemljama.sql nije pokrenut) */
export const isMissingPricesTable = (e: unknown) =>
  /country_prices/.test(String((e as { message?: string })?.message ?? '')) &&
  /does not exist|schema cache|not find/i.test(String((e as { message?: string })?.message ?? ''))

export async function fetchCountryPrices(): Promise<CountryPriceRow[]> {
  const { data, error } = await client().from('country_prices').select('*')
  if (error) throw error
  return (data ?? []) as CountryPriceRow[]
}

/** Čuva izmenjene zemlje; zemlje bez ijedne cene se brišu (prikazuju „Cena na upit") */
export async function saveCountryPrices(rows: CountryPriceRow[], removed: string[]) {
  const db = client()
  if (rows.length) {
    const { error } = await db
      .from('country_prices')
      .upsert(rows.map(({ country_code, markup_percent, overrides }) => ({ country_code, markup_percent, overrides })))
    if (error) throw error
  }
  if (removed.length) {
    const { error } = await db.from('country_prices').delete().in('country_code', removed)
    if (error) throw error
  }
}

/* ---------- Prevodi sadržaja ---------- */

/** Tabela ili kolona za novi jezik još ne postoji (SQL iz supabase/prevodi.sql nije pokrenut) */
export const isMissingTranslationsTable = (e: unknown) =>
  /content_translations/.test(String((e as { message?: string })?.message ?? '')) &&
  /does not exist|schema cache|not find/i.test(String((e as { message?: string })?.message ?? ''))

export async function fetchContentTranslations(): Promise<ContentTranslationRow[]> {
  const { data, error } = await client().from('content_translations').select(['source', ...TRANSLATED].join(', '))
  if (error) throw error
  return (data ?? []) as unknown as ContentTranslationRow[]
}

/** Čuva izmenjene prevode; tekst bez ijednog prevoda se briše (važi ugrađeni prevod) */
export async function saveContentTranslations(rows: ContentTranslationRow[], removed: string[]) {
  const db = client()
  if (rows.length) {
    const { error } = await db.from('content_translations').upsert(rows)
    if (error) throw error
  }
  // Jedan po jedan: tekst može da sadrži zareze i zagrade
  const results = await Promise.all(removed.map((s) => db.from('content_translations').delete().eq('source', s)))
  const failed = results.find((r) => r.error)
  if (failed?.error) throw failed.error
}

/* ---------- Početni podaci ---------- */

/** Prenosi trenutne pakete i modele sa sajta u praznu bazu */
export async function seedDefaults({ packages, models }: { packages: boolean; models: boolean }) {
  if (packages) {
    const { error } = await client().from('packages').upsert(defaultPackages.map(packageToRow))
    if (error) throw error
  }
  if (models) {
    const { error } = await client()
      .from('house_models')
      .upsert(defaultModels.map((m, i) => modelToRow(m, i)))
    if (error) throw error
  }
}
